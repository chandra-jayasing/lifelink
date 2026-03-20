const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');

db.run("UPDATE users SET phone = '9998887776' WHERE name = 'Badree'", (err) => {
    if (err) console.error(err);
    console.log("Updated Badree's phone number!");
});
