# KCQ Express public API (for KCQ-Website)

Base: `/api/public` (Vite forwards to `http://127.0.0.1:8000` in development). A production build
can set `VITE_API_URL` to use a separate API origin. No login. Use `api` from
`src/lib/api.js` — never call fetch directly. Errors throw `ApiError` with `.message` (show it as is,
it's written for passengers), `.code` and `.field`.

All times are ISO-8601 in UTC; always display with `src/lib/format.js` (Asia/Manila). Money is a
string with 2 decimals — display with `peso()`.

## GET /site/  → `useSite().site` (already loaded in App)
```json
{
  "contact": {
    "hotline": "(053) 000 0000 (sample)",
    "mobile": "0917 000 0000 (sample)",
    "email": "bookings@example.com",
    "weekday_hours": "Mon–Sat · 7:00 AM – 7:00 PM",
    "holiday_hours": "Sundays and holidays · 8:00 AM – 5:00 PM",
    "messenger_url": "https://m.me/",
    "messenger_note": "Usually replies within an hour",
    "facebook_url": "https://www.facebook.com/",
    "office_name": "Main office",
    "office_address": "Sample address, Ormoc City, Leyte",
    "office_hours": "Mon–Fri · 8:00 AM – 5:00 PM",
    "office_map_url": ""
  },
  "ports": [
    {
      "name": "Bokok",
      "location": "Cebu"
    },
    {
      "name": "Camotes",
      "location": "Leyte"
    },
    {
      "name": "Ormoc",
      "location": "Ormoc City, Leyte"
    },
    {
      "name": "Silad",
      "location": "Villaba, Leyte"
    }
  ],
  "routes": [
    {
      "origin": "Camotes",
      "destination": "Ormoc",
      "trips_upcoming": 40
    },
    {
      "origin": "Ormoc",
      "destination": "Camotes",
      "trips_upcoming": 40
    },
    {
      "origin": "Bokok",
      "destination": "Silad",
      "trips_upcoming": 27
    },
    {
      "origin": "Silad",
      "destination": "Bokok",
      "trips_upcoming": 26
    }
  ],
  "fares": {
    "base": "400.00",
    "types": [
      {
        "code": "adult",
        "label": "Adult",
        "note": "Regular fare",
        "price": "400.00",
        "discount": "0.00"
      },
      {
        "code": "child",
        "label": "Child",
        "note": "4–10 years · 50% off",
        "price": "200.00",
        "discount": "200.00"
      },
      {
        "code": "infant",
        "label": "Infant",
        "note": "1–3 years · free",
        "price": "0.00",
        "discount": "400.00"
      },
      {
        "code": "senior",
        "label": "Senior citizen",
        "note": "20% off · ID at boarding",
        "price": "320.00",
        "discount": "80.00"
      },
      {
        "code": "student",
        "label": "Student",
        "note": "20% off · ID at boarding",
        "price": "320.00",
        "discount": "80.00"
      }
    ]
  },
  "baggage": {
    "free_kg": 7,
    "excess_per_kg": "50.00"
  },
  "banner": {
    "id": 3,
    "title": "Afternoon Silad to Bokok trip suspended tomorrow (sample)",
    "severity": "SUSPENDED",
    "severity_label": "Suspended",
    "affected_routes": "Silad → Bokok",
    "summary": "The 1:00 PM trip from Silad is suspended due to rough seas. Affected passengers can rebook for free or request a refund.",
    "details": "The Philippine Coast Guard raised a gale warning. Small-boat trips on this route are on hold until it is lifted.",
    "what_to_do": [
      "Rebook for free on any trip in the next 30 days.",
      "Or ask for a full refund to the payment method you used."
    ],
    "next_update": "Next update by 12:00 PM.",
    "posted_at": "2026-12-11T05:03:12.181088+00:00"
  },
  "promos": [],
  "booking": {
    "hold_minutes": 15,
    "cutoff_minutes": 60,
    "max_passengers": 10,
    "gateway": "test",
    "methods": [
      {
        "code": "gcash",
        "label": "GCash"
      },
      {
        "code": "paymaya",
        "label": "Maya"
      },
      {
        "code": "card",
        "label": "Credit/debit card"
      }
    ]
  }
}
```
- `banner`: the advisory shown in the strip under the header (Layout already renders it).
- `promos`: admin-uploaded 4:5 images; when empty show the sea-gradient `.placeholder` art.
- `ports`: every port in the trip data, for the From/To dropdowns. `routes`: popular routes.
- `booking.gateway`: `"test"` locally (fake checkout page), `"paymongo"` in production.

## GET /trips/?origin=&destination=&date=YYYY-MM-DD → `api.searchTrips({origin, destination, date})`
```json
{
  "origin": "Silad",
  "destination": "Bokok",
  "date": "2026-12-12",
  "trips": [
    {
      "id": 130,
      "origin": "Silad",
      "destination": "Bokok",
      "departure_time": "2026-12-11T23:00:00+00:00",
      "arrival_time": "2026-12-12T02:00:00+00:00",
      "duration_minutes": 180,
      "boat": "Boat 1",
      "fare_from": "400.00",
      "seats_total": 40,
      "seats_left": 40,
      "state": "available"
    },
    {
      "id": 131,
      "origin": "Silad",
      "destination": "Bokok",
      "departure_time": "2026-12-12T05:00:00+00:00",
      "arrival_time": "2026-12-12T08:00:00+00:00",
      "duration_minutes": 180,
      "boat": "Boat 1",
      "fare_from": "400.00",
      "seats_total": 40,
      "seats_left": 40,
      "state": "suspended",
      "advisory": {
        "id": 3,
        "title": "Afternoon Silad to Bokok trip suspended tomorrow (sample)",
        "severity": "SUSPENDED"
      }
    }
  ],
  "dates": [
    {
      "date": "2026-12-09",
      "trips": 0,
      "bookable": 0
    },
    {
      "date": "2026-12-10",
      "trips": 0,
      "bookable": 0
    },
    {
      "date": "2026-12-11",
      "trips": 2,
      "bookable": 0
    },
    {
      "date": "2026-12-12",
      "trips": 2,
      "bookable": 1
    },
    {
      "date": "2026-12-13",
      "trips": 2,
      "bookable": 2
    },
    {
      "date": "2026-12-14",
      "trips": 2,
      "bookable": 2
    },
    {
      "date": "2026-12-15",
      "trips": 2,
      "bookable": 2
    }
  ],
  "next_available": null
}
```
- `state`: `available` | `sold_out` | `closed` (online sales close 60 min before departure) | `departed` | `suspended`.
  Only `available` can be selected. Also disable when `seats_left` < passengers in the search.
- `advisory` (optional on a trip): `{"id", "title", "severity"}` — show it on the card, link to /advisories/<id>.
- `dates`: 7 days centred on `date` for the date strip (`bookable` = trips that can still be booked).
- `next_available`: next date with a bookable trip when this day has none (else null).

## GET /trips/<id>/ → `api.trip(id)` — one trip, same shape as a search result.

## GET /trips/<id>/seats/ → `api.seats(id)`
```json
{
  "trip_id": 130,
  "seats": [
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "…"
  ],
  "taken": []
}
```
Seats are numbered 1..N. `taken` = sold or held by someone paying right now.

## POST /bookings/ → `api.createBooking(body)` (saves the access key)
Request:
```json
{
  "trip_id": 130,
  "return_trip_id": null,
  "passengers": [{"name": "Juan Dela Cruz", "age_group": "adult", "seat": "5", "return_seat": null},
                 {"name": "Lola Dela Cruz", "age_group": "senior"}],
  "contact": {"email": "juan@example.com", "mobile": "0917 123 4567"},
  "agree_terms": true
}
```
`seat`/`return_seat` are optional — missing seats are auto-assigned. Response 201:
```json
{
  "booking": {
    "reference": "KCQ-84MSEQ",
    "status": "PENDING_PAYMENT",
    "used": false,
    "cancelled_tickets": 0,
    "hold_expires_at": "2026-12-11T05:20:13.645690+00:00",
    "seconds_left": 899,
    "can_pay": true,
    "created_at": "2026-12-11T05:05:13.647734+00:00",
    "paid_at": null,
    "payment_method": "",
    "total_amount": "720.00",
    "contact": {
      "email": "juan@example.com",
      "mobile": "09171234567"
    },
    "trips": [
      {
        "id": 130,
        "origin": "Silad",
        "destination": "Bokok",
        "departure_time": "2026-12-11T23:00:00+00:00",
        "arrival_time": "2026-12-12T02:00:00+00:00",
        "duration_minutes": 180,
        "boat": "Boat 1",
        "fare_from": "400.00",
        "leg": "OUT"
      }
    ],
    "passengers": [
      {
        "index": 1,
        "name": "Juan Dela Cruz",
        "age_group": "adult",
        "type_label": "Adult",
        "price": "400.00",
        "discount": "0.00",
        "seats": {
          "OUT": "5"
        }
      },
      {
        "index": 2,
        "name": "Lola Dela Cruz",
        "age_group": "senior",
        "type_label": "Senior citizen",
        "price": "320.00",
        "discount": "80.00",
        "seats": {
          "OUT": "1"
        }
      }
    ],
    "tickets": [],
    "suspension": null,
    "requests": []
  },
  "access_key": "<secret, saved by api.createBooking>"
}
```
Errors: 400 validation (`field` says which input: `contact.email`, `contact.mobile`, `passengers.0.name`,
`agree_terms`, `passengers`), 409 `seat_taken` / `sold_out` / `trip_closed` / `trip_suspended` / `trip_departed`:
```json
{
  "detail": "Seat 5 was just taken. Choose another seat.",
  "code": "seat_taken",
  "field": "seats"
}
```

## GET /bookings/<ref>/ → `api.booking(ref)` (needs the saved key; 404 `not_found` without it)
Confirmed example:
```json
{
  "reference": "KCQ-84MSEQ",
  "status": "CONFIRMED",
  "used": false,
  "cancelled_tickets": 0,
  "hold_expires_at": "2026-12-11T05:20:14.095740+00:00",
  "seconds_left": 0,
  "can_pay": false,
  "created_at": "2026-12-11T05:05:13.647734+00:00",
  "paid_at": "2026-12-11T05:05:14.328980+00:00",
  "payment_method": "gcash",
  "total_amount": "720.00",
  "contact": {
    "email": "juan@example.com",
    "mobile": "09171234567"
  },
  "trips": [
    {
      "id": 130,
      "origin": "Silad",
      "destination": "Bokok",
      "departure_time": "2026-12-11T23:00:00+00:00",
      "arrival_time": "2026-12-12T02:00:00+00:00",
      "duration_minutes": 180,
      "boat": "Boat 1",
      "fare_from": "400.00",
      "leg": "OUT"
    }
  ],
  "passengers": [
    {
      "index": 1,
      "name": "Juan Dela Cruz",
      "age_group": "adult",
      "type_label": "Adult",
      "price": "400.00",
      "discount": "0.00",
      "seats": {
        "OUT": "5"
      }
    },
    {
      "index": 2,
      "name": "Lola Dela Cruz",
      "age_group": "senior",
      "type_label": "Senior citizen",
      "price": "320.00",
      "discount": "80.00",
      "seats": {
        "OUT": "1"
      }
    }
  ],
  "tickets": [
    {
      "ticket_number": "KCQ-84MSEQ-1",
      "leg": "OUT",
      "passenger_name": "Juan Dela Cruz",
      "age_group": "adult",
      "type_label": "Adult",
      "seat_number": "5",
      "boarding_status": "NOT_BOARDED",
      "trip": {
        "id": 130,
        "origin": "Silad",
        "destination": "Bokok",
        "departure_time": "2026-12-11T23:00:00+00:00",
        "arrival_time": "2026-12-12T02:00:00+00:00",
        "duration_minutes": 180,
        "boat": "Boat 1",
        "fare_from": "400.00"
      }
    },
    "…one per passenger per trip"
  ],
  "suspension": null,
  "requests": []
}
```
- `status`: `PENDING_PAYMENT` | `CONFIRMED` | `EXPIRED` | `CANCELLED` | `NEEDS_ATTENTION` (paid, staff are fixing a seat problem).
- `seconds_left`: seat-hold countdown while `PENDING_PAYMENT` (also `hold_expires_at`).
- `used`: every ticket has been scanned at boarding. `suspension`: non-null when a confirmed booking's trip
  was suspended — offer "Rebook for free" / "Request a refund" (POST requests).
- `requests`: rebooking/refund requests already sent: `[{"kind": "REFUND", "status": "OPEN", "created_at"}]`.
- Passengers: `seats` is keyed by leg: `"OUT"` and, for round trips, `"RET"`. `price` is per trip.
- Tickets exist only once CONFIRMED. The QR code encodes `ticket_number` (the port scanner reads it).

## POST /bookings/<ref>/pay/ {"method": "gcash"|"paymaya"|"card"} → `api.pay(ref, method)`
```json
{
  "checkout_url": "http://localhost:5173/pay/test/KCQ-84MSEQ",
  "booking": "…same shape as GET /bookings/<ref>/…"
}
```
Send the browser to `checkout_url` with `window.location.assign`. Errors: 409 `hold_expired`, 409 `already_paid`,
502 `gateway_error`. The gateway returns the passenger to:
- success: `/booking/<ref>?payment=done` → poll `api.booking(ref)` every 2–3 s (max ~60 s) until CONFIRMED;
- cancel/failure: `/booking/<ref>/pay?payment=cancelled` → show "Payment not completed", seats still held.

## POST /bookings/<ref>/cancel/ → `api.cancelBooking(ref)` — release the hold ("Start again").
## POST /bookings/<ref>/requests/ {"kind": "REBOOK"|"REFUND", "message"} → `api.requestChange(...)` — returns the booking.
## POST /bookings/<ref>/test-pay/ {"result": "paid"|"failed"} → `api.testPay(...)` — test gateway page only.
## POST /bookings/lookup/ {"reference", "contact"} → `api.lookupBooking(ref, contact)` → `{booking, access_key}`
`reference` can be a booking reference (the `KCQ-` prefix is optional for a six-character reference) or a full e-ticket number.
`contact` is the email or mobile used when booking. A mismatch returns 404 `not_found`. Rate limits return 429.

## GET /outlets/ → `api.outlets()`
```json
[
  {
    "id": 4,
    "name": "Ormoc Port Passenger Terminal (sample)",
    "kind": "PORT_TERMINAL",
    "kind_label": "Port terminal",
    "address": "Ormoc City Port, Ormoc City, Leyte",
    "phone": "0917 000 0001",
    "map_url": "",
    "hours": [
      {
        "day": 0,
        "label": "Mon",
        "full": "Monday",
        "text": "4:00 AM – 7:00 PM"
      },
      {
        "day": 1,
        "label": "Tue",
        "full": "Tuesday",
        "text": "4:00 AM – 7:00 PM"
      },
      {
        "day": 2,
        "label": "Wed",
        "full": "Wednesday",
        "text": "4:00 AM – 7:00 PM"
      },
      {
        "day": 3,
        "label": "Thu",
        "full": "Thursday",
        "text": "4:00 AM – 7:00 PM"
      },
      {
        "day": 4,
        "label": "Fri",
        "full": "Friday",
        "text": "4:00 AM – 7:00 PM"
      },
      {
        "day": 5,
        "label": "Sat",
        "full": "Saturday",
        "text": "4:00 AM – 7:00 PM"
      },
      {
        "day": 6,
        "label": "Sun",
        "full": "Sunday",
        "text": "4:00 AM – 7:00 PM"
      }
    ]
  }
]
```
`hours` is 7 rows Mon..Sun (`text` null = not listed) or `[]`. `map_url` empty → use `mapsUrl(address)`.

## GET /faqs/ → `api.faqs()`
```json
{
  "categories": [
    {
      "code": "booking",
      "label": "Booking & payment",
      "items": [
        {
          "id": 1,
          "question": "Which payment methods can I use?",
          "answer": "Online you can pay with GCash, Maya, or a Visa or Mastercard credit/debit card. At our port terminals and ticket outlets you can also pay in cash."
        }
      ]
    },
    {
      "code": "fares",
      "label": "Fares & discounts",
      "items": [
        {
          "id": 5,
          "question": "How much is the fare?",
          "answer": "The regular fare is ₱400.00 per passenger, one way."
        }
      ]
    },
    "…6 categories: booking, fares, baggage, boarding, weather, safety (items may be empty)"
  ]
}
```

## GET /advisories/ → `api.advisories()`  ·  GET /advisories/<id>/ → `api.advisory(id)` (adds `trips`)
```json
{
  "id": 3,
  "title": "Afternoon Silad to Bokok trip suspended tomorrow (sample)",
  "severity": "SUSPENDED",
  "severity_label": "Suspended",
  "affected_routes": "Silad → Bokok",
  "summary": "The 1:00 PM trip from Silad is suspended due to rough seas. Affected passengers can rebook for free or request a refund.",
  "details": "The Philippine Coast Guard raised a gale warning. Small-boat trips on this route are on hold until it is lifted.",
  "what_to_do": [
    "Rebook for free on any trip in the next 30 days.",
    "Or ask for a full refund to the payment method you used."
  ],
  "next_update": "Next update by 12:00 PM.",
  "posted_at": "2026-12-11T05:03:12.181088+00:00"
}
```
Detail adds `"trips": [trip objects without seats/state]`. `severity`: SUSPENDED | DELAYED | INFO.

## GET /pages/<slug>/ → `api.page('terms'|'refund'|'privacy')`
```json
{
  "slug": "refund",
  "title": "Refund policy",
  "intro": "When you can get your money back, how to ask, and how long it takes.",
  "updated_on": "2026-12-11",
  "sections": [
    {
      "id": 9,
      "heading": "Weather suspensions and cancellations",
      "paragraphs": [
        "If the Philippine Coast Guard suspends sea travel, or KCQ Express cancels a trip, you can choose a free rebooking or a full refund of the fare."
      ]
    },
    {
      "id": 10,
      "heading": "Changes you ask for",
      "paragraphs": [
        "Ask at least 24 hours before departure to move to another trip. Changes depend on seat availability on the new trip."
      ]
    }
  ]
}
```
