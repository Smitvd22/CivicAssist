// Placeholder service to rank eligible schemes for the user profile.
function rankSchemes(evaluations) {
  return evaluations.map((evaluation, index) => ({
    ...evaluation,
    rank: index + 1
  }));
}

module.exports = {
  rankSchemes
};
