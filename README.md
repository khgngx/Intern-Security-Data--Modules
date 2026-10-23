# Data Management Module

Product CRUD + filtering/search/stats + soft delete + transactional orders. Node.js, Express 5, Mongoose 9.
Design reference: `data-management-module.md`.

## Run

```bash
cp .env.example .env   # fill in API_KEY; MONGODB_URI must point to a replica set (Atlas, or local --replSet)
node --env-file=.env src/server.js
npm test               # spins up a throwaway local mongod replica set; needs `mongod` on PATH
```

## API

| Method | Endpoint | Auth |
|---|---|---|
| POST | `/api/products` | Bearer |
| GET | `/api/products?page&limit&category&status&minPrice&maxPrice&q&sort` | public |
| GET | `/api/products/stats` | public |
| GET | `/api/products/:id` | public |
| PATCH | `/api/products/:id` | Bearer |
| DELETE | `/api/products/:id` (soft delete) | Bearer |
| POST | `/api/orders` `{productId, quantity}` | Bearer |

`Bearer` = `Authorization: Bearer <API_KEY>`. `limit` max 100. `sort` ∈ `createdAt|price|name|stock`, prefix `-` for descending.
