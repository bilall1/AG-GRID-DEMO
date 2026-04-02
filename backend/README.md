# Backend

Express.js REST API. Handles CSV uploads, stores data in MySQL and serves it with search, filter and pagination support.

## Tech

- Node.js + Express
- MySQL (via mysql2)
- multer for file uploads
- csv-parser for parsing CSV files
- swagger-ui-express for API docs

## Getting started

You need MySQL running. Easiest way is Docker:

```bash
docker compose up -d
```

This starts MySQL on port 3306 and runs `init.sql` automatically to create the tables.

Then start the server:

```bash
npm install
node server.js
```

Backend runs on http://localhost:5000  
Swagger docs at http://localhost:5000/docs

## Env

Copy or create a `.env` file:

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=mysql_data_user
DB_PASSWORD=mysql_data_password
DB_NAME=mysql_data
PORT=5000
```

If running the backend inside Docker too (via docker compose), `DB_HOST` should be `mysql` not `localhost`.

## API overview

| Method | Endpoint | What it does |
|--------|----------|-------------|
| GET | /api/datasets | list all datasets |
| POST | /api/datasets/upload | upload a CSV file |
| GET | /api/datasets/:id/rows | get rows (supports search, filter, pagination) |
| GET | /api/rows/:id | get a single row |
| PUT | /api/rows/:id | update a row |
| DELETE | /api/rows/:id | delete a row |
| DELETE | /api/datasets/:id | delete a whole dataset |

Full docs with request/response examples at `/docs`.

## How data is stored

Each uploaded CSV creates a row in the `datasets` table (stores the name and column headers as JSON). Each row of the CSV becomes a row in `dataset_rows` with the data stored as a JSON object. This is what makes it work with any CSV structure regardless of how many columns it has.

## Filtering

Filtering runs in JavaScript after fetching rows from MySQL. The supported operations are: `contains`, `equals`, `startsWith`, `endsWith`, `isEmpty`, `greaterThan`, `lessThan`. You can send multiple filters at once and they all get applied in sequence (AND logic).

Example request:
```
GET /api/datasets/1/rows?filters=[{"col":"Brand","op":"contains","val":"Tesla"}]&page=1&pageSize=20
```
