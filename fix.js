const fs = require('fs');
let code = fs.readFileSync('src/components/pages/auth/Login.tsx', 'utf8');
code = code.split(', ease: "easeOut"').join('');
fs.writeFileSync('src/components/pages/auth/Login.tsx', code);
