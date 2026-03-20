const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');
db.all("SELECT * FROM inventory", [], (err, rows) => {
    console.log("INVENTORY:", rows);
});
db.all("SELECT * FROM hospitals_registry", [], (err, rows) => {
    console.log("HOSPITALS COUNT:", rows ? rows.length : 0);
});
db.all(`SELECT i.hospital_name as location, i.units, h.district as searchLocation 
         FROM inventory i
         JOIN hospitals_registry h ON i.hospital_name = h.name`, [], (err, rows) => {
    console.log("JOINED RESULT:", rows);
});
