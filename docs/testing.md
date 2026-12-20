# Testing Report

Run the complete suite:

```bash
npm run test
```

Build and type-check:

```bash
npm run build
```

## Backend Coverage

The backend API suite covers:

- Successful health response
- Product listing and search/category filtering
- Invalid product ID rejection
- Empty cart rejection
- Malformed customer information rejection

## Frontend Coverage

The frontend suite covers cart quantity updates, totals, and item removal.

## Manual Verification Checklist

- Start MongoDB and seed starter products.
- Confirm the home and catalogue load.
- Search and filter products.
- Add items, update quantities, and remove items.
- Confirm an empty checkout is blocked.
- Submit valid checkout information and verify order confirmation.
