'use strict';
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const mongoose = require('mongoose');
const morgan = require('morgan');
const apiRoutes = require('./routes/api');

const app = express();

// --------------------
// Seguridad básica
// --------------------
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"]
      }
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// Desactiva x-powered-by
app.disable('x-powered-by');

// --------------------
// Middleware
// --------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// --------------------
// Conexión a MongoDB
// --------------------
(async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('[Aviso] MONGO_URI no definido. Define la variable en .env');
  } else {
    try {
      await mongoose.connect(uri);
      console.log('MongoDB conectado');
    } catch (e) {
      console.error('Error conectando a MongoDB:', e.message);
    }
  }
})();

// --------------------
// Rutas
// --------------------
app.use('/api', apiRoutes);

// Home mínima
app.get('/', (req, res) => {
  res.send('FCC Stock Price Checker — API viva. Usa /api/stock-prices');
});

// --------------------
// 404
// --------------------
app.use((req, res, next) => {
  res.status(404).type('text').send('Not Found');
});

// --------------------
// Export para tests
// --------------------
module.exports = app;

// --------------------
// Arranque del servidor
// --------------------
if (process.env.NODE_ENV !== 'test') {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Servidor en http://localhost:${port}`));
}
