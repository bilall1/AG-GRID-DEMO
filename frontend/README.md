# Frontend

React app built with Vite. Uses AG Grid for the data table and MUI for the UI components.

## Tech

- React 19
- Vite
- AG Grid (with Enterprise for server-side pagination)
- Material UI v6
- React Router v7
- Axios

## Getting started

Make sure the backend is running first (port 5000), then:

```bash
npm install
npm run dev
```

App runs on http://localhost:5173

## Env

Create a `.env` file in this folder:

```
VITE_API_URL=http://localhost:5000/api
```

If you skip this it falls back to localhost:5000 anyway.

## Pages

**Home (`/`)** — shows all uploaded datasets as cards. You can create a new one by clicking "New Dataset", giving it a name and attaching a CSV file.

**List (`/datasets/:id`)** — opens a dataset and shows the data in AG Grid. You can search across all columns, filter per column using the column header filter icon, and view/edit/delete individual rows.

**Details (`/rows/:id`)** — shows all fields of a single row.

## How filtering works

Filtering is all done on the backend. AG Grid's column filter popup is used just for the UI — when you apply a filter it sends a request to the backend with the column name, operation and value. AG Grid itself doesn't filter anything client-side.

The filter options are: contains, equals, starts with, ends with, is empty, greater than, less than.

## Notes

- AG Grid Enterprise is used only for the Server-Side Row Model (needed for backend pagination). It runs in trial mode which shows a small watermark.
- The `VITE_` prefix is required for env vars in Vite (unlike Create React App which uses `REACT_APP_`)
