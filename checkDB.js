const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const db = new sqlite3.Database('database.db');

db.all("SELECT id, name, email, role FROM users WHERE role='hospital'", (err, rows) => {
    console.log("USERS:", rows);
});

db.all("SELECT id, name, district FROM hospitals_registry", (err, rows) => {
    console.log("HOSPITALS:", rows);
});
