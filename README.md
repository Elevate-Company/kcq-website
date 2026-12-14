# KCQ Express · Passenger website

The public site where passengers search trips, pick seats, pay online (GCash, Maya or card) and get
e-tickets with QR codes. Built with React + Vite. Design: `../design/website-mockup/`.

It talks to the Django backend (`../KCQ-Ferry-Ticketing-System`) through the public API at
`/api/public/` (see [API.md](API.md)). Online tickets are ordinary tickets in the same database, so
the staff app's scanner, ticket lists and reports include them. They show as created by `kcq-website`.

## Run it locally

`../run-dev.bat` starts everything. Vite requires Node.js 20.19+ or 22.12+. To start the website alone:

```
npm install
npm run dev          # http://localhost:5173
```

The first time, prepare the backend:

```
cd ../KCQ-Ferry-Ticketing-System
venv\Scripts\python manage.py migrate
venv\Scripts\python manage.py seed_website           # FAQs + legal pages (drafts)
venv\Scripts\python manage.py seed_website --demo    # + sample outlets, contact, advisories, 2 weeks of trips
```

Locally, payments use the **test gateway**: "Pay" opens a fake checkout page with Pay / Fail buttons,
and no money moves. `run-dev.bat` turns it on by starting Django with `PAYMENT_GATEWAY=test`. If you
start Django another way, set that variable yourself. Without it, the site says online booking is
unavailable. E-ticket emails are printed in the Django console window.

The Vite development server forwards `/api/public/` to `http://127.0.0.1:8000`. To use another backend, copy
`.env.example` to `.env.local`, set `VITE_API_URL`, and restart Vite. If Django is already running without
the test gateway, stop that server before launching it with `run-dev.bat`.

## What staff manage in Django admin (`/admin/` → Passenger website)

| What | Where it shows |
|---|---|
| Contact details (one row) | Contact Us page, footer, e-ticket emails |
| Ports (optional) | The location line under each port name in the From/To lists. The ports themselves come from the trips staff create, so the name must match the trip's origin/destination |
| Outlets + opening hours | Outlets page |
| FAQs | FAQs page |
| Advisories | Advisory strip (tick *Show banner*), Advisories pages. Link the affected **trips**: suspended trips can't be booked, and passengers already booked are offered a free rebooking or a refund |
| Promo banners | Home page carousel (4:5 images) |
| Legal pages | Terms & conditions, Refund policy, Privacy notice |
| Bookings | Every online booking with its passengers, seats, payment and tickets. Read-only, plus a staff note |
| Rebooking / refund requests | What passengers asked for after a suspension. Mark them *Done* once handled. Refunds themselves are made in the PayMongo dashboard |

Trips, boats and seat counts still come from the staff app. Online sales close 60 minutes before
departure (`ONLINE_BOOKING_CUTOFF_MINUTES`). Seats are held for 15 minutes while a passenger pays
(`BOOKING_HOLD_MINUTES`). Held seats are also blocked in the staff app's Issue Ticket screen.

## PayMongo sandbox

In the PayMongo dashboard, open **Settings → Developers** in Test mode and copy the Secret Test Key.
Save it locally as `PAYMONGO_SECRET_KEY=sk_test_...` in `KCQ-Ferry-Ticketing-System/.env.paymongo-sandbox`.
Run [run-paymongo-sandbox.bat](../run-paymongo-sandbox.bat) and use `http://localhost:5173`.
`run-dev.bat` starts PayMongo test mode when the sandbox credentials file is present.
The staff app and passenger site share the original local database at `db.sqlite3`.

The site checks payment status with PayMongo when the customer returns and prints e-ticket emails
to the Django console. Use PayMongo's simulator
for QR Ph. Scanning the QR with a banking or wallet app can create a real payment. Testing webhook
delivery requires a publicly reachable HTTPS endpoint and a separate PayMongo test webhook.

## Before going live

1. **PayMongo account.** Sign up at paymongo.com, finish business verification, and enable GCash,
   Maya and cards.
2. **Backend `.env`:**
   ```
   PAYMENT_GATEWAY=paymongo
   PAYMONGO_SECRET_KEY=sk_live_...        # use sk_test_... first and run a test booking end to end
   PAYMONGO_WEBHOOK_SECRET=whsk_...
   PAYMONGO_PAYMENT_METHODS=qrph          # add gcash, paymaya or card when enabled on the account
   DJANGO_DEBUG=false
   DJANGO_ALLOWED_HOSTS=<backend domain>
   SECRET_KEY=<your production Django secret key>
   WEBSITE_URL=https://<your website domain>
   WEBSITE_CORS_ORIGINS=https://<your website domain>
   EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
   EMAIL_HOST=...  EMAIL_PORT=587  EMAIL_HOST_USER=...  EMAIL_HOST_PASSWORD=...  EMAIL_USE_TLS=true
   DEFAULT_FROM_EMAIL=KCQ Express <bookings@<your domain>>
   ```
3. **PayMongo webhook.** In the PayMongo dashboard, add a webhook for the event
   `checkout_session.payment.paid` pointing to
   `https://<backend domain>/api/public/payments/paymongo/webhook/`, and put its secret in
   `PAYMONGO_WEBHOOK_SECRET`. The site also checks payment status when the passenger returns, so a
   missed webhook can be reconciled on return. Run `python manage.py expire_website_checkouts`
   every minute on the backend to close abandoned PayMongo checkout sessions after their seat holds expire.
4. **Verify with PayMongo test credentials.** Complete a test booking with each enabled payment method.
   Confirm webhook delivery, e-ticket email, and the port scanner before switching to live keys.
5. **Content.** Use the operating schedule for Camotes–Ormoc and Silad–Bokok. Replace sample contact details
   and outlets, deactivate sample advisories, review the seeded policy drafts, and upload promo banners.
6. **Build and host:** `npm run build` produces static files in `dist/`. Serve them from any static
   host and route every path to `index.html` (it's a single-page app). Build with
   `VITE_API_URL=https://<backend domain>`, or route `/api/public/` to Django on the same origin.
