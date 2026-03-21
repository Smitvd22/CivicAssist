const SchemeModel = require('../models/schemeModel');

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
