# SkillShop Backend

Express 5 + TypeScript + PostgreSQL (Prisma 7) + Redis API for SkillShop, a workshop booking platform. Deployed on Vercel serverless (`api/index.ts`).

Full project README (problem, roles, features, live links, design decisions) and the Bangla `CODE_GUIDE.md` live in the workspace root. This file covers running the backend.

## Quick start

```bash
npm install
cp .env.example .env          # fill in your values
npx prisma migrate deploy     # apply the baseline migration to your PostgreSQL database
npm run seed                  # admin (from env) + demo instructor/students + 6 sample courses
npm run dev                   # http://localhost:5000
```

Health check: `GET /` → `{ "success": true, "message": "SkillShop server is running" }`.

## Environment variables

See `.env.example`:

- `ENVIRONMENT`, `PORT`, `FRONTEND_URL` — use `ENVIRONMENT=production` on Vercel (`Secure` cookies, tokens not echoed in login response).
- `DATABASE_URL`, `BCRYPT_SALT_ROUNDS` — hosted PostgreSQL connection string.
- `JWT_ACCESS_SECRET`, `JWT_ACCESS_TIME`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_TIME` — JWT signing.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — avatar and course image uploads.
- `REDIS_USERNAME`, `REDIS_PASSWORD`, `REDIS_HOST`, `REDIS_PORT` — hosted Redis (OTP, cooldowns, refresh-token tracking).
- `EMAIL_SENDER`, `GOOGLE_APP_PASSWORD` — Gmail SMTP (`smtp.gmail.com`, port `465`, `secure: true`).
- `GOOGLE_CLIENT_ID` — audience for Google ID tokens.
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` — seeded admin account.
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` — Stripe test mode. Local webhook testing (Stripe CLI):
  `npm run stripe:webhook` → `stripe listen --forward-to localhost:5000/api/v1/payments/webhook`, then put the printed `whsec_...` into `STRIPE_WEBHOOK_SECRET`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Local dev server (`tsx watch src/server.ts`) |
| `npm run build` | `prisma generate && tsup` (also used by Vercel) |
| `npm run start` | Run `dist/server.js` |
| `npm run seed` | Idempotent demo data |
| `npm run db:deploy` | `prisma migrate deploy` |
| `npm run check` | Biome check with `--write` |
| `npm run stripe:webhook` | Forward Stripe webhooks to the local webhook route |

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| ADMIN | `admin@skillshop.dev` | `Admin@123` |
| INSTRUCTOR | `instructor@skillshop.dev` | `Instructor@123` |
| STUDENT | `student@skillshop.dev` | `Student@123` |

Also seeded: `rafi@skillshop.dev`, `mim@skillshop.dev` (`Student@123`).

## API (`/api/v1`)

Auth: `POST /auth/register`, `/auth/verify-email`, `/auth/resend-otp`, `/auth/login`, `/auth/google`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/refresh`, `/auth/logout`; `GET /auth/me`.

Users: `GET /users/me`, `PATCH /users/me`, `PATCH /users/me/password`, `PATCH /users/me/avatar`.

Courses: `GET /courses` (public; `search`, `category`, `sort`, `page`, `limit`), `GET /courses/:id`, `GET /courses/instructor/mine`, `POST /courses`, `PATCH /courses/:id`, `DELETE /courses/:id` (instructor, own only; multipart `image` optional).

Enrollments: `POST /enrollments` (student; returns `{ enrollment, paymentUrl }`), `GET /enrollments/mine`, `GET /enrollments/instructor`, `PATCH /enrollments/:id/status` (`APPROVED`, `COMPLETED`, `CANCELLED`; owner instructor only).

Payments: `POST /payments/webhook` (public, Stripe signature, raw body), `POST /payments/verify` (student), `POST /payments/cancel` (student).

Reviews: `GET /courses/:courseId/reviews`, `POST /courses/:courseId/reviews` (student with `APPROVED`/`COMPLETED` enrollment, once), `GET /reviews/mine`, `PATCH /reviews/:id`, `DELETE /reviews/:id` (owner only).

Stats: `GET /stats/student`, `GET /stats/instructor`, `GET /stats/admin`.

Admin: `GET /admin/users` (`search`, `role`, `isBlocked`, `page`, `limit`), `PATCH /admin/users/:id` (`role?`, `isBlocked?`), `GET /admin/payments`.

## Behaviour highlights

- **Auth:** httpOnly cookies (`sameSite=lax`, `secure` outside development); `auth(...roles)` verifies the JWT, reloads the user from DB on every request (so blocks and role changes apply immediately), returns 401 for missing/invalid tokens and 403 for blocked/forbidden roles.
- **Seat reservation:** one conditional `UPDATE` inside a transaction (`seats_taken < capacity`); a partial unique index prevents duplicate active enrollments `(student_id, course_id) WHERE status <> 'CANCELLED'`.
- **Expiry:** pending enrollments expire lazily on enroll/list/verify requests (30 minutes) and via the Stripe `checkout.session.expired` webhook — no `setInterval` (serverless-safe). Each seat is released at most once via a conditional `PENDING → CANCELLED` update.
- **Stripe:** one-time Checkout Sessions (`mode: "payment"`), price from the database, idempotent `checkout.session.completed` handling, signature-verified webhook.
- **Admin protection:** the seeded admin and the signed-in admin cannot be blocked or demoted.

## Project structure

```
api/index.ts               # Vercel serverless entry (connects Redis, hands off to Express app)
src/app.ts                 # CORS, raw webhook body guard, parsers, routes, notFound, error handler
src/server.ts              # local dev entry
src/app/config/            # env config
src/app/lib/               # prisma, redis, cloudinary, multer, nodeMailer, googleAuth, stripe
src/app/middlewares/       # auth, validateRequest, globalErrorHandler, notFound
src/app/modules/           # auth, user, course, enrollment, payment, review, stats, admin
src/app/utils/             # jwt, appError, catchAsync, sendResponse, hashPassword, otp, uploadImage, seed
prisma/schema/             # User, Course, Enrollment, Review + enums
prisma/migrations/         # one baseline migration on a new empty database
```

## Verification

```bash
npx prisma validate
npx tsc --noEmit
npm run check
npm run build
```
