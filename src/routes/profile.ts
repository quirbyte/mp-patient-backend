import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { desc, eq } from "drizzle-orm";
import { getDbHttp } from "../db/client";
import { requirePatientAuth, type AuthVariables } from "../middleware/auth";
import { patientAddressesInPatho, patientInPatho } from "../../drizzle/schema";

const updateProfileSchema = z.object({
  fullName: z.string().min(1).max(160).optional(),
  email: z.string().email().optional(),
  phone: z.string().min(5).max(25).optional(),
  dob: z.string().optional(),
});

const addressSchema = z.object({
  label: z.string().max(50).optional(),
  addressLine1: z.string().min(1).max(200),
  addressLine2: z.string().max(200).optional(),
  landmark: z.string().max(150).optional(),
  city: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  postalCode: z.string().min(3).max(15),
  isDefault: z.boolean().default(false),
});

export const profileRoutes = new Hono<{
  Bindings: { DATABASE_URL: string; JWT_SECRET: string };
  Variables: AuthVariables;
}>();

profileRoutes.use("*", requirePatientAuth);

profileRoutes.get("/", async (c) => {
  const patientId = c.get("patientId");
  const db = getDbHttp(c.env.DATABASE_URL);

  const [patient] = await db
    .select()
    .from(patientInPatho)
    .where(eq(patientInPatho.id, patientId))
    .limit(1);

  const addresses = await db
    .select()
    .from(patientAddressesInPatho)
    .where(eq(patientAddressesInPatho.patientId, patientId))
    .orderBy(desc(patientAddressesInPatho.isDefault), desc(patientAddressesInPatho.createdAt));

  return c.json({ patient, addresses });
});

profileRoutes.patch("/", zValidator("json", updateProfileSchema), async (c) => {
  const patientId = c.get("patientId");
  const body = c.req.valid("json");
  const db = getDbHttp(c.env.DATABASE_URL);

  const [updated] = await db
    .update(patientInPatho)
    .set({ ...body, updatedAt: new Date().toISOString() })
    .where(eq(patientInPatho.id, patientId))
    .returning();

  return c.json({ patient: updated });
});

profileRoutes.post("/addresses", zValidator("json", addressSchema), async (c) => {
  const patientId = c.get("patientId");
  const body = c.req.valid("json");
  const db = getDbHttp(c.env.DATABASE_URL);

  if (body.isDefault) {
    await db
      .update(patientAddressesInPatho)
      .set({ isDefault: false })
      .where(eq(patientAddressesInPatho.patientId, patientId));
  }

  const [address] = await db
    .insert(patientAddressesInPatho)
    .values({
      id: crypto.randomUUID(),
      patientId,
      ...body,
    })
    .returning();

  return c.json({ address }, 201);
});