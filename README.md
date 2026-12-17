# BELORA

BELORA is a local-first salon discovery and appointment booking application. The frontend is React + Vite; the backend is Express; SQLite stores salon, service, team, schedule, account, and appointment data. The demo seed is designed to make the complete customer journey usable immediately.

## Run locally

1. Install Node.js 22.13 or newer (the API uses the built-in `node:sqlite` module).
2. Copy `.env.example` to `.env` and replace `JWT_SECRET` before exposing the app beyond your machine.
3. Run `npm install` from this directory.
4. Run `npm run dev` and open <http://localhost:5173>. Keep that terminal open. The API root at <http://localhost:4000> shows a link to the customer app and the health check. `npm start` starts the API only; do not run `npm start dev`.

The API listens on port 4000. The database is created under `backend/data/`; the salon and service demo catalogue is inserted idempotently, so restarting never clears accounts or appointments. Demo login: `owner@belora.test` / `BeloraDemo2026!`. This account is for local demonstration only.

### AI booking Copilot

The floating BELORA Copilot answers general questions as well as questions about the site, salons, cities, services, professionals and booking steps. For BELORA facts it reads current public catalogue records from SQLite and retrieves the most relevant page guidance; it never invents salon listings or claims a booking is complete. It remembers recent turns and can open a recommended service directly in the real booking flow. It understands Moroccan Darija, Arabic, French and English. Each visitor conversation is stored in `copilot_conversations` and `copilot_messages`; the widget restores it after a refresh and offers a clear-chat action. `knowledge_documents` stores the Copilot's page guide and is refreshed additively at server start. These tables are created by the new idempotent migration; existing salon accounts and bookings are preserved.

To turn on generated AI replies, copy `.env.example` to `.env` in this folder and set `GEMINI_API_KEY`; the default model is `gemini-3.8-flash`. Gemini is preferred when configured. An optional `OPENAI_API_KEY` remains supported as a fallback provider when Gemini is not configured. Keep keys out of `frontend/` and never commit `.env`. Without a key or if the provider is unavailable, the Copilot clearly reports that general AI chat is offline while still searching the live database for matching salon/service results. When AI is enabled, the visitor's chat history and the relevant public BELORA catalogue/page facts are sent for the answer; account records and private bookings are not fetched or added to that context. Since messages are sent as written, visitors should not type passwords or payment details. Use the widget's trash button to delete the currently saved conversation. The Copilot never claims a time is open or a booking is complete; the booking flow checks availability and requires the customer to confirm.

## Architecture and booking rules

The API owns prices, durations, professional-service compatibility, availability, and booking state. The normalized schema is in `database/migrations/`; slot lookup checks the salon and professional schedule, breaks, time off, and confirmed or pending appointments. Creating an appointment runs in a SQLite transaction and rechecks overlap before inserting; a database trigger also rejects overlapping active appointments per professional. Times are stored as ISO UTC values and rendered in the salon's configured timezone. New migration files run idempotently on server start, so a saved local database receives additive Copilot tables without being reset.

SQLite is a convenient single-machine development database. For a multi-instance production service, migrate to PostgreSQL and use a transaction with an exclusion constraint on `(professional_id, tstzrange(start_at, end_at, '[)'))`. Configure managed authentication, email delivery, backups, observability, and deployment secrets before production use.

## Included features

