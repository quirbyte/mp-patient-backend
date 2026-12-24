import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { getDbHttp, getDbTx } from "../db/client";
import { requirePatientAuth, type AuthVariables } from "../middleware/auth";
import { bookingsInPatho } from "../../drizzle/schema";

const confirmPaymentSchema = z.object({
  method: z.enum(["mock_upi", "mock_card", "pay_at_lab", "cash_on_collection"]).default("mock_upi"),
  referenceId: z.string().max(120).optional(),
});

export const paymentsRoutes = new Hono<{
  Bindings: { DATABASE_URL: string; JWT_SECRET: string };
  Variables: AuthVariables;
}>();

paymentsRoutes.use("*", requirePatientAuth);

// Task 4 (demo): Create a mock order for an owned pending booking
paymentsRoutes.post("/bookings/:bookingId/order", async (c) => {
  const patientId = c.get("patientId");
  const bookingId = c.req.param("bookingId");
  const db = getDbHttp(c.env.DATABASE_URL);

  const [booking] = await db
    .select({
      id: bookingsInPatho.id,
      status: bookingsInPatho.status,
      totalAmount: bookingsInPatho.totalAmount,
      currency: bookingsInPatho.currency,
    })
    .from(bookingsInPatho)
    .where(and(eq(bookingsInPatho.id, bookingId), eq(bookingsInPatho.patientId, patientId)))
    .limit(1);

  if (!booking) return c.json({ error: "Booking not found" }, 404);
  if (booking.status !== "pending_payment") {
    return c.json({ error: `Cannot create order for status '${booking.status}'` }, 409);
  }

  return c.json({
    orderId: `mock_order_${booking.id.slice(0, 8)}`,
    bookingId: booking.id,
    amount: booking.totalAmount,
    currency: booking.currency,
    mode: "sandbox",
  });
});

// Task 4 (demo): Confirm payment and transition pending_payment -> confirmed
paymentsRoutes.post(
  "/bookings/:bookingId/confirm",
  zValidator("json", confirmPaymentSchema),
  async (c) => {
    const patientId = c.get("patientId");
    const bookingId = c.req.param("bookingId");
    const { method, referenceId } = c.req.valid("json");
    const { db, pool } = getDbTx(c.env.DATABASE_URL);

    try {
      const updated = await db.transaction(async (tx) => {
        const [booking] = await tx
          .select()
          .from(bookingsInPatho)
          .where(and(eq(bookingsInPatho.id, bookingId), eq(bookingsInPatho.patientId, patientId)))
          .limit(1);

        if (!booking) return { error: "NOT_FOUND" as const };
        if (booking.status !== "pending_payment") return { error: "INVALID_STATE" as const };

        const [row] = await tx
          .update(bookingsInPatho)
          .set({
            status: "confirmed",
            updatedAt: new Date().toISOString(),
          })
          .where(eq(bookingsInPatho.id, bookingId))
          .returning();

        return { booking: row };
      });

      if ("error" in updated) {
        return c.json(
          { error: updated.error },
          updated.error === "NOT_FOUND" ? 404 : 409
        );
      }

      return c.json({
        booking: updated.booking,
        payment: {
          mode: "sandbox",
          method,
          referenceId: referenceId ?? `mock_pay_${crypto.randomUUID().slice(0, 8)}`,
          status: "paid",
        },
      });
    } finally {
      await pool.end();
    }
  }
);