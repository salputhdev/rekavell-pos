import "reflect-metadata";
import { mfaEnabled } from "./factor";
import { PAY_PATH, iam, iamPath, supportMade } from "./iam";
import { isOperator } from "./platform";
import { PIN, PIN_OPEN, byPin, doors, open } from "./pin";
import { WRITER, made, type Client } from "./terminal";
import { simulatePayment } from "./payment-sim";
import { PAYMENT_PATH, paymentRoute } from "./platform-payment";
import { localOrg } from "../../packages/db/local";
import { profile, advance } from "../../packages/domain/organization";
import { create, lookup, finish, AccessError } from "./organization";
const org = localOrg(process.env.DATABASE_URL!);
import { selectScope } from "../../packages/domain";
import { current, select } from "./scope";
import { live } from "./live";
import { verifyMail } from "./mail";
import { Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Request, Response, NextFunction } from "express";
import { betterAuth } from "better-auth";
import { createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import swagger from "swagger-ui-express";
import spec from "../../packages/contract/openapi.json" with { type: "json" };
import type { components } from "../../packages/contract/schema";
import { db, guard } from "../../packages/db/index";
const origin = z.url().parse(process.env.APP_ORIGIN);
const secret = z.string().min(32).parse(process.env.BETTER_AUTH_SECRET);
if (
  origin !== new URL(origin).origin ||
  (!origin.startsWith("https://") && origin !== "http://127.0.0.1:3100")
)
  throw Error("APP_ORIGIN");
export const auth = betterAuth({
  database: db,
  baseURL: origin,
  secret,
  trustedOrigins: [origin],
  emailAndPassword: { enabled: true, requireEmailVerification: true },
  // Better Auth only throttles when NODE_ENV=production. Do not depend on it.
  rateLimit: { enabled: process.env.FIXTURE_MODE !== "isolated" },
  emailVerification: {
    sendVerificationEmail: verifyMail,
    sendOnSignUp: org,
    sendOnSignIn: false,
    expiresIn: 900,
  },
  advanced: { cookies: { session_token: { name: "pos_session" } } },
  plugins: [
    {
      id: "pin",
      endpoints: {
        // Called from here only, after the PIN was checked. Ends within a day
        // and with the browser.
        enterByPin: createAuthEndpoint(
          "/pin/enter",
          {
            method: "POST",
            body: z.object({ subject: z.string() }),
            metadata: { SERVER_ONLY: true },
          },
          async (ctx) => {
            const { internalAdapter } = ctx.context;
            const user = await internalAdapter.findUserById(ctx.body.subject);
            if (!user) throw new AccessError(403, "PIN_INVALID");
            const session = await internalAdapter.createSession(user.id, true);
            await setSessionCookie(ctx, { session, user }, true);
            return { sid: session.id, token: session.token };
          },
        ),
      },
    },
  ],
});
async function body(req: Request, limit: number): Promise<unknown> {
  if (!req.is("application/json"))
    throw new AccessError(400, "INVALID_REQUEST");
  let raw = "";
  req.setEncoding("utf8");
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > limit) throw new AccessError(400, "INVALID_REQUEST");
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new AccessError(400, "INVALID_REQUEST");
  }
}
// The device cookie stands in for a login here: nobody is signed in yet.
async function pinRoute(req: Request, res: Response) {
  const cookie = req.get("cookie");
  if (req.method === "GET") return res.json(await doors(cookie));
  const headers = fromNodeHeaders(req.headers),
    data = await body(req, 4096),
    { internalAdapter } = await auth.$context;
  const leave = (token: string) => internalAdapter.deleteSession(token);
  let cookies: string[] = [];
  const result = await open(data, String(res.get("X-Request-Id")), cookie, {
    enter: async (subject) => {
      const r = await auth.api.enterByPin({
        body: { subject },
        headers,
        returnHeaders: true,
      });
      cookies = r.headers.getSetCookie();
      return r.response;
    },
    leave,
  });
  // Whoever was signed in on this browser before is out.
  const before = await auth.api.getSession({ headers });
  if (before) await leave(before.session.token);
  return res.append("Set-Cookie", cookies).json(result);
}
export function csrf(token: string) {
  return createHmac("sha256", secret)
    .update("csrf:" + token)
    .digest("hex");
}
export function valid(token: string, header: string = "") {
  return (
    /^[a-f0-9]{64}$/.test(header) &&
    timingSafeEqual(Buffer.from(csrf(token)), Buffer.from(header))
  );
}
@Module({})
class Api {}
export async function start(port = 3101) {
  await guard();
  const app = await NestFactory.create<NestExpressApplication>(Api, {
    bodyParser: false,
    logger: false,
  });
  const router = app.getHttpAdapter().getInstance();
  router.disable("x-powered-by");
  router.use((req: Request, res: Response, next: NextFunction) => {
    res
      .set("X-Request-Id", randomUUID())
      .set("Cache-Control", "private, no-store");
    // A provider has no session or origin. Its signature is checked instead.
    if (org && req.method === "POST" && req.path === PAYMENT_PATH)
      return void paymentRoute(req, res).catch((err) => {
        if (err instanceof AccessError) return error(res, err.status, err.code);
        failed(req, res, err);
        error(res, 503, "TEMPORARY_UNAVAILABLE");
      });
    if (!["GET", "HEAD"].includes(req.method) && req.get("origin") !== origin)
      return error(res, 403, "ORIGIN_INVALID");
    next();
  });
  if (org) {
    router.post("/api/auth/sign-up/email", toNodeHandler(auth));
    router.post("/api/auth/send-verification-email", toNodeHandler(auth));
    router.get(
      "/api/auth/verify-email",
      async (req: Request, res: Response) => {
        const token = z.string().min(1).safeParse(req.query.token);
        if (!token.success)
          return res.redirect(303, origin + "/start?expired=1");
        try {
          await auth.api.verifyEmail({ query: { token: token.data } });
          return res.redirect(303, origin + "/start?verified=1");
        } catch {
          return res.redirect(303, origin + "/start?expired=1");
        }
      },
    );
  } else router.get("/api/auth/verify-email", toNodeHandler(auth));
  router.post("/api/auth/sign-in/email", toNodeHandler(auth));
  router.post("/api/auth/sign-out", async (req: Request, res: Response) => {
    try {
      const s = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers),
      });
      if (!s) return error(res, 401, "UNAUTHENTICATED");
      if (!valid(s.session.token, req.get("X-CSRF-Token")))
        return error(res, 403, "CSRF_INVALID");
      await toNodeHandler(auth)(req, res);
    } catch (err) {
      failed(req, res, err);
      if (!res.headersSent) error(res, 503, "TEMPORARY_UNAVAILABLE");
    }
  });
  if (org)
    for (const [method, path] of [
      ["get", PIN],
      ["post", PIN_OPEN],
    ] as const)
      router[method]("/api/v1" + path, (req: Request, res: Response) =>
        pinRoute(req, res).catch((err) => {
          if (err instanceof AccessError)
            return error(res, err.status, err.code);
          failed(req, res, err);
          return error(res, 503, "TEMPORARY_UNAVAILABLE");
        }),
      );
  router.use(
    "/api/v1",
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const s = await auth.api.getSession({
          headers: fromNodeHeaders(req.headers),
        });
        if (!s) return error(res, 401, "UNAUTHENTICATED");
        if (!s.user.emailVerified) return error(res, 403, "EMAIL_UNVERIFIED");
        if (
          req.method !== "GET" &&
          !valid(s.session.token, req.get("X-CSRF-Token"))
        )
          return error(res, 403, "CSRF_INVALID");
        const p = { subject: s.user.id, sid: s.session.id };
        // A PIN opens the counter. Accounts, teams and devices need the password.
        const pin = org && (await byPin(p.sid));
        if (
          pin &&
          req.method !== "GET" &&
          (["/tenants", "/session/onboarding"].includes(req.path) ||
            (iamPath(req.path, "POST") && req.path !== WRITER))
        )
          return error(res, 403, "PASSWORD_REQUIRED");
        const client: Client = {
          cookie: req.get("cookie"),
          agent: req.get("user-agent"),
          keep: (name, value) =>
            void res.cookie(name, value, {
              httpOnly: true,
              sameSite: "strict",
              secure: origin.startsWith("https://"),
              path: "/api/v1",
              maxAge: 400 * 86400000,
            }),
        };
        if (org && req.method === "GET" && iamPath(req.path, "GET")) {
          const result = await iam(
            p,
            req.path,
            req.query,
            undefined,
            String(res.get("X-Request-Id")),
            true,
            client,
          );
          return res.json(result);
        }
        if (
          req.method === "POST" &&
          (req.path === "/session/scope" ||
            (org &&
              (["/tenants", "/session/onboarding"].includes(req.path) ||
                iamPath(req.path, "POST"))))
        ) {
          const data = await body(
            req,
            org && iamPath(req.path, "POST") ? 12288 : 4096,
          );
          const requestID = String(res.get("X-Request-Id"));
          if (org && iamPath(req.path, "POST")) {
            const result = await iam(
              p,
              req.path,
              data,
              req.get("Idempotency-Key"),
              requestID,
              false,
              client,
            );
            if (req.path === PAY_PATH)
              return res.json(
                await simulatePayment(
                  result as { reference: string; amount: number },
                  req.get("Idempotency-Key")!,
                  req.socket.localPort!,
                ),
              );
            return res
              .status(
                [
                  "/invitations",
                  "/outlets",
                  "/iam/subscription/invoices",
                ].includes(req.path) ||
                  made(req.path) ||
                  supportMade(req.path)
                  ? 201
                  : 200,
              )
              .json(result);
          }
          if (org && req.path === "/tenants") {
            const input = profile.safeParse(data),
              uuid = z.uuid().safeParse(req.get("Idempotency-Key"));
            if (!uuid.success || !input.success)
              return error(res, 422, "INVALID_TENANT");
            return res
              .status(201)
              .json(await create(p, input.data, uuid.data, requestID));
          }
          if (org && req.path === "/session/onboarding") {
            const input = advance.safeParse(data);
            if (!input.success) return error(res, 422, "INVALID_STEP");
            return res.json(await finish(p, input.data, requestID));
          }
          const input = selectScope.safeParse(data);
          const key = z.uuid().safeParse(req.get("Idempotency-Key"));
          if (!input.success || !key.success)
            return error(res, 422, "INVALID_SCOPE");
          const result = await select(
            p,
            input.data,
            key.data,
            String(res.get("X-Request-Id")),
            client.cookie,
          );
          if (typeof result === "number")
            return error(
              res,
              result,
              result === 409
                ? "OP_CONFLICT"
                : result === 401
                  ? "UNAUTHENTICATED"
                  : "SCOPE_DENIED",
            );
          return res.json(result);
        }
        if (req.method === "GET" && req.path === "/session") {
          const { selected, choices } = await current(p);
          const body: components["schemas"]["GetSessionResult"] = {
            subject_id: z.string().min(1).max(256).parse(s.user.id),
            permissions: selected?.permissions ?? [],
            choices,
            ...(org
              ? {
                  pin,
                  mfa_enabled: await mfaEnabled(p),
                  operator: !pin && (await isOperator(p.subject)),
                  onboarding:
                    (pin
                      ? null
                      : await lookup(p, choices.length > 0, selected?.tenant)
                    )?.progress ?? null,
                }
              : {}),
            ...(selected
              ? {
                  membership_id: selected.membership_id,
                  outlet_id: selected.outlet_id,
                  authz_version: selected.authz_version,
                }
              : {}),
          };
          return res.set("X-CSRF-Token", csrf(s.session.token)).json(body);
        }
        next();
      } catch (err) {
        if (err instanceof AccessError)
          return error(res, err.status, err.code, err.details);
        failed(req, res, err);
        return error(res, 503, "TEMPORARY_UNAVAILABLE");
      }
    },
  );
  if (process.env.SHOW_SPEC === "1")
    router.use(
      "/docs",
      swagger.serve,
      swagger.setup(spec, { swaggerOptions: { supportedSubmitMethods: [] } }),
    );
  router.use((_req: Request, res: Response) => error(res, 404, "NOT_FOUND"));
  if (process.env.ENABLE_LIVE === "1")
    await live(app.getHttpServer(), auth, origin);
  await app.listen(port, "127.0.0.1");
  return app;
}
// Names and codes only. Messages may quote input, addresses or credentials.
function failed(req: Request, res: Response, err: unknown) {
  const e = err as { name?: unknown; code?: unknown } | null;
  console.error(
    JSON.stringify({
      event: "REQUEST_FAILED",
      request_id: res.get("X-Request-Id"),
      method: req.method,
      name: String(e?.name ?? "Unknown"),
      code: String(e?.code ?? ""),
    }),
  );
  // Counted per hour for the platform page. A dead database counts nothing.
  if (org)
    void db
      .query(
        `insert into public.pos_service_error(hour,method,code) values(date_trunc('hour',now()),$1,$2)
 on conflict(hour,method,code) do update set count=public.pos_service_error.count+1`,
        [req.method, String(e?.code || e?.name || "Unknown").slice(0, 64)],
      )
      .catch(() => {});
}
function error(
  res: Response,
  status: number,
  code: string,
  details?: Record<string, unknown>,
) {
  const body: components["schemas"]["Error"] = {
    code,
    message: "Permintaan tidak dapat diproses.",
    retryable: status >= 500,
    request_id: String(res.get("X-Request-Id")),
    ...(details ? { details } : {}),
  };
  return res.status(status).json(body);
}
