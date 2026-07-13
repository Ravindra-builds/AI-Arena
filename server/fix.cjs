const fs = require('fs');
const path = require('path');
function walk(d) {
  fs.readdirSync(d).forEach(f => {
    let p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) {
      walk(p);
    } else if (p.endsWith('.ts')) {
      let c = fs.readFileSync(p, 'utf8');
      c = c.replace(/from\s+['"](\.[^'"]+)['"]/g, (m, p1) => {
        if (!p1.endsWith('.js')) {
          return `from '${p1}.js'`;
        }
        return m;
      });
      fs.writeFileSync(p, c);
    }
  });
}
walk('src');
