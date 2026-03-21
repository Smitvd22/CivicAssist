const express = require('express');
const { supabase } = require('../config/supabase');

const router = express.Router();

router.post('/signup', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Auto-create a profile row for the new user
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        email: email,
        password: password,
      }, { onConflict: 'id' });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Unable to sign up user', details: err.message });
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Fetch the user's profile alongside the session
    let profile = null;
    if (data.user) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();
      profile = profileData;
    }

    res.json({ ...data, profile });
  } catch (err) {
    res.status(500).json({ error: 'Unable to log in user', details: err.message });
  }
});

router.post('/confirm', async (req, res) => {
  const { email, token, type } = req.body || {};

  if (!email || !token || !type) {
    return res.status(400).json({ error: 'email, token, and type are required' });
  }

  try {
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Unable to confirm signup', details: err.message });
  }
});

module.exports = router;