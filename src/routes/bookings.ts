import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { getDbHttp, getDbTx } from "../db/client";
import { requirePatientAuth, type AuthVariables } from "../middleware/auth";
import {
  appointmentSlotsInPatho,
  bookingsInPatho,
  bookingTestsInPatho,
  labTestOfferingsInPatho,
  patientAddressesInPatho,
  reportsInPatho,
  samplesInPatho,
  technicianAssignmentsInPatho,
  testsInPatho,
} from "../../drizzle/schema";

const createBookingSchema = z.object({
  laboratoryId: z.string().uuid(),
  appointmentSlotId: z.string().uuid(),
  patientAddressId: z.string().uuid().optional(),
  patientNotes: z.string().max(1000).optional(),
  items: z
    .array(
      z.object({
        labTestOfferingId: z.string().uuid(),
        quantity: z.number().int().min(1).max(10).default(1),
      })
    )
    .min(1),
});

export const bookingsRoutes = new Hono<{
  Bindings: { DATABASE_URL: string; JWT_SECRET: string };
  Variables: AuthVariables;
}>();

bookingsRoutes.use("*", requirePatientAuth);

// Tasks 3, 4 (initial pending_payment), 7: Create booking inside a transaction
bookingsRoutes.post("/", zValidator("json", createBookingSchema), async (c) => {
  const patientId = c.get("patientId");
  const body = c.req.valid("json");
  const { db, pool } = getDbTx(c.env.DATABASE_URL);

  try {
    const result = await db.transaction(async (tx) => {
      // Lock slot row to prevent overbooking
      const slotRows = await tx.execute<{
        id: string;
        service_type: string;
        capacity: number;
        is_open: boolean;
      }>(sql`
        SELECT id, service_type, capacity, is_open
        FROM patho.appointment_slots
        WHERE id = ${body.appointmentSlotId}::uuid
          AND laboratory_id = ${body.laboratoryId}::uuid
        FOR UPDATE
      `);

      const slot = slotRows.rows[0];
      if (!slot || !slot.is_open) return { error: "SLOT_UNAVAILABLE" as const };

      const activeCountRows = await tx.execute<{ count: string }>(sql`
        SELECT count(*)::text AS count
        FROM patho.bookings
        WHERE appointment_slot_id = ${body.appointmentSlotId}::uuid
          AND status <> 'cancelled'
      `);
      const activeBookings = Number(activeCountRows.rows[0]?.count ?? "0");
      if (activeBookings >= slot.capacity) return { error: "SLOT_FULL" as const };

      let addressSnapshot: {
        addressLine1: string;
        addressLine2: string | null;
        city: string;
        state: string;
        postalCode: string;
      } | null = null;

      if (slot.service_type === "home_collection") {
        if (!body.patientAddressId) return { error: "ADDRESS_REQUIRED" as const };
        const [addr] = await tx
          .select()
          .from(patientAddressesInPatho)
          .where(
            and(
              eq(patientAddressesInPatho.id, body.patientAddressId),
              eq(patientAddressesInPatho.patientId, patientId)
            )
          )
          .limit(1);
        if (!addr) return { error: "ADDRESS_NOT_FOUND" as const };
        addressSnapshot = {
          addressLine1: addr.addressLine1,
          addressLine2: addr.addressLine2,
          city: addr.city,
          state: addr.state,
          postalCode: addr.postalCode,
        };
      }

      const offeringIds = body.items.map((i) => i.labTestOfferingId);
      const offerings = await tx
        .select({
          offeringId: labTestOfferingsInPatho.id,
          price: labTestOfferingsInPatho.price,
          currency: labTestOfferingsInPatho.currency,
          code: testsInPatho.code,
          name: testsInPatho.name,
        })
        .from(labTestOfferingsInPatho)
        .innerJoin(testsInPatho, eq(labTestOfferingsInPatho.testId, testsInPatho.id))
        .where(
          and(
            eq(labTestOfferingsInPatho.laboratoryId, body.laboratoryId),
            eq(labTestOfferingsInPatho.isAvailable, true),
            inArray(labTestOfferingsInPatho.id, offeringIds)
          )
        );

      if (offerings.length !== offeringIds.length) {
        return { error: "INVALID_OFFERING" as const };
      }

      const offeringMap = new Map(offerings.map((o) => [o.offeringId, o]));
      let totalAmount = 0;
      const snapshotLines = body.items.map((item) => {
        const off = offeringMap.get(item.labTestOfferingId)!;
        const unit = Number(off.price);
        const lineTotal = Number((unit * item.quantity).toFixed(2));
        totalAmount = Number((totalAmount + lineTotal).toFixed(2));
        return {
          labTestOfferingId: off.offeringId,
          testCodeSnapshot: off.code,
          testNameSnapshot: off.name,
          unitPrice: unit.toFixed(2),
          quantity: item.quantity,
          lineTotal: lineTotal.toFixed(2),
        };
      });

      const bookingId = crypto.randomUUID();
      const [booking] = await tx
        .insert(bookingsInPatho)
        .values({
          id: bookingId,
          patientId,
          laboratoryId: body.laboratoryId,
          appointmentSlotId: body.appointmentSlotId,
          patientAddressId: body.patientAddressId ?? null,
          serviceType: slot.service_type,
          status: "pending_payment",
          totalAmount: totalAmount.toFixed(2),
          currency: offerings[0]?.currency ?? "INR",
          patientNotes: body.patientNotes ?? null,
          collectionAddressLine1: addressSnapshot?.addressLine1 ?? null,
          collectionAddressLine2: addressSnapshot?.addressLine2 ?? null,
          collectionCity: addressSnapshot?.city ?? null,
          collectionState: addressSnapshot?.state ?? null,
          collectionPostalCode: addressSnapshot?.postalCode ?? null,
        })
        .returning();

      await tx.insert(bookingTestsInPatho).values(
        snapshotLines.map((line) => ({
          id: crypto.randomUUID(),
          bookingId: booking.id,
          ...line,
        }))
      );

      return { booking };
    });

    if ("error" in result) {
      const status = result.error === "SLOT_FULL" ? 409 : 400;
      return c.json({ error: result.error }, status);
    }

    return c.json(result.booking, 201);
  } finally {
    await pool.end();
  }
});

