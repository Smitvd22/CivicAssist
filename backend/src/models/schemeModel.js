const { loadJson } = require('../utils/dataLoader');

let cachedSchemes = null;

function getAllSchemes() {
  if (!cachedSchemes) {
    cachedSchemes = loadJson('data/schemes.json');
  }
  return cachedSchemes;
}

function getSchemeById(id) {
  return getAllSchemes().find((scheme) => scheme.id === id);
}

module.exports = {
  getAllSchemes,
  getSchemeById
};
