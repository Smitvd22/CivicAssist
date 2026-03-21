const SchemeModel = require('../models/schemeModel');
const notificationService = require('../services/notificationService');
const aiVideoService = require('../services/aiVideoService');

exports.getSchemes = async (_req, res) => {
  try {
    const schemes = await SchemeModel.getAllSchemes();
    res.json(schemes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch schemes', error: error.message });
  }
};

exports.getSchemeById = async (req, res) => {
  try {
    const { id } = req.params;
    const scheme = await SchemeModel.getSchemeById(id);

    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found' });
    }

    res.json(scheme);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch scheme', error: error.message });
  }
};

exports.getSchemesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const schemes = await SchemeModel.getSchemesByCategory(decodeURIComponent(category));
    res.json(schemes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch by category', error: error.message });
  }
};

exports.getSimilarSchemes = async (req, res) => {
  try {
    const { id } = req.params;
    const similar = await SchemeModel.getSimilarSchemes(id);
    res.json(similar);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch similar schemes', error: error.message });
  }
};

exports.notifyUsers = async (_req, res) => {
  try {
    const result = await notificationService.notifyUsers();
    if (result.success) {
      res.json({ message: 'Notifications sent', details: result });
    } else {
      res.status(500).json({ message: 'Failed to send notifications', error: result.error });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.notifyNewScheme = async (req, res) => {
  try {
    const { schemeId } = req.body;
    if (!schemeId) {
      return res.status(400).json({ message: 'schemeId is required in the request body' });
    }
    const result = await notificationService.notifyNewScheme(schemeId);
    if (result.success) {
      res.json({ message: `New scheme notifications sent for "${result.schemeName}"`, details: result });
    } else {
      res.status(500).json({ message: 'Failed to send new scheme notifications', error: result.error });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.notifyRecommendations = async (_req, res) => {
  try {
    const result = await notificationService.notifyRecommendations();
    if (result.success) {
      res.json({ message: 'Recommendation notifications sent', details: result });
    } else {
      res.status(500).json({ message: 'Failed to send recommendations', error: result.error });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.generateSchemeVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const scheme = await SchemeModel.getSchemeById(id);

    if (!scheme) {
      return res.status(404).json({ message: 'Scheme not found' });
    }

    const result = await aiVideoService.generateVideoForScheme(scheme);
    res.json(result);
  } catch (error) {
    console.error('AI video generation error:', error.message);
    res.status(500).json({ message: 'Failed to generate AI video', error: error.message });
  }
};
