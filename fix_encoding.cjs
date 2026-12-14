const fs = require('fs');
let c = fs.readFileSync('src/pages/Landing.jsx', 'utf8');
c = c.replace(/Ï€/g, 'π');
c = c.replace(/â€‘/g, '‑');
c = c.replace(/â€”/g, '—');
c = c.replace(/Â©/g, '©');
fs.writeFileSync('src/pages/Landing.jsx', c, 'utf8');
console.log('Fixed encodings in Landing.jsx');
