/**
 * Ranking service — sorts evaluated schemes by score descending.
 */
function rankSchemes(evaluations) {
  return evaluations
    .sort((a, b) => {
      // Primary: score descending
      if (b.score !== a.score) return b.score - a.score;
      // Secondary: eligible first
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      // Tertiary: alphabetical
      return (a.scheme.name || '').localeCompare(b.scheme.name || '');
    })
    .map((evaluation, index) => ({
      ...evaluation,
      rank: index + 1
    }));
}

module.exports = { rankSchemes };
