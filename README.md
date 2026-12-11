# Shop POS — Point-of-Sale System for a Construction-Materials Store

A web-based point-of-sale and sales-recording system that I built and maintain as a freelance
full-stack developer for a construction-materials retailer in Thailand (~1,000 products).
Store staff use it every day on a desktop at the counter and on an Android phone on the shop floor.

> **About the data:** the production database stays private. Everything in the screenshots and in
> `db/demo_seed.sql` is **fictional demo data** (products, prices and customers).

| | |
|---|---|
| **Role** | Sole developer: requirements, design, implementation, deployment, maintenance |
| **Period** | 2026 – present |
| **Users** | Store owner (reports, dashboard) and staff (daily sales) |
| **Stack** | PHP 8.3 · MySQL 8.4 · Vanilla JavaScript · HTML/CSS · Chart.js · Apache (Laragon) |
| **User manual (Thai)** | [docs/คู่มือการใช้งาน.pdf](docs/คู่มือการใช้งาน.pdf) |

---

## Screenshots

**Desktop sale screen:** pick products by category or search; the cart computes the total and change
![Sale screen](docs/screenshots/02-sale.png)

**Sales dashboard:** KPIs vs. previous period, daily trend, payment mix, in-store vs. delivery
![Dashboard](docs/screenshots/07-dashboard.png)

**Category drill-down, top products and busiest hours**
![Dashboard drill-down](docs/screenshots/08b-dashboard-drilldown.png)

<table>
<tr>
<td width="33%"><img src="docs/screenshots/10-m-sale-added.png" alt="Mobile sale"><br><sub>Mobile POS: tap to add, cart bar always visible</sub></td>
<td width="33%"><img src="docs/screenshots/11-m-cart.png" alt="Mobile cart"><br><sub>Full-screen cart with large controls</sub></td>
<td width="33%"><img src="docs/screenshots/12-m-history.png" alt="Mobile history"><br><sub>Read-only "today" history for staff</sub></td>
</tr>
</table>

<details>
<summary>More screenshots (history, products, categories, print, login)</summary>

![History](docs/screenshots/03-history.png)
![Products](docs/screenshots/04-product.png)
![Categories](docs/screenshots/05-category.png)
![Print report](docs/screenshots/06-print.png)
![Login](docs/screenshots/01-login.png)
</details>

---

## Features

### Sales (desktop & mobile)
- Product picker with search and category filters, cart with quantity editing
- Sale price, cash received and change calculation; multiple payment methods
- Three bill types: **cash bill**, **delivery bill** (customer address), or **no bill**
- Paid / unpaid tracking. Unpaid bills can be settled later and stay in the history.

### Mobile POS (designed for a non-technical employee)
- Large two-column product cards, sticky search bar and swipeable category chips
- Feedback when an item is added: toast message, short vibration and card flash
- Bottom bar always shows item count and total; full-screen cart with large − / + buttons
- **Safe save:** the page waits until the server confirms the sale before it resets. The original
  desktop flow redirected immediately and could lose a sale on a slow network.
- Guards against mistakes: cannot check out an empty cart, confirm before clearing, and the Android Back
  button closes pop-ups instead of leaving the page

### Sales history
- Desktop: full history with filters (payment method, cash/delivery, paid status, has note), editing
  and reprinting bills
- Mobile: **read-only "today" view**. The server only sends today's records, auto-refreshes every 60 s
  and reloads itself at midnight.

### Sales dashboard (for the owner)
- Period picker: today / 7 days / this month / last month / this year / all / custom range
- KPI cards (revenue, outstanding, bills, average bill, units sold) with ▲▼ % vs. the previous period
- Daily or monthly revenue trend, payment-method mix, in-store vs. delivery split
- Best-selling categories with **drill-down** to products (sortable, searchable), top-10 products,
  hourly sales chart
- Chart.js is bundled locally, so the dashboard works even when the store's internet is down

