const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const db = new sqlite3.Database('database.db');

bcrypt.hash('Astermedicity@kochi1', 10).then(hashed => {
  db.run(`UPDATE users SET email = 'aster medicity', password = ? WHERE role = 'hospital' AND email = 'aster'`, [hashed], function(err) {
    if (err) {
      console.error(err);
    } else {
      console.log('Fixed DB: Updated aster to aster medicity');
    }
  });
});
