# BreakBite

**Your Break. Your Food. Right on Time.**
A campus food pre-ordering prototype with a student app and a vendor dashboard. It is a student competition project and is not affiliated with or integrated with any food delivery company. 

## Run it

- **Quickest:** open `dist/index.html` in Chrome or Edge. It is one self-contained file and works offline.
- **From source:** `npm install`, then `npm run build`.
- **Tests:** `npm test` (order rules). `node test/e2e.cjs` runs the full browser flow and needs Playwright installed separately.

## Demo script (about 2 minutes)

1. Open the app in two windows of the same browser, side by side.
2. In the second window, click **Vendor dashboard** (shown as **Open vendor dashboard** in the top banner on smaller screens).
3. Student window: pick a slot, add food, open the cart, **Place Order**.
4. Vendor window: **Accept Order**, **Start Preparing**, **Mark as Ready**, **Mark as Collected**.
5. The student tracker updates after each click. Refresh to show that the order is still there.
6. Open **Analytics**. Use **Reset demo data** before the next judge.

## Limits of this local demo

- Data lives in `localStorage` in one browser. It does **not** sync between devices or browsers.
- Account switching is a demo control, not real login. There are no payments.
- Vendors, people and sample orders are fictional. Sample orders count towards analytics and slot capacity.
- All stalls share one vendor dashboard.
- Food pictures are original illustrations. To use photos, change `image` in `src/data/menu.js`.

## Structure

| Path | Contents |
|---|---|
| `src/components` | Navbar, FoodCard, BreakSlotSelector, Cart, OrderTracker, VendorDashboard, OrderCard, Analytics, shared UI |
| `src/pages` | Home, Orders, Student Dashboard, Profile |
| `src/lib/orders.js` | Order rules (pure functions) |
| `src/lib/store.js` | Saved data. Replace this to connect a backend |
| `src/data` | Menu, slots, demo accounts, sample orders, artwork |

## Stack

React 19, Tailwind CSS 4, Lucide icons (through `react-icons/lu`), esbuild. Charts are built with plain HTML and CSS (Recharts is not used). Font: DM Sans (SIL Open Font License).

## Next step: a shared backend

To sync real phones, create a Supabase `orders` table matching the order object in `src/lib/orders.js`, replace the read and write calls in `src/lib/store.js`, subscribe to realtime changes, and add authentication with row-level security.

##Team Member
1. Sagarjit Singh Batish
2. Paras Garg
3. Chirag
