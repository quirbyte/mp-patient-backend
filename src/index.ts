import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { HTTPException } from "hono/http-exception";
import type { AuthVariables } from "./middleware/auth";
import { labsRoutes } from "./routes/labs";
import { bookingsRoutes } from "./routes/bookings";
import { profileRoutes } from "./routes/profile";
import { reportsRoutes } from "./routes/reports";
import { paymentsRoutes } from "./routes/payments";
import { notificationsRoutes } from "./routes/notifications";

export type Bindings = {
  DATABASE_URL: string;
  JWT_SECRET: string;
  RESEND_API_KEY?: string;
  REPORTS_BUCKET?: R2Bucket;
  ALLOWED_ORIGINS?: string;
};

const app = new Hono<{
  Bindings: Bindings;
  Variables: AuthVariables;
}>();

app.use("*", logger());
app.use(
  "/api/*",
  cors({
    origin: (origin, c) => {
      const allowed = c.env.ALLOWED_ORIGINS?.split(",")
        .map((s: any) => s.trim())
        .filter(Boolean);
      if (!allowed?.length) return origin || "*";
      return allowed.includes(origin) ? origin : allowed[0];
    },
    allowMethods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  })
);

app.get("/health", (c) =>
  c.json({
    ok: true,
    service: "pathology-patient-backend",
    timestamp: new Date().toISOString(),
  })
);

app.route("/api/v1/labs", labsRoutes);
app.route("/api/v1/bookings", bookingsRoutes);
app.route("/api/v1/profile", profileRoutes);
app.route("/api/v1/reports", reportsRoutes);
app.route("/api/v1/payments", paymentsRoutes);
app.route("/api/v1/notifications", notificationsRoutes);

app.notFound((c) => c.json({ error: "Page Not found" }, 404));

app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return err.getResponse();
  }

  console.error("[unhandled error]", err);
  return c.json(
    {
      error: "Internal server error",
      message: err instanceof Error ? err.message : "Unknown error",
    },
    500
  );
});

export default app;