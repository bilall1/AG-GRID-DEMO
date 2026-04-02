const express = require('express');
const cors = require('cors');
require('dotenv').config();
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const router = require('./router');

const app = express();
app.use(cors());
app.use(express.json());

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DataGrid API',
      version: '1.0.0',
      description: 'Backend API for the generic DataGrid application. Upload CSV files, manage datasets, search and filter rows.',
    },
    servers: [{ url: 'http://localhost:5000/api' }],
  },
  apis: ['./router.js'],
});

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api', router);

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
  console.log(`Swagger docs at http://localhost:${process.env.PORT}/docs`);
});
