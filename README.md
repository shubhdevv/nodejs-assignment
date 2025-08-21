# School Management APIs (Node.js + Express + MySQL)

Implements two endpoints:
- `POST /addSchool` — add a new school with name, address, latitude, longitude.
- `GET /listSchools?lat=<userLat>&lon=<userLon>` — list all schools sorted by distance from the user.

## Tech
- Node.js + Express
- MySQL (mysql2/promise)
- Validation: express-validator
- Security & DX: helmet, cors, morgan, dotenv

## Getting Started

1. **Clone and install**

```bash
npm install
cp .env.example .env
# update .env with DB credentials
```

2. **Create DB & table**

```bash
# Use your MySQL shell or client to run:
mysql -u root -p < sql/schema.sql
```

3. **Run**

```bash
npm run dev
# Server on http://localhost:3000
```

4. **Test**

- Health check: `GET /health`
- Add a school:
  ```http
  POST /addSchool
  Content-Type: application/json

  {
    "name": "Greenwood High",
    "address": "123 Main St, City",
    "latitude": 12.9716,
    "longitude": 77.5946
  }
  ```

- List schools near a location:
  ```
  GET /listSchools?lat=12.97&lon=77.59
  ```

### Notes on distance sorting
`/listSchools` calculates distance (in km) using the Haversine formula directly in SQL for efficiency:
```
(6371 * ACOS(
  COS(RADIANS(?)) * COS(RADIANS(latitude)) *
  COS(RADIANS(longitude) - RADIANS(?)) +
  SIN(RADIANS(?)) * SIN(RADIANS(latitude))
))
```

## Deployment

- **Render/Railway/Heroku**: Create a new Node service, set env vars from `.env.example`, and attach a managed MySQL instance. Deploy from your Git repo.
- **Docker (optional)**: Create your own Dockerfile based on `node:20-alpine` and run with your DB connection env vars.
- Ensure network access between app and DB, and run `sql/schema.sql` once.

## Postman Collection

See `postman/school-apis.postman_collection.json` or import the raw JSON below.

## License
MIT
