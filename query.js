const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./database.db');

db.all("SELECT * FROM users;", (err, rows) => {
    if (err) console.error(err);
    console.log(rows);
    
    // Find all users with null or 'ph no' phone and give them a dummy phone number 
    // Wait, the user said "i have entered the ph no so collect the ph no from the database and show the phone over there".
    // Does the database ALREADY have a phone number somewhere else?
    // Maybe they registered with phone in DB, but the SEARCH QUERY doesn't select phone?
    // Let me check my thought...
});
