const SchemeModel = require('../models/schemeModel');

exports.getSchemes = (_req, res) => {
  res.json(SchemeModel.getAllSchemes());
};

exports.getSchemeById = (req, res) => {
  const { id } = req.params;
  const scheme = SchemeModel.getSchemeById(id);

  if (!scheme) {
    return res.status(404).json({ message: 'Scheme not found' });
  }

  res.json(scheme);
};