// Task 9: Patient booking history
bookingsRoutes.get("/", async (c) => {
  const patientId = c.get("patientId");
  const db = getDbHttp(c.env.DATABASE_URL);

  const rows = await db
    .select()
    .from(bookingsInPatho)
    .where(eq(bookingsInPatho.patientId, patientId))
    .orderBy(desc(bookingsInPatho.createdAt));

  return c.json({ bookings: rows });
});

// Task 5: Technician arrival / ETA & sample tracking (ownership-checked)
bookingsRoutes.get("/:bookingId/tracking", async (c) => {
  const patientId = c.get("patientId");
  const bookingId = c.req.param("bookingId");
  const db = getDbHttp(c.env.DATABASE_URL);

  const [booking] = await db
    .select()
    .from(bookingsInPatho)
    .where(and(eq(bookingsInPatho.id, bookingId), eq(bookingsInPatho.patientId, patientId)))
    .limit(1);

  if (!booking) return c.json({ error: "Booking not found" }, 404);

  const assignments = await db
    .select()
    .from(technicianAssignmentsInPatho)
    .where(eq(technicianAssignmentsInPatho.bookingId, bookingId))
    .orderBy(desc(technicianAssignmentsInPatho.assignedAt));

  const sampleRows = await db
    .select()
    .from(samplesInPatho)
    .where(eq(samplesInPatho.bookingId, bookingId));

  return c.json({
    bookingId: booking.id,
    status: booking.status,
    serviceType: booking.serviceType,
    assignments,
    samples: sampleRows,
  });
});

// Task 6: Published reports for a booking (ownership-checked)
bookingsRoutes.get("/:bookingId/reports", async (c) => {
  const patientId = c.get("patientId");
  const bookingId = c.req.param("bookingId");
  const db = getDbHttp(c.env.DATABASE_URL);

  const [booking] = await db
    .select({ id: bookingsInPatho.id })
    .from(bookingsInPatho)
    .where(and(eq(bookingsInPatho.id, bookingId), eq(bookingsInPatho.patientId, patientId)))
    .limit(1);

  if (!booking) return c.json({ error: "Booking not found" }, 404);

  const reportRows = await db
    .select({
      id: reportsInPatho.id,
      reportNumber: reportsInPatho.repotNumber,
      version: reportsInPatho.version,
      status: reportsInPatho.status,
      publishedAt: reportsInPatho.publishedAt,
    })
    .from(reportsInPatho)
    .where(and(eq(reportsInPatho.bookingId, bookingId), eq(reportsInPatho.status, "published")));

  return c.json({ reports: reportRows });
});