const SchemeModel = require('../models/schemeModel');
const eligibilityService = require('../services/eligibilityService');
const rankingService = require('../services/rankingService');

exports.evaluateProfile = (req, res) => {
  const profile = req.body || {};

  if (!Object.keys(profile).length) {
    return res.status(400).json({ message: 'Profile payload is required' });
  }

  const schemes = SchemeModel.getAllSchemes();
  const eligibilityResults = eligibilityService.evaluateProfile(profile, schemes);
  const ranked = rankingService.rankSchemes(eligibilityResults);

  res.json({ profile, recommendations: ranked });
};