- Salon search and category filters, expanded salon catalogue across 52 Moroccan cities, including 40 additional cities from Chefchaouen and Nador to Mohammedia, Al Hoceima and Oued Zem; 100 more city-specific treatments and 95 professional profiles with distinct portrait URLs.
- Dedicated professional, city, and saved-salon pages; favorites are stored in the browser.
- The professional directory now searches names, specialties, salons and cities, with specialty/city filters and experience/name sorting.
- A dedicated For Salons page explains the appointment, client and service tools in the demo portal, including what public onboarding and payments do not support yet.
- Floating BELORA Copilot with multilingual conversation memory, page guidance, live search across the complete salon/service/professional catalogue, direct booking links, optional server-side AI, and a clear-chat control.
- Multi-step appointment booking and server-calculated availability.
- Registration/login with hashed passwords and signed bearer tokens.
- Customer appointment list and cancellation.
- Owner/staff management views with appointment status actions, service management, and a customer directory. New accounts are stored in the SQLite `users` table with hashed passwords. A salon can see customer contact details only after that customer books with the salon; the owner directory is scoped to that salon.
- The BELORA Edit filters services by specialty and price; the Beauty Journal has 30 color-coded expandable notes; Gift Cards makes a shareable note; Lookbook has 56 filterable inspiration tiles; Help Center has searchable FAQs; Stories includes an 18-chapter long read; and For Salons introduces the demo portal.
- Sixty-five discovery pages: 11 service guides for Hair, Hair Care, Nails, Nail Art, Facials, Brows & Lashes, Skin & Brows, Makeup, Wellness, Bridal and Hair Color; 52 city guides; an interactive three-step Ritual Finder; and a booking guide. Explore includes specialty, city, rating, text search and sorting controls. A discovery dock links to the newer pages throughout the site.
- The homepage, Lookbook, People directory and For Salons page reuse a locally stored Adobe Firefly salon interior plus Canva-generated salon and skincare images. The professional directory also uses the salon-team portraits attached to its seeded records. Original Canva source links and local files are documented in `frontend/public/images/`.
- Role checks and salon membership scoping on private API routes.
- Notification adapter logs confirmation/cancellation events in console mode; no email is sent externally.
- Payments are disabled; no payment is represented as completed.

The city guide route is `/cities/:slug`; the current directory contains 52 city slugs. New service guides include `/makeup`, `/wellness`, `/bridal`, `/hair-color`, `/hair-care`, `/nail-art`, `/facials`, and `/brows-and-lashes`.

## BELORA Stories and media

Open <http://localhost:5173/stories> to view the BELORA 3D scene preview and an 18-chapter story about finding a salon, choosing a treatment and making room for a personal appointment. The local 3D render and its animation keyframes are in `assets/3d-source/`; the preview images are in `frontend/public/media/`.

The hosted Blender MP4 render exceeded its five-minute execution limit, so this version contains the actual 3D source, poster and motion samples, plus a looping animated PNG preview; no MP4 is included. The Stories page links to the hosted interactive scene.

- [Open the BELORA Figma concept board](https://www.figma.com/design/3lTafbClQ17VnnSFdxDCmI)
- [Open the interactive 3D booking scene](https://higgsfield.ai/3d-jutsu/89558371-0e5c-4fd8-a865-5b32f5d33f3d)
- [Open generated image](https://www.canva.com/M/MAHX_39N1Bg?utm_source=OC-AaBlKrqBJJNF&utm_campaign=agent_connector_create_image_asset_opened) · [Open generated image](https://www.canva.com/M/MAHX_x6u4N4?utm_source=OC-AaBlKrqBJJNF&utm_campaign=agent_connector_create_image_asset_opened) · [Open generated image](https://www.canva.com/M/MAHX_2RpVNI?utm_source=OC-AaBlKrqBJJNF&utm_campaign=agent_connector_create_image_asset_opened)

## API overview

Public: `GET /api/salons`, `GET /api/salons/:id`, `GET /api/services`, `GET /api/professionals`, `GET /api/availability`, `POST /api/copilot`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/bookings`.

Authenticated: `GET /api/me/bookings`, `POST /api/bookings/:id/cancel`. Owner/staff: `GET /api/manage/appointments`, `GET /api/manage/customers`, `PATCH /api/manage/appointments/:id`, and service create/update routes under `/api/manage/services`.

## Limitations before production

The local demo uses a seeded SQLite database and a single demo owner account. Password recovery, rescheduling, staff/team schedule editing, cross-device favorites, externally delivered email/reminders, calendar sync, maps, reviews, and payments are not implemented. Configure real email and payment providers only with credentials and verified webhooks. Review retention, consent, rate limits, audit logging, and account recovery requirements for your operating region.



