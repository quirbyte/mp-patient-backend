import { Hono } from "hono";
import { desc, eq } from "drizzle-orm";
import { getDbHttp } from "../db/client";
import { requirePatientAuth, type AuthVariables } from "../middleware/auth";
import { bookingsInPatho, reportsInPatho, samplesInPatho } from "../../drizzle/schema";

export const notificationsRoutes = new Hono<{
  Bindings: { DATABASE_URL: string; JWT_SECRET: string };
  Variables: AuthVariables;
}>();

notificationsRoutes.use("*", requirePatientAuth);

// Task 8 (no-migration fallback): Derived feed from bookings, samples, and published reports
notificationsRoutes.get("/", async (c) => {
  const patientId = c.get("patientId");
  const db = getDbHttp(c.env.DATABASE_URL);

  const patientBookings = await db
    .select()
    .from(bookingsInPatho)
    .where(eq(bookingsInPatho.patientId, patientId))
    .orderBy(desc(bookingsInPatho.updatedAt))
    .limit(20);

  const items: Array<{
    id: string;
    type: "booking" | "sample" | "report";
    title: string;
    body: string;
    timestamp: string;
  }> = [];

  for (const b of patientBookings) {
    items.push({
      id: `booking-${b.id}-${b.status}`,
      type: "booking",
      title: `Booking ${b.status.replaceAll("_", " ")}`,
      body: `Booking ${b.id.slice(0, 8)} (${b.serviceType}) is now ${b.status}.`,
      timestamp: b.updatedAt,
    });

    const sampleRows = await db
      .select()
      .from(samplesInPatho)
      .where(eq(samplesInPatho.bookingId, b.id));

    for (const s of sampleRows) {
      items.push({
        id: `sample-${s.id}-${s.status}`,
        type: "sample",
        title: `Sample ${s.sampleCode}: ${s.status.replaceAll("_", " ")}`,
        body: s.notes || `Sample status updated to ${s.status}.`,
        timestamp: s.receivedAt ?? s.collectedAt ?? s.createdAt,
      });
    }

    const reportRows = await db
      .select()
      .from(reportsInPatho)
      .where(eq(reportsInPatho.bookingId, b.id));

    for (const r of reportRows) {
      if (r.status === "published") {
        items.push({
          id: `report-${r.id}`,
          type: "report",
          title: `Report ${r.repotNumber} Ready`,
          body: `Version ${r.version} is published and ready to download.`,
          timestamp: r.publishedAt ?? r.createdAt,
        });
      }
    }
  }

  items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return c.json({ notifications: items.slice(0, 30) });
});