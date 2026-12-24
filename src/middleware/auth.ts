// src/middleware/auth.ts
import type { MiddlewareHandler } from "hono";
import { jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { getDbHttp } from "../db/client";
import { patientInPatho } from "../../drizzle/schema";

export type AuthVariables = {
  authSubject: string;
  patientId: string;
};

export const requirePatientAuth: MiddlewareHandler<{
  Bindings: { DATABASE_URL: string; JWT_SECRET: string };
  Variables: AuthVariables;
}> = async (c, next) => {
  const authHeader = c.req.header("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return c.json({ error: "Missing Bearer token" }, 401);
  }

  const token = authHeader.slice(7);
  let authSubject: string;

  try {
    const secret = new TextEncoder().encode(c.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    const sub = typeof payload.sub === "string" ? payload.sub : (payload.auth_subject as string | undefined);
    if (!sub) return c.json({ error: "Invalid token subject" }, 401);
    authSubject = sub;
  } catch {
    return c.json({ error: "Invalid or expired token" }, 401);
  }

  const db = getDbHttp(c.env.DATABASE_URL);
  const [patient] = await db
    .select({ id: patientInPatho.id, isActive: patientInPatho.isActive })
    .from(patientInPatho)
    .where(eq(patientInPatho.authSubject, authSubject))
    .limit(1);

  if (!patient || !patient.isActive) {
    return c.json({ error: "Patient profile not found" }, 403);
  }

  c.set("authSubject", authSubject);
  c.set("patientId", patient.id);
  await next();
};