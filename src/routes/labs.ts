import { Hono } from "hono";
import { and, asc, eq, gte, ilike, or } from "drizzle-orm";
import { getDbHttp } from "../db/client";
import {
  appointmentSlotsInPatho,
  laboratoriesInPatho,
  labTestOfferingsInPatho,
  testCategoriesInPatho,
  testsInPatho,
} from "../../drizzle/schema";

export const labsRoutes = new Hono<{ Bindings: { DATABASE_URL: string } }>();

// Task 2: Choose from labs (city/postalCode filter until lat/lng is added)
labsRoutes.get("/", async (c) => {
  const city = c.req.query("city")?.trim();
  const postalCode = c.req.query("postalCode")?.trim();
  const db = getDbHttp(c.env.DATABASE_URL);

  const conditions = [
    eq(laboratoriesInPatho.isActive, true),
    eq(laboratoriesInPatho.verificationStatus, "verified"),
  ];
  if (city) conditions.push(ilike(laboratoriesInPatho.city, `%${city}%`));
  if (postalCode) conditions.push(eq(laboratoriesInPatho.postalCode, postalCode));

  const rows = await db
    .select()
    .from(laboratoriesInPatho)
    .where(and(...conditions))
    .orderBy(asc(laboratoriesInPatho.name));

  return c.json({ labs: rows });
});

// Task 3: Tests offered by a lab + prices
labsRoutes.get("/:labId/tests", async (c) => {
  const labId = c.req.param("labId");
  const q = c.req.query("q")?.trim();
  const db = getDbHttp(c.env.DATABASE_URL);

  const conditions = [
    eq(labTestOfferingsInPatho.laboratoryId, labId),
    eq(labTestOfferingsInPatho.isAvailable, true),
    eq(testsInPatho.isActive, true),
  ];
  if (q) {
    conditions.push(or(ilike(testsInPatho.name, `%${q}%`), ilike(testsInPatho.code, `%${q}%`))!);
  }

  const offerings = await db
    .select({
      offeringId: labTestOfferingsInPatho.id,
      price: labTestOfferingsInPatho.price,
      currency: labTestOfferingsInPatho.currency,
      sampleType: labTestOfferingsInPatho.sampleType,
      preparationInstructions: labTestOfferingsInPatho.preparationInstructions,
      testId: testsInPatho.id,
      code: testsInPatho.code,
      name: testsInPatho.name,
      defaultSampleType: testsInPatho.defaultSampleType,
      categoryId: testCategoriesInPatho.id,
      categoryName: testCategoriesInPatho.name,
    })
    .from(labTestOfferingsInPatho)
    .innerJoin(testsInPatho, eq(labTestOfferingsInPatho.testId, testsInPatho.id))
    .leftJoin(testCategoriesInPatho, eq(testsInPatho.categoryId, testCategoriesInPatho.id))
    .where(and(...conditions))
    .orderBy(asc(testsInPatho.name));

  return c.json({ offerings });
});

// Task 7: Open appointment slots (home_collection or lab_visit)
labsRoutes.get("/:labId/slots", async (c) => {
  const labId = c.req.param("labId");
  const serviceType = c.req.query("serviceType");
  const db = getDbHttp(c.env.DATABASE_URL);

  const conditions = [
    eq(appointmentSlotsInPatho.laboratoryId, labId),
    eq(appointmentSlotsInPatho.isOpen, true),
    gte(appointmentSlotsInPatho.startsAt, new Date().toISOString()),
  ];
  if (serviceType) {
    conditions.push(eq(appointmentSlotsInPatho.serviceType, serviceType));
  }

  const slots = await db
    .select()
    .from(appointmentSlotsInPatho)
    .where(and(...conditions))
    .orderBy(asc(appointmentSlotsInPatho.startsAt));

  return c.json({ slots });
});