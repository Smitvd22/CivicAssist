// Placeholder service that will host the actual eligibility rules engine.
function evaluateProfile(profile, schemes) {
  return schemes.map((scheme) => ({
    scheme,
    eligible: true,
    score: 0,
    notes: 'Eligibility logic not implemented yet'
  }));
}

module.exports = {
  evaluateProfile
};
