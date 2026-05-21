// Load .env when available, but don't crash if `dotenv` isn't installed
try {
  // eslint-disable-next-line global-require
  const dotenv = require('dotenv');
  if (dotenv && typeof dotenv.config === 'function') {
    dotenv.config();
  }
} catch (err) {
  if (!(err && err.code === 'MODULE_NOT_FOUND')) {
    throw err;
  }
  // dotenv not installed; assume environment provides required vars
}

module.exports = {
  port: process.env.PORT || 4000
};
