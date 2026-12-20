# Architecture

The application uses two npm workspaces:

- `client/` contains the React and TypeScript user interface.
- `server/` contains Express controllers, routes, Mongoose models, services, middleware, and tests.

## Communication

React calls same-origin `/api` URLs. Vite proxies these requests to Express during development. Express reads data from MongoDB and returns JSON. Cart state remains in browser local storage; authoritative product and order data remain on the server.

## Major Server Modules

- `config/database.ts`: MongoDB connection lifecycle.
- `models/`: Mongoose schemas and persisted data shape.
- `routes/`: HTTP route registration.
- `controllers/`: Request/response handling.
- `services/orderService.ts`: Validation, stock reservation, trusted-price calculation, idempotency, and order lookup.
- `middleware/errors.ts`: Consistent validation, application, and server errors.

## Major Client Modules

- `components/`: Reusable navigation, cards, quantity controls, and states.
- `pages/`: Home, catalogue, product details, cart, checkout, and confirmation views.
- `hooks/useCart.tsx`: Shared cart state and local-storage persistence.
- `services/api.ts`: Typed fetch wrappers.
- `types/`: Shared browser-side data contracts.
