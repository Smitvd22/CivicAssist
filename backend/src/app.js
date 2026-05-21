// Load .env in development if dotenv is available; in some hosts
// platform-provided env vars are used and dotenv may not be installed.
try {
  // eslint-disable-next-line global-require
  const dotenv = require('dotenv');
  if (dotenv && typeof dotenv.config === 'function') {
    dotenv.config();
  }
} catch (err) {
  if (err && err.code === 'MODULE_NOT_FOUND') {
    // dotenv not installed in target environment — continue without it
    console.warn('dotenv module not found; continuing without loading .env');
  } else {
    throw err;
  }
}
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const evaluationRoutes = require('./routes/evaluationRoutes');
const schemeRoutes = require('./routes/schemeRoutes');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const { verifyUser } = require('./middleware/authMiddleware');
const { port } = require('./config/server');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'civic-assist-backend' });
});

app.use('/auth', authRoutes);
app.use('/profile', verifyUser, profileRoutes);
app.use('/', evaluationRoutes);
app.use('/', schemeRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`CivicAssist backend listening on port ${port}`);
});