# Pietra: pizza ordering site

Next.js, TypeScript and Tailwind CSS. Orders are stored in SQLite, built into Node (24 or newer).

    npm install
    npm run dev        # http://localhost:3000

| Page | What it does |
| --- | --- |
| `/` | Scroll animation, menu, cart |
| `/checkout` | Delivery or pickup, details, Google Pay or PhonePe |
| `/order/<token>` | Payment, then live order status |
| `/kitchen` | Staff: confirm payments, move orders along |

## Make it yours

- `src/lib/site.ts`: restaurant name, opening hours, delivery fee
- `src/lib/menu.ts`: dishes and prices
- `design/source/`: original photos. After changing them run `npm run images`

## Taking real payments

Copy `.env.example` to `.env.local` and fill in:

- `UPI_VPA`: the restaurant's UPI ID. Use a business one: UPI apps often block payment links to personal IDs.
- `KITCHEN_PASSWORD`: for `/kitchen`
- `DEMO_PAYMENTS`: `true` only for trying things out. Ignored once `UPI_VPA` is set.

On a phone, the customer's app opens with the amount filled in. On a computer they scan a QR code.
They then send the 12-digit UPI reference, and staff match it with the bank before cooking.
A UPI link alone can't tell the site that money arrived. For automatic confirmation, connect a
payment gateway (such as Razorpay or PhonePe's) and call `applyTransition(token, "confirm")`
from its verified webhook.

## Hosting

Orders are written to `data/orders.db`, so host it on a server with a permanent disk, and back that
file up. On serverless hosts such as Vercel, swap `src/lib/orders.ts` for a hosted database first.
Serve it over HTTPS: kitchen sign-in needs it.
