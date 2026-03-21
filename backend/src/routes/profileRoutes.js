const express = require('express');
const { supabase } = require('../config/supabase');

const router = express.Router();

router.get('/', async (req, res) => {
  const userId = req.user?.id;

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();

    if (error && error.code !== 'PGRST116') {
      return res.status(400).json({ error: error.message });
    }

    res.json({ profile: data || null });
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch profile', details: err.message });
  }
});

router.put('/', async (req, res) => {
  const userId = req.user?.id;
  const profile = req.body || {};

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const payload = { id: userId, ...profile };
    const { data, error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' }).select('*').single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ success: true, profile: data });
  } catch (err) {
    res.status(500).json({ error: 'Unable to save profile', details: err.message });
  }
});

router.post('/opted-schemes', async (req, res) => {
  const userId = req.user?.id;
  const { schemeId } = req.body || {};

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!schemeId) {
    return res.status(400).json({ error: 'schemeId is required' });
  }

  try {
    const { data: existingProfile, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
      return res.status(400).json({ error: fetchError.message });
    }

    const currentSchemes = Array.isArray(existingProfile?.opted_schemes)
      ? existingProfile.opted_schemes
      : [];

    if (currentSchemes.includes(schemeId)) {
      return res.json({ success: true, profile: existingProfile });
    }

    const updatedProfile = {
      ...(existingProfile || {}),
      id: userId,
      opted_schemes: [...currentSchemes, schemeId]
    };

    const { data, error } = await supabase
      .from('profiles')
      .upsert(updatedProfile, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ success: true, profile: data });
  } catch (err) {
    res.status(500).json({ error: 'Unable to update opted schemes', details: err.message });
  }
});

module.exports = router;