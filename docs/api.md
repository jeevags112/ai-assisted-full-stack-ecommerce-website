# API Reference

## Health

`GET /api/health`

Response: `{"status":"ok"}`

## Products

`GET /api/products?search=watch&category=Electronics`

Returns `{ "products": [...], "categories": [...] }`.

`GET /api/products/:id`

Returns `{ "product": {...} }`. Invalid ObjectIds return `400`; missing products return `404`.

## Orders

`POST /api/orders`

Returns `201` with `{ "order": {...}, "wasExisting": false }` for a new order. Invalid input returns `400`, unavailable inventory returns `409`, and unknown products return `404`.

Send an `Idempotency-Key` header to retry safely. Retrying the same key returns `200` and the original order.

`GET /api/orders/:id`

Returns `{ "order": {...} }` using the public `orderId`, not the MongoDB `_id`.
