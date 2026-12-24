import { Hono } from "hono";
import { and, eq } from "drizzle-orm";
import { getDbHttp } from "../db/client";
import { requirePatientAuth, type AuthVariables } from "../middleware/auth";
import { bookingsInPatho, reportsInPatho } from "../../drizzle/schema";

export const reportsRoutes = new Hono<{
  Bindings: {
    DATABASE_URL: string;
    JWT_SECRET: string;
    REPORTS_BUCKET?: R2Bucket;
  };
  Variables: AuthVariables;
}>();

reportsRoutes.use("*", requirePatientAuth);

// Task 6: Stream a published report PDF after ownership check
reportsRoutes.get("/:reportId/download", async (c) => {
  const patientId = c.get("patientId");
  const reportId = c.req.param("reportId");

  if (!c.env.REPORTS_BUCKET) {
    return c.json({ error: "REPORTS_BUCKET binding is not configured" }, 500);
  }

  const db = getDbHttp(c.env.DATABASE_URL);

  const [row] = await db
    .select({
      reportId: reportsInPatho.id,
      reportNumber: reportsInPatho.repotNumber,
      version: reportsInPatho.version,
      storageObjectKey: reportsInPatho.storageObjectKey,
      status: reportsInPatho.status,
    })
    .from(reportsInPatho)
    .innerJoin(bookingsInPatho, eq(reportsInPatho.bookingId, bookingsInPatho.id))
    .where(
      and(
        eq(reportsInPatho.id, reportId),
        eq(bookingsInPatho.patientId, patientId),
        eq(reportsInPatho.status, "published")
      )
    )
    .limit(1);

  if (!row) {
    return c.json({ error: "Report not found or not published" }, 404);
  }

  const object = await c.env.REPORTS_BUCKET.get(row.storageObjectKey);
  if (!object) {
    return c.json({ error: "Report file missing in storage" }, 404);
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("Content-Type", headers.get("Content-Type") || "application/pdf");
  headers.set(
    "Content-Disposition",
    `attachment; filename="report-${row.reportNumber}-v${row.version}.pdf"`
  );
  headers.set("Cache-Control", "private, no-store");

  return new Response(object.body, { headers });
});