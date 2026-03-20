const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const db = new sqlite3.Database('database.db');
db.all("SELECT id, name, email, role FROM users WHERE role='hospital'", (err, rows) => {
    fs.writeFileSync('users.txt', JSON.stringify(rows || err, null, 2));
});
