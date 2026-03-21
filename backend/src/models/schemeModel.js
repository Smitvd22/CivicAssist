const { supabase } = require('../config/supabase');

async function getAllSchemes() {
  const { data, error } = await supabase
    .from('schemes')
    .select('*')
    .order('name');

  if (error) throw new Error(`Failed to fetch schemes: ${error.message}`);
  return data || [];
}

async function getSchemeById(id) {
  const { data, error } = await supabase
    .from('schemes')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw new Error(`Failed to fetch scheme: ${error.message}`);
  }
  return data;
}

async function getSchemesByCategory(category) {
  const { data, error } = await supabase
    .from('schemes')
    .select('*')
    .contains('scheme_category', [category])
    .order('name');

  if (error) throw new Error(`Failed to fetch by category: ${error.message}`);
  return data || [];
}

async function getSimilarSchemes(schemeId) {
  const scheme = await getSchemeById(schemeId);
  if (!scheme) return [];

  const tags = scheme.tags || [];
  const categories = scheme.scheme_category || [];

  const { data, error } = await supabase
    .from('schemes')
    .select('*')
    .neq('id', schemeId)
    .order('name');

  if (error) throw new Error(`Failed to fetch similar: ${error.message}`);

  // Score similarity by shared tags and categories
  const scored = (data || []).map(s => {
    const sharedTags = (s.tags || []).filter(t => tags.includes(t)).length;
    const sharedCats = (s.scheme_category || []).filter(c => categories.includes(c)).length;
    return { ...s, similarity: sharedTags * 2 + sharedCats };
  });

  return scored
    .filter(s => s.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5);
}

module.exports = {
  getAllSchemes,
  getSchemeById,
  getSchemesByCategory,
  getSimilarSchemes
};
