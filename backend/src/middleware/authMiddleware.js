const { supabase } = require('../config/supabase');

const verifyUser = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = { id: data.user.id, email: data.user.email };
    next();
  } catch (err) {
    res.status(500).json({ error: 'Unable to verify token', details: err.message });
  }
};

module.exports = {
  verifyUser
};