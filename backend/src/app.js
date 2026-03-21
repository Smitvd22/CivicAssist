require('dotenv').config();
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