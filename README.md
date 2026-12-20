# Nexus Gear — Gaming Accessories Store

A responsive React, Express, and MongoDB gaming accessories storefront with product browsing, cart management, wishlist, mock checkout, and order confirmation. The existing product API and database schema are retained.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create the environment file:
   ```bash
   copy .env.example .env
   ```
3. On Windows PowerShell, set `MONGODB_URI` in `.env` to your MongoDB connection string if it differs from the default.
4. Add the sample gaming catalogue:
   ```bash
   npm run seed
   ```
   Seeding is additive and idempotent: it adds missing sample gaming products by name and does not update or remove existing products, customers, or orders. The storefront only lists products in gaming accessory categories; older general-catalogue records remain in the database unchanged.
5. Start both applications:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5173`.

The Express API runs at `http://localhost:5000`.
For Atlas `mongodb+srv://` URIs, the server uses Google Public DNS (`8.8.8.8` and `8.8.4.4`) for SRV lookups because this environment's Node resolver points to an inactive localhost DNS server. This sends DNS queries to Google.

## Commands

```bash
npm run dev       # Start client and server
npm run build     # Build client and server
npm run test      # Run frontend and backend tests
npm run lint      # Run TypeScript checks
npm run seed      # Add missing sample gaming products without replacing existing records
```

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server health |
| GET | `/api/products` | List products; optional `search` and `category` query parameters |
| GET | `/api/products/:id` | Retrieve one product |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders/:id` | Retrieve an order by public order ID |

`POST /api/orders` accepts customer fields and cart items:

```json
{
  "customerName": "Aarav Sharma",
  "email": "aarav@example.com",
  "phone": "+91 98765 43210",
  "deliveryAddress": "Flat 12, Market Road",
  "city": "Bengaluru",
  "state": "Karnataka",
  "pinCode": "560001",
  "items": [
    { "productId": "MongoDB product ObjectId", "quantity": 1 }
  ]
}
```

Use `Idempotency-Key` to safely retry an order submission.

## Security and Data

- Server prices and stock are authoritative; client prices are never trusted.
- Zod validates order input and Mongoose validates persisted models.
- Credentials remain in `.env`, which is excluded from Git.
- Checkout is educational and never collects real card information.

## Documentation

- [Architecture](./docs/architecture.md)
- [API reference](./docs/api.md)
- [Testing report](./docs/testing.md)
