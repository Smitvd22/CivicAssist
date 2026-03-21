const fs = require('fs');
const path = require('path');

function loadJson(relativePath) {
  const filePath = path.join(__dirname, '..', relativePath);
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(fileContent);
}

module.exports = {
  loadJson
};
