/**
 * User-similarity engine using cosine similarity on profile vectors.
 * Used for collaborative-filtering style scheme recommendations.
 */

// Categorical field values for one-hot encoding
const GENDER_VALUES = ['male', 'female', 'other'];
const CATEGORY_VALUES = ['general', 'obc', 'sc', 'st', 'ews'];
const OCCUPATION_VALUES = ['unemployed', 'student', 'farmer', 'self-employed', 'salaried', 'entrepreneur'];
const EDUCATION_VALUES = ['none', 'primary', 'middle', 'highschool', 'undergraduate', 'graduate', 'postgraduate'];

// Normalization ranges for numeric fields
const NUMERIC_RANGES = {
  age: { min: 0, max: 100 },
  income: { min: 0, max: 5000000 },
  family_size: { min: 1, max: 15 }
};

/**
 * Normalizes a numeric value to 0-1 range.
 */
function normalize(value, field) {
  const range = NUMERIC_RANGES[field];
  if (!range || value === undefined || value === null) return 0;
  return Math.max(0, Math.min(1, (Number(value) - range.min) / (range.max - range.min)));
}

/**
 * One-hot encodes a categorical value against known categories.
 */
function oneHotEncode(value, categories) {
  return categories.map(cat => (String(value).toLowerCase() === cat ? 1 : 0));
}

/**
 * Converts a user profile into a numeric vector for similarity computation.
 */
function profileToVector(profile) {
  const vector = [];

  // Numeric fields (normalized)
  vector.push(normalize(profile.age, 'age'));
  vector.push(normalize(profile.income, 'income'));
  vector.push(normalize(profile.family_size, 'family_size'));

  // Boolean fields
  vector.push(profile.disability ? 1 : 0);

  // Categorical fields (one-hot encoded)
  vector.push(...oneHotEncode(profile.gender, GENDER_VALUES));
  vector.push(...oneHotEncode(profile.category, CATEGORY_VALUES));
  vector.push(...oneHotEncode(profile.occupation, OCCUPATION_VALUES));
  vector.push(...oneHotEncode(profile.education, EDUCATION_VALUES));

  return vector;
}

/**
 * Computes cosine similarity between two vectors.
 */
function cosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

/**
 * Finds the top K most similar users to the target user.
 * @param {Object} targetUser - The user profile to find similarities for.
 * @param {Object[]} allUsers - All user profiles from the database.
 * @param {number} topK - Number of similar users to return (default 5).
 * @returns {Object[]} Array of { user, similarity } objects, sorted by similarity desc.
 */
function findSimilarUsers(targetUser, allUsers, topK = 5) {
  const targetVector = profileToVector(targetUser);

  const similarities = allUsers
    .filter(u => u.id !== targetUser.id) // exclude self
    .map(user => ({
      user,
      similarity: cosineSimilarity(targetVector, profileToVector(user))
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return similarities;
}

/**
 * Gets scheme recommendations based on what similar users have opted for.
 * @param {Object} targetUser - The user to generate recommendations for.
 * @param {Object[]} allUsers - All user profiles.
 * @returns {Object[]} Array of { schemeId, recommendedBy, avgSimilarity }.
 */
function getRecommendedSchemes(targetUser, allUsers) {
  const similarUsers = findSimilarUsers(targetUser, allUsers);
  const targetSchemes = new Set(targetUser.opted_schemes || []);

  // Aggregate scheme IDs from similar users that the target hasn't opted for
  const schemeScores = {};

  for (const { user, similarity } of similarUsers) {
    const theirSchemes = user.opted_schemes || [];
    for (const schemeId of theirSchemes) {
      if (!targetSchemes.has(schemeId)) {
        if (!schemeScores[schemeId]) {
          schemeScores[schemeId] = { count: 0, totalSimilarity: 0 };
        }
        schemeScores[schemeId].count++;
        schemeScores[schemeId].totalSimilarity += similarity;
      }
    }
  }

  return Object.entries(schemeScores)
    .map(([schemeId, data]) => ({
      schemeId,
      recommendedBy: data.count,
      avgSimilarity: Math.round((data.totalSimilarity / data.count) * 100) / 100
    }))
    .sort((a, b) => b.avgSimilarity - a.avgSimilarity);
}

module.exports = {
  findSimilarUsers,
  getRecommendedSchemes,
  profileToVector,
  cosineSimilarity
};
