
# Tati's Momo Corner – website, ordering & admin

React + TypeScript + Vite + Tailwind front-end, Node + Express back-end, JSON-file database.
Original brand colours are kept (green / lime / orange / cream / beige).

## Run on Windows (VS Code)
1. Install Node.js 20 or newer (nodejs.org).
2. Open this folder in VS Code, open a terminal and run:
   ```
   npm install
   copy .env.example .env
   ```
3. Open `.env` and type a password after `ADMIN_PASSWORD=` (8+ characters).
4. `npm run dev` → website at http://localhost:5173, admin at http://localhost:5173/admin

## Put it online (needs Node hosting – not static hosting)
```
npm install
npm run build
npm start
```
The server (port from `.env`, default 3000) serves the website, the API and the admin. Use any host that runs Node (a VPS, Render, Railway…). Keep the `data/` folder on a persistent disk.

## What the owner can do at /admin
- **Orders** – see new orders, change status (New → Preparing → Ready → Completed / Cancelled), delete.
- **Menu & Products** – both stalls: add / edit / delete items, change prices, upload photos, hide items, mark the Sunday Special.
- **Gallery** – add several photos at once, replace or delete any photo, add an optional caption. They appear in the website's "Food Gallery" section automatically (up to 60). With no photos the section and its menu link are hidden.
- **Stalls & Settings** – phone, WhatsApp number, hours, address, Google Maps link, Instagram, stall photos, menu categories.

## How ordering works
Customer adds items → enters name + mobile → order is saved on the server (prices are always taken from the database, never from the browser) → a WhatsApp button opens with the full order message. Payment is **pay at the stall**; no online payment is built, so no payment keys are needed.

## Data
Everything lives in `data/` (`db.json`, a `db.json.bak` copy and `uploads/` photos). Back this folder up. Delete it only if you want to start over from the seed menu.

## Things to check
- **Homepage (hero) photo:** cream + green hero with text on the left and one large food photo on the right (`src/assets/images/hero-momos.jpg`). To change it, upload a new one at Admin → Stalls & Settings → Homepage picture. Best: a 16:9 photo, 1600 px or wider, light/cream background, plate on the right and empty space on the left.
- **Vadapav photos:** सिंगल वडापाव, वडापाव प्लेट and ब्रेड पकोडा have photos. The plate and bread pakoda photos are the ones you supplied; they look like stock photos and the plate one still has a faint stock-site watermark – make sure you have the right to use them, or replace them with your own (Admin → Menu & Products → Edit). पाव वडा still shows the logo placeholder. Prompts: `AI_IMAGE_PROMPTS.md`.
- **Prices:** Veg Steam Momos 59, Steam Paneer Momos 79, Veg Fry Momos 79, Veg Kurkure Momos 129; French Fries Plain 59 / Masala 70 / Peri Peri 89 / Mayo 89 / Cheese 89; Veg Sandwich 40. Applied once to existing installs (existing items updated, no duplicates); later Admin edits stay.
- **Owner name:** shown beside the phone number in the footer and "Find us" card. It is the `ownerName` constant in `src/data/content.ts`.
- **Menu grid:** 2 cards per row on phones, 3 on tablets, 4 on desktop. The desktop side cart was removed to give the cards room; use the Order button in the header or the "View order" bar.
- Phone/WhatsApp **7350620720**, hours **2:30 PM – 10:00 PM** and the Maps link were read from your screenshots – edit in Admin if wrong.
- Older installs: on first start the server applies one-time updates (prices, removed items, Marathi stall name "भाऊचा वडापाव", Vadapav menu). Later Admin edits are never overwritten.

## Phones show the laptop design (scaled down)

On screens narrower than 1024 px, `index.html` lays the page out at the desktop width (1024 px) and scales it to fit, so phones show the same layout as a laptop, just smaller (pinch-zoom works). Laptops and desktops are not affected. To use a wider laptop layout on phones (smaller text), raise `DESIGN_WIDTH` in the small script in `index.html`, for example to `1280`. To go back to a separate mobile layout, delete that script block.
