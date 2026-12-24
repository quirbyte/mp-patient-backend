import { neon, Pool } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzlePool } from "drizzle-orm/neon-serverless";
import * as schema from "../../drizzle/schema";

export const getDbHttp = (databaseUrl: string) =>
  drizzleHttp(neon(databaseUrl), { schema });

export const getDbTx = (databaseUrl: string) => {
  const pool = new Pool({ connectionString: databaseUrl });
  return { db: drizzlePool(pool, { schema }), pool };
};