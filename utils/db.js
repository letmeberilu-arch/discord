const fs = require('fs');
const path = require('path');

function load(filename) {
  const file = path.join(__dirname, '..', 'data', filename);
  if (!fs.existsSync(file)) fs.writeFileSync(file, '{}');
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function save(filename, data) {
  const file = path.join(__dirname, '..', 'data', filename);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

module.exports = { load, save };
