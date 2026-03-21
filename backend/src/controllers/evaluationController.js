const SchemeModel = require('../models/schemeModel');
const eligibilityService = require('../services/eligibilityService');
const rankingService = require('../services/rankingService');

exports.evaluateProfile = async (req, res) => {
  try {
    const profile = req.body || {};

    if (!Object.keys(profile).length) {
      return res.status(400).json({ message: 'Profile payload is required' });
    }

    const schemes = await SchemeModel.getAllSchemes();
    const eligibilityResults = eligibilityService.evaluateProfile(profile, schemes);
    const ranked = rankingService.rankSchemes(eligibilityResults);

    res.json({ profile, recommendations: ranked });
  } catch (error) {
    console.error('Evaluation error:', error);
    res.status(500).json({ message: 'Evaluation failed', error: error.message });
  }
};