### Product & category management
- CRUD for products (name, unit, price, image, multiple categories) and categories
- Bulk product import from Excel through a Python script that logs in and posts to `php/process.php` (internal tool, not included because it reads the store's spreadsheets)
- Printable sales reports

---

## Architecture

```mermaid
flowchart LR
    subgraph Store LAN
      PC[Desktop browser] -- HTTP --> A
      Phone[Android phone] -- Wi-Fi --> A
    end
    A[Apache + PHP 8.3<br/>18 JSON endpoints] --> M[(MySQL 8.4<br/>127.0.0.1 only)]
    X[Python import script] -- authenticated POST --> A
```

- **Front end:** HTML pages assembled from reusable HTML templates (product card, cart, bill,
  pop-ups), with vanilla JavaScript calling PHP endpoints through `fetch`
- **Back end:** small PHP endpoints (`fetch*`, `add*`, `edit*`, `del*`, `salesummary`) that share one
  DB/auth module. All SQL uses **prepared statements**.
- **Deployment:** runs on the store's PC and is reachable only on the store LAN. It is not exposed to the internet.

### Data model (simplified)

| Table | Purpose |
|---|---|
| `product` | name, unit, price, image id, category ids (JSON) |
| `catagory` | product categories |
| `image` | product image paths |
| `payment` | payment methods |
| `history` | one row per sale: customer, amount, cash/delivery, payment, paid status, time, line items (JSON), bill details (JSON) |
| `app_password` | single hashed store password, protected by triggers (no second row, no delete) |

---

## Engineering highlights

### 1. Security hardening before opening the app on the LAN
Before giving phones access over Wi-Fi, I audited the app and fixed:

| Severity | Issue | Fix |
|---|---|---|
| Critical | File upload accepted any extension, so an uploaded `.php` file could run on the server (RCE) | Accept only real images (checked from file content, ≤ 5 MB), sanitise names, never overwrite, and block script execution in the upload folder |
| High | Spreadsheets and documents could be downloaded without logging in | Whitelist web file types in `.htaccess`, disable directory listing |
| High | MySQL listened on all interfaces with a passwordless root user | Bind to `127.0.0.1`, add a least-privilege app user |
| High | Unlimited password guessing | Lock an IP for 15 min after 5 failed attempts |
| Medium | Stored XSS through customer, product and note fields | Render with `textContent` / `escapeHTML()` (~40 sinks in 7 files) |
| Medium | PHP/SQL error messages shown to users | Log server-side, return generic errors |
| Low | No security headers, no origin check | `nosniff`, `X-Frame-Options`, `Referrer-Policy`; reject cross-origin POSTs |

Login is a single store password: one entry per device per day, expiring at midnight.
Sessions use `HttpOnly` + `SameSite=Lax` cookies and the session ID is regenerated on login.
Changing the password logs out every device.

### 2. Performance: 2 s → under 0.03 s per request
After MySQL was bound to IPv4 only, every page became slow. I traced the cause to `localhost`
resolving to IPv6 (`::1`) first on Windows: each connection waited ~2 s before falling back to
`127.0.0.1`. Connecting to `127.0.0.1` directly brought each API call down to **0.005–0.03 s**.

### 3. Refactoring
- 18 endpoints each opened their own hard-coded DB connection. I replaced them with **one shared module**
  that also enforces authentication, so every endpoint is protected automatically.
- Mobile pages **reuse the desktop sale logic unchanged** and only wrap it, so both platforms always
  behave the same.

### 4. Server-side aggregation for the dashboard
Sales history is large, so totals, trends, payment mix and hourly sales are computed in SQL
(`GROUP BY`). Per-category and per-product totals need the JSON line items, so they are parsed
row by row to keep memory low. Bill-level discounts are spread across line items in proportion to price.
Only the summary is sent to the browser.

---

## Run locally (demo)

Requirements: [Laragon](https://laragon.org/) (or any Apache + PHP 8.1+ + MySQL 8 stack).

```bash
# 1. put the project in the web root, e.g. C:\laragon\www\shop-pos
# 2. create the database and load the structure + demo data
mysql -uroot -h127.0.0.1 -e "CREATE DATABASE shoppos_demo CHARACTER SET utf8mb4"
mysql -uroot -h127.0.0.1 shoppos_demo < db/schema.sql
mysql -uroot -h127.0.0.1 shoppos_demo < db/demo_seed.sql
# 3. point the app at it
copy php\config.example.php php\config.php   # set 'name' => 'shoppos_demo' (and your DB user/password)
```

Open `http://localhost/shop-pos/` and log in with the demo password **`demo1234`**.
The mobile pages are `salermobile.html` and `historymobile.html`.

To regenerate the demo data (dates relative to today): `python db/make_demo_seed.py`

### Project structure
```
index.php, *.html        pages (sale, history, products, categories, print, dashboard, mobile pages)
login.php                single-password login
html/                    reusable HTML templates (product card, cart row, bills, pop-ups, nav)
js/                      page logic (saler.js, his.js, dashboard.js, ...) + vendor/chart.umd.min.js
css/                     styles per page
php/                     JSON endpoints, db.php (shared connection + auth guard), auth.php
db/                      schema.sql, demo_seed.sql, make_demo_seed.py
sql/                     auth table, least-privilege DB user, index, security checklist
```

---

## Testing
- Syntax checks for all PHP (`php -l`), JS (Node.js) and Python files
- Mobile pages tested in Chrome device emulation (412×915): cart, pop-ups, menu and filters
- Dashboard numbers checked against the database: the category totals add up exactly to revenue
  for the test month
- Security checks over the real LAN IP: blocked file types return 403/404, fake images and `.php`
  uploads are rejected, brute-force lockout works, cross-origin POST returns 403, XSS payloads render as text

---

## What I learned
- Designing for a real, non-technical user changes priorities: big touch targets, clear
  feedback and preventing mistakes matter more than extra features.
- "It works on my machine" is not the same as "it is safe on a network". Auditing before rollout
  found a critical RCE hole.
- Measure before optimising: the slowdown came from name resolution, not from PHP or SQL.
