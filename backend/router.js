const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const stream = require('stream');
const pool = require('./db');

const upload = multer({ storage: multer.memoryStorage() });

/**
 * @swagger
 * components:
 *   schemas:
 *     Dataset:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           example: 3
 *         name:
 *           type: string
 *           example: Electric Cars 2024
 *         created_at:
 *           type: string
 *           example: 2024-04-01T10:30:00Z
 *     Row:
 *       type: object
 *       description: Shape depends on the CSV columns. Always has an "id" field added by the DB.
 *       example:
 *         id: 42
 *         Brand: Tesla
 *         Model: Model 3
 *         Seats: "5"
 *         TopSpeed_KmH: "261"
 */

/**
 * @swagger
 * /datasets:
 *   get:
 *     summary: Get all datasets
 *     description: Returns all uploaded datasets sorted by newest first.
 *     responses:
 *       200:
 *         description: Array of datasets
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Dataset'
 */
router.get('/datasets', async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, created_at FROM datasets ORDER BY created_at DESC');
  res.json(rows);
});

/**
 * @swagger
 * /datasets/upload:
 *   post:
 *     summary: Upload a CSV file to create a new dataset
 *     description: Parses the CSV, saves column headers to the datasets table, and stores each row as JSON in dataset_rows.
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - file
 *             properties:
 *               name:
 *                 type: string
 *                 example: Electric Cars 2024
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Must be a .csv file
 *     responses:
 *       200:
 *         description: Dataset created - returns id, name and column list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                   example: 3
 *                 name:
 *                   type: string
 *                   example: Electric Cars 2024
 *                 columns:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["Brand", "Model", "Seats", "TopSpeed_KmH"]
 */
router.post('/datasets/upload', upload.single('file'), async (req, res) => {
  const name = req.body.name || req.query.name || req.file.originalname.replace('.csv', '');
  const results = [];

  const bufferStream = new stream.PassThrough();
  bufferStream.end(req.file.buffer);

  bufferStream.pipe(csv()).on('data', (row) => {
    results.push(row);
  }).on('end', async () => {
    const columns = Object.keys(results[0]);
    const [dataset] = await pool.query('INSERT INTO datasets (name, columns) VALUES (?, ?)', [name, JSON.stringify(columns)]);
    const datasetId = dataset.insertId;

    for (const row of results) {
      await pool.query('INSERT INTO dataset_rows (dataset_id, data) VALUES (?, ?)', [datasetId, JSON.stringify(row)]);
    }

    res.json({ id: datasetId, name, columns });
  });
});

/**
 * @swagger
 * /datasets/{id}/rows:
 *   get:
 *     summary: Get rows for a dataset
 *     description: >
 *       Returns a paginated list of rows. You can either do a global search across all columns,
 *       or pass column-level filters. Search and filters are mutually exclusive - if both are sent,
 *       search takes priority.
 *
 *       Supported filter operations: contains, equals, startsWith, endsWith, isEmpty, greaterThan, lessThan
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Dataset ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number, starts from 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           default: 20
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Searches across all column values
 *         example: Tesla
 *       - in: query
 *         name: filters
 *         schema:
 *           type: string
 *         description: 'JSON array of filter objects. Each filter needs col, op and val.'
 *         example: '[{"col":"Brand","op":"contains","val":"Tesla"},{"col":"Seats","op":"greaterThan","val":"4"}]'
 *     responses:
 *       200:
 *         description: Paginated result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 rows:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Row'
 *                 total:
 *                   type: integer
 *                   example: 45
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 pageSize:
 *                   type: integer
 *                   example: 20
 */
router.get('/datasets/:id/rows', async (req, res) => {
  const { search, filters, page = 1, pageSize = 20 } = req.query;
  const datasetId = req.params.id;

  let allRows = await pool.query('SELECT id, data FROM dataset_rows WHERE dataset_id = ?', [datasetId]);
  let rows = allRows[0].map(r => ({ id: r.id, ...(typeof r.data === 'string' ? JSON.parse(r.data) : r.data) }));

  if (search) {
    const s = search.toLowerCase();
    rows = rows.filter(row =>
      Object.values(row).some(v => String(v).toLowerCase().includes(s))
    );
  } else if (filters) {
    const filterList = JSON.parse(filters);
    for (const { col, op, val } of filterList) {
      const actualKey = rows[0] ? Object.keys(rows[0]).find(k => k.trim() === col.trim()) || col : col;
      rows = rows.filter(row => applyFilter(row[actualKey], op, val));
    }
  }

  const total = rows.length;
  const start = (parseInt(page) - 1) * parseInt(pageSize);
  const paginated = rows.slice(start, start + parseInt(pageSize));

  res.json({ rows: paginated, total, page: parseInt(page), pageSize: parseInt(pageSize) });
});

/**
 * @swagger
 * /rows/{id}:
 *   get:
 *     summary: Get a single row by ID
 *     description: Used by the detail page to show all fields of a specific row.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 42
 *     responses:
 *       200:
 *         description: Row data with all fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Row'
 *       404:
 *         description: Row not found
 */
router.get('/rows/:id', async (req, res) => {
  const [rows] = await pool.query('SELECT id, data FROM dataset_rows WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ message: 'Not found' });
  const data = rows[0].data;
  res.json({ id: rows[0].id, ...(typeof data === 'string' ? JSON.parse(data) : data) });
});

/**
 * @swagger
 * /rows/{id}:
 *   put:
 *     summary: Update a row
 *     description: Send the updated fields as a JSON body. The id field is ignored if included.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *           example:
 *             Brand: Tesla
 *             Model: Model S
 *             Seats: "5"
 *     responses:
 *       200:
 *         description: Row updated successfully
 */
router.put('/rows/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  delete updates.id;
  await pool.query('UPDATE dataset_rows SET data = ? WHERE id = ?', [JSON.stringify(updates), id]);
  res.json({ message: 'Updated' });
});

/**
 * @swagger
 * /rows/{id}:
 *   delete:
 *     summary: Delete a single row
 *     description: Removes one row from dataset_rows. The parent dataset is not affected.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 42
 *     responses:
 *       200:
 *         description: Row deleted
 */
router.delete('/rows/:id', async (req, res) => {
  await pool.query('DELETE FROM dataset_rows WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

/**
 * @swagger
 * /datasets/{id}:
 *   delete:
 *     summary: Delete a dataset and all its rows
 *     description: Deletes the dataset record. Because of the ON DELETE CASCADE foreign key on dataset_rows, all associated rows are also removed automatically.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         example: 3
 *     responses:
 *       200:
 *         description: Dataset and all its rows deleted
 */
router.delete('/datasets/:id', async (req, res) => {
  await pool.query('DELETE FROM datasets WHERE id = ?', [req.params.id]);
  res.json({ message: 'Dataset deleted' });
});

// Filter logic (runs in JS on fetched rows)
function applyFilter(cellVal, op, val) {
  const cell = String(cellVal ?? '').trim().toLowerCase();
  const v = String(val ?? '').trim().toLowerCase();
  switch (op) {
    case 'contains':    return cell.includes(v);
    case 'equals':      return cell === v;
    case 'startsWith':  return cell.startsWith(v);
    case 'endsWith':    return cell.endsWith(v);
    case 'isEmpty':     return cell === '' || cellVal == null;
    case 'greaterThan': return parseFloat(String(cellVal).trim()) > parseFloat(String(val).trim());
    case 'lessThan':    return parseFloat(String(cellVal).trim()) < parseFloat(String(val).trim());
    default:            return true;
  }
}

module.exports = router;
