# Vehicle QR Response MVP

A clean 3-day MVP for a privacy-first vehicle QR sticker system. The product model is simple: sell pre-printed unique QR stickers first, let the owner activate the sticker on first scan, then show a low-friction vehicle assistance page on later scans.

## Routes

- `/` - Landing page with product framing, how it works, why it matters, and a sample QR link.
- `/qr/[token]` - Smart QR route. Shows activation when the sticker is unused, or the public assistance page after activation.
- `/admin/login` - Admin sign-in page for operations access.
- `/admin` - Simple operations summary.
- `/admin/stickers` - Sticker inventory and activation table.
- `/admin/reports` - Wrong parking and accident report table.
- `/admin/scans` - Activation, public scan, and report submission log table.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase database
- Server actions for activation and reporting
- Zod for server-side validation

## Environment Variables

Create `.env.local` from `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
APP_BASE_URL=https://yourdomain.com
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=choose-a-strong-password
ADMIN_SESSION_SECRET=replace-with-a-long-random-secret
```

`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is used by the SSR browser and cookie-based server helpers. `SUPABASE_SERVICE_ROLE_KEY` is still required for server-side sticker activation, report writes, scan logging, and admin inventory generation. `APP_BASE_URL` is used for printable QR export URLs and must be the public site origin only, such as `https://stickers.example.com`. The admin area uses the env-based credentials above plus a signed admin session cookie.

## Setup

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Open:

```bash
http://localhost:3000
```

## Apply Supabase Schema

In the Supabase SQL editor, run:

```sql
-- supabase/schema.sql
```

Or with the Supabase CLI against your linked project:

```bash
supabase db push
```

The schema creates these tables:

- `stickers`
- `vehicles`
- `reports`
- `scan_logs`

It also adds the requested foreign key:

```sql
stickers.vehicle_id references vehicles.id
```

## Apply Seed Data

Run `supabase/seed.sql` in the Supabase SQL editor after the schema.

The seed inserts 12 unactivated stickers. Sample test token:

```text
AB12XY9
```

Visit:

```text
/qr/AB12XY9
```

## Activation Flow

1. A pre-printed sticker QR points to `/qr/[token]`.
2. The first scan looks up the sticker token in Supabase.
3. If the sticker exists and `is_activated = false`, the owner sees a one-time activation form.
4. On submit, the server action validates fields, creates a `vehicles` row, updates the `stickers` row with `vehicle_id`, `is_activated = true`, and `activated_at = now()`, logs `scan_type = activation`, then redirects back to `/qr/[token]`.
5. If the sticker is already activated, the activation form is never shown again.

## Future Scan Flow

1. Later scans open `/qr/[token]`.
2. The route fetches the linked vehicle and logs `scan_type = public_scan`.
3. The public page shows exactly four primary actions:
   - Call Owner
   - Call Emergency Contact
   - Report Wrong Parking
   - Report Accident
4. Phone numbers are not displayed as a public profile. They are used only in `tel:` action links.
5. Wrong parking and accident reports insert into `reports` and add `scan_type = report_submit` in `scan_logs`.

## Admin Flow

The MVP admin area intentionally has no owner dashboard, fleet management, payments, analytics suite, or authentication system. For a demo, keep `/admin` behind Vercel project protection or a private preview URL.

Admin pages show:

- Total sticker counts
- Activated and unactivated sticker counts
- Total reports
- Total scans
- Sticker serials, tokens, activation status, plate number, owner name, and activation time
- Report type, plate number, owner name, reporter phone, note, and created time
- Activation scans, public scans, report submissions, sticker serials, tokens, and IP addresses

Admin routes are protected by both the configured admin login and route-level middleware, so new `/admin` screens and exports inherit the same session gate by default.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the project in Vercel.
3. Add the required environment variables in Vercel Project Settings.
4. Deploy.
5. Apply `supabase/schema.sql` and `supabase/seed.sql` to the Supabase project.
6. Test `/qr/AB12XY9`.

## Notes

This is intentionally a focused 3-day MVP. It does not include payments, auth, maps, geolocation, chat, SMS, WhatsApp, push notifications, file uploads, subscriptions, or a mobile app. The goal is to prove the strongest category behavior: sticker sold first, first scan activates, future scans resolve real-world vehicle contact and incident situations quickly.
