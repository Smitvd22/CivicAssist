/**
 * Scheme model — fetches scheme data from Supabase instead of local JSON.
 */
const { supabase } = require('../config/supabase');
const { loadJson } = require('../utils/dataLoader');

/**
 * Fetches all schemes from Supabase. Falls back to local JSON if Supabase is unavailable.
 */
async function getAllSchemes() {
  if (supabase) {
    const { data, error } = await supabase.from('schemes').select('*');
    if (!error && data) return data;
    console.warn('Supabase schemes fetch failed, falling back to local JSON:', error?.message);
  }
  // Fallback to local JSON file
  return loadJson('data/schemes.json');
}

/**
 * Fetches a single scheme by ID from Supabase. Falls back to local JSON.
 */
async function getSchemeById(id) {
  if (supabase) {
    const { data, error } = await supabase.from('schemes').select('*').eq('id', id).single();
    if (!error && data) return data;
    console.warn('Supabase scheme fetch failed, falling back to local JSON:', error?.message);
  }
  const all = loadJson('data/schemes.json');
  return all.find((scheme) => scheme.id === id);
}

/**
 * Fetches schemes by category from Supabase.
 */
async function getSchemesByCategory(category) {
  if (supabase) {
    const { data, error } = await supabase
      .from('schemes')
      .select('*')
      .contains('scheme_category', [category])
      .order('name');
    if (!error && data) return data;
    console.warn('Supabase category fetch failed, falling back to local JSON:', error?.message);
  }
  const all = loadJson('data/schemes.json');
  return all.filter((s) => (s.scheme_category || []).includes(category));
}

/**
 * Fetches similar schemes based on shared tags and categories.
 */
async function getSimilarSchemes(schemeId) {
  const scheme = await getSchemeById(schemeId);
  if (!scheme) return [];

  const tags = scheme.tags || [];
  const categories = scheme.scheme_category || [];

  const allSchemes = await getAllSchemes();

  // Score similarity by shared tags and categories
  const scored = allSchemes
    .filter(s => s.id !== schemeId)
    .map(s => {
      const sharedTags = (s.tags || []).filter(t => tags.includes(t)).length;
      const sharedCats = (s.scheme_category || []).filter(c => categories.includes(c)).length;
      return { ...s, similarity: sharedTags * 2 + sharedCats };
    });

  return scored
    .filter(s => s.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5);
}

/**
 * Fetches schemes added after a given timestamp.
 */
async function getNewSchemes(since) {
  if (!supabase) {
    console.warn('Supabase not configured, cannot fetch new schemes.');
    return [];
  }
  const { data, error } = await supabase
    .from('schemes')
    .select('*')
    .gt('created_at', since);

  if (error) {
    console.error('Error fetching new schemes:', error.message);
    return [];
  }
  return data || [];
}

module.exports = {
  getAllSchemes,
  getSchemeById,
  getSchemesByCategory,
  getSimilarSchemes,
  getNewSchemes
};
