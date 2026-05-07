const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const migrate = require('./db/migrate');
const errorHandler = require('./middleware/errorHandler');

const uploadRoutes = require('./routes/upload');
const productRoutes = require('./routes/products');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/upload', uploadRoutes);
app.use('/api/products', productRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

migrate().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to migrate database, exiting...', err);
  process.exit(1);
});
