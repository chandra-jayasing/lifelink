const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();
const SECRET = "lifelinksecretkey";

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// Database
const db = new sqlite3.Database("./database.db");

// ================= CREATE TABLES =================

db.serialize(() => {

  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT,
    phone TEXT,
    location TEXT,
    blood_group TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital_name TEXT,
    blood_group TEXT,
    units INTEGER
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital_name TEXT,
    blood_group TEXT,
    units INTEGER,
    user_name TEXT,
    user_phone TEXT,
    booking_date TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_name TEXT,
    blood_group TEXT,
    status TEXT,
    emergency INTEGER,
    units INTEGER,
    location TEXT,
    contact_phone TEXT
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS donor_appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hospital_name TEXT,
    donor_name TEXT,
    donor_phone TEXT,
    blood_group TEXT,
    appointment_type TEXT,
    appointment_date TEXT,
    appointment_time TEXT,
    address TEXT,
    notes TEXT,
    status TEXT DEFAULT 'Pending'
  )`);
  db.run(`ALTER TABLE requests ADD COLUMN units INTEGER`, (err) => { });
  db.run(`ALTER TABLE requests ADD COLUMN location TEXT`, (err) => { });
  db.run(`ALTER TABLE requests ADD COLUMN contact_phone TEXT`, (err) => { });

  db.run(`CREATE TABLE IF NOT EXISTS hospitals_registry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    address TEXT,
    contact_no TEXT,
    image_url TEXT,
    district TEXT,
    summary TEXT,
    rating REAL
  )`);

  // Create admin user
  bcrypt.hash("abc@123", 10).then(hashed => {
    db.run(
      `INSERT OR IGNORE INTO users (email, password, role) VALUES ('xyz@gmail.com', ?, 'admin')`,
      [hashed]
    );
  });

  // Seed Hospitals
  db.get(`SELECT COUNT(*) as count FROM hospitals_registry`, (err, row) => {
    if (row && row.count === 0) {
      const realHospitals = [
        // Trivandrum
        { name: "KIMS Health", address: "Anayara, Trivandrum", contact: "+91 471 295 1000", dist: "Trivandrum", rating: 4.7, summary: "A multi-specialty quaternary care hospital providing world-class health services and 24/7 trauma care." },
        { name: "Medical College Hospital", address: "Ulloor, Trivandrum", contact: "+91 471 252 8300", dist: "Trivandrum", rating: 4.1, summary: "Government premier institution offering advanced care and huge blood bank facilities." },
        { name: "PRS Hospital", address: "Killipalam, Trivandrum", contact: "+91 471 234 4444", dist: "Trivandrum", rating: 4.3, summary: "Renowned hospital known for excellent cardiology, orthopedics and general medicine." },
        { name: "SP Fort Hospital", address: "Fort, Trivandrum", contact: "+91 471 245 0540", dist: "Trivandrum", rating: 4.0, summary: "Pioneer in multi-disciplinary healthcare in the heart of the city." },
        { name: "Regional Cancer Centre", address: "Medical College Campus, Trivandrum", contact: "+91 471 244 2541", dist: "Trivandrum", rating: 4.8, summary: "State-of-the-art oncology center and extensive blood requirement facilities." },

        // Kochi
        { name: "Aster Medcity", address: "Cheranalloor, Kochi", contact: "+91 484 669 9999", dist: "Kochi", rating: 4.8, summary: "Extremely advanced healthcare destination with Centers of Excellence in Cardiac Sciences." },
        { name: "Amrita Hospital", address: "Edappally, Kochi", contact: "+91 484 285 1234", dist: "Kochi", rating: 4.9, summary: "Massive 1,300-bed hospital and research institution known globally for transplants." },
        { name: "Lakeshore Hospital", address: "Nettoor, Kochi", contact: "+91 484 270 1032", dist: "Kochi", rating: 4.6, summary: "Prominent multi-specialty hospital with leading emergency response teams." },
        { name: "Medical Trust Hospital", address: "Pallimukku, Kochi", contact: "+91 484 235 8001", dist: "Kochi", rating: 4.4, summary: "One of the oldest and most trusted medical institutions in central Kerala." },
        { name: "Renai Medicity", address: "Palarivattom, Kochi", contact: "+91 484 288 0000", dist: "Kochi", rating: 4.5, summary: "Modern boutique hospital offering comprehensive and holistic patient care." },

        // Kollam
        { name: "NS Memorial Institute", address: "Palathara, Kollam", contact: "+91 474 272 3199", dist: "Kollam", rating: 4.3, summary: "A prominent cooperative hospital known for neurology and critical care." },
        { name: "Travancore Medicity", address: "Mylapore, Kollam", contact: "+91 474 272 2222", dist: "Kollam", rating: 4.5, summary: "Sprawling healthcare facility equipped with state-of-the-art medical technology." },
        { name: "Bishop Benziger Hospital", address: "Beach Road, Kollam", contact: "+91 474 276 5555", dist: "Kollam", rating: 4.2, summary: "Historic hospital providing dedicated charitable and premium health services." },
        { name: "Upasana Hospital", address: "Chinnakada, Kollam", contact: "+91 474 276 2887", dist: "Kollam", rating: 4.0, summary: "Trusted multi-specialty center near the city heart." },
        { name: "KIMS Kollam", address: "Kottiyam, Kollam", contact: "+91 474 294 1000", dist: "Kollam", rating: 4.4, summary: "Branch of KIMS providing excellent local specialty and emergency services." },

        // Alappuzha
        { name: "Govt. Medical College Hospital", address: "Vandanam, Alappuzha", contact: "+91 477 228 2015", dist: "Alappuzha", rating: 4.1, summary: "Massive government healthcare institution providing affordable, high-quality treatments." },
        { name: "KVM Hospital", address: "Cherthala, Alappuzha", contact: "+91 478 283 2400", dist: "Alappuzha", rating: 4.2, summary: "Leading healthcare provider in the northern district region." },
        { name: "Sahrudaya Hospital", address: "Thathampally, Alappuzha", contact: "+91 477 223 7411", dist: "Alappuzha", rating: 3.9, summary: "Dedicated to holistic patient care and emergency operations." },
        { name: "Providence Hospital", address: "Kalarcode, Alappuzha", contact: "+91 477 226 8451", dist: "Alappuzha", rating: 4.0, summary: "Modern facilities with excellent outpatient and inpatient departments." },
        { name: "Matha Hospital", address: "Thumpoly, Alappuzha", contact: "+91 477 224 4333", dist: "Alappuzha", rating: 4.1, summary: "Trusted local hospital with dedicated trauma and maternity care." }
      ];

      const images = [
        "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?w=400",
        "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=400",
        "https://images.unsplash.com/photo-1538108149393-cebb47acdd92?w=400",
        "https://images.unsplash.com/photo-1504439468489-c8920d786a2b?w=400",
        "https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400"
      ];

      const stmt = db.prepare(`INSERT INTO hospitals_registry (name, address, contact_no, image_url, district, summary, rating) VALUES (?, ?, ?, ?, ?, ?, ?)`);
      realHospitals.forEach((h, index) => {
        stmt.run([h.name, h.address, h.contact, images[index % images.length], h.dist, h.summary, h.rating]);

        // Auto-Generate Hospital Credentials
        const username = h.name.split(' ')[0].toLowerCase().trim(); // 'aster'
        const plainPass = `${username}@${h.dist.toLowerCase()}`;    // 'aster@kochi'

        bcrypt.hash(plainPass, 10).then(hashed => {
          db.run(`INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
            [h.name, username, hashed, 'hospital']);
        });
      });
      stmt.finalize();
      console.log("Seeded 20 REAL hospitals!");
    }
  });

});

// ================= ROUTES =================

// Home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


// ================= REGISTER =================

app.post("/register", async (req, res) => {
  const { name, email, password, role, phone, location, blood_group } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  // Validate standard users/donors
  if (role !== 'hospital') {
    const emailRegex = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&]).{6,}$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: "Invalid Email Address" });
    }

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: "Password must contain letters, numbers and special characters"
      });
    }
  }

  // Check if email already exists
  db.get(`SELECT * FROM users WHERE email = ?`, [normalizedEmail], async (err, existingUser) => {
    if (err) return res.status(500).json({ message: "Database Error" });

    if (existingUser) {
      if (existingUser.role === 'hospital' || role === 'hospital') {
        return res.status(400).json({ message: "This email/username is already registered." });
      }

      let newRole = existingUser.role;
      if (existingUser.role === 'user' && role === 'donor') newRole = 'both';
      else if (existingUser.role === 'donor' && role === 'user') newRole = 'both';
      else if (role === 'both') newRole = 'both';

      if (newRole !== existingUser.role) {
        db.run(`UPDATE users SET role = ?, phone = COALESCE(?, phone), location = COALESCE(?, location), blood_group = COALESCE(?, blood_group) WHERE id = ?`,
          [newRole, phone || null, location || null, blood_group || null, existingUser.id], (err) => {
            if (err) return res.status(500).json({ message: "Database Error" });
            return res.json({ message: "Account upgraded successfully! You are now registered as both User and Donor." });
          });
        return;
      } else {
        return res.status(400).json({ message: "You are already registered with this role!" });
      }
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      db.run(`INSERT INTO users (name, email, password, role, phone, location, blood_group) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, normalizedEmail, hashedPassword, role, phone || null, location || null, blood_group || null], function (err) {
          if (err) return res.status(400).json({ message: "Registration failed." });
          res.json({ message: "Registration Successful! You can now login." });
        });
    } catch (e) {
      res.status(500).json({ message: "Internal server error" });
    }
  });
});

// ================= LOGIN =================

app.post("/login", (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  db.get(`SELECT * FROM users WHERE email=?`, [normalizedEmail], async (err, user) => {
    if (err) {
      return res.status(500).json({ message: "Server error" });
    }

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      SECRET
    );

    res.json({
      token: token,
      role: user.role,
      name: user.name
    });
  });

});


// ================= DONORS =================

app.get("/donors", (req, res) => {

  db.all(
    `SELECT name,blood_group,phone,location FROM users WHERE role='donor'`,
    [],
    (err, rows) => {

      if (err) return res.status(400).json(err);

      res.json(rows);
    }
  );

});


// ================= SEND REQUEST =================

app.post("/send-request", (req, res) => {

  const { patient_name, blood_group } = req.body;

  db.run(
    `INSERT INTO requests (patient_name,blood_group,status,emergency)
     VALUES (?,?, 'Pending',0)`,
    [patient_name, blood_group],
    function (err) {

      if (err) {
        return res.status(400).json({ message: "Request failed" });
      }

      res.json({ message: "Request sent successfully" });
    }
  );

});


// ================= INVENTORY =================

app.get("/inventory", (req, res) => {
  db.all(`SELECT * FROM inventory`, [], (err, rows) => {
    res.json(rows);
  });
});

app.post("/add-stock", (req, res) => {

  const { blood_group, units, expiry_date, location } = req.body;

  db.run(
    `INSERT INTO inventory (blood_group,units,expiry_date,location)
     VALUES (?,?,?,?)`,
    [blood_group, units, expiry_date, location],
    function (err) {

      if (err) return res.status(400).json({ error: err.message });

      res.json({ message: "Stock Added" });
    }
  );

});


// ================= REQUEST =================

app.post("/request", (req, res) => {

  const { patient_name, blood_group, emergency, units, location, contact_phone } = req.body;

  db.run(
    `INSERT INTO requests (patient_name,blood_group,status,emergency,units,location,contact_phone)
     VALUES (?,?, 'Pending',?,?,?,?)`,
    [patient_name, blood_group, emergency ? 1 : 0, units || 1, location || 'Unknown', contact_phone || ''],
    function (err) {

      if (err) return res.status(400).json({ error: err.message });

      res.json({ message: "Request Submitted" });
    }
  );

});

// Pending Requests for Admin
app.get("/api/requests", (req, res) => {
  db.all(`SELECT * FROM requests WHERE status = 'Pending' ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json([]);
    res.json(rows);
  });
});


// ================= SEARCH BLOOD =================

app.get("/search-blood", (req, res) => {

  const { group, location } = req.query;

  // Search 'donor' & 'both' accounts
  db.all(
    `SELECT name, blood_group, phone, location 
     FROM users 
     WHERE (role='donor' OR role='both') AND blood_group=?`,
    [group],
    (err, donors) => {

      if (err) return res.status(500).json({ donors: [], hospitals: [] });

      const filteredDonors = donors.filter(d =>
        (d.location || "").toLowerCase().includes((location || "").toLowerCase())
      );

      // Join inventory to hospitals to filter by location using district
      db.all(
        `SELECT i.hospital_name as location, i.units, h.district as searchLocation 
         FROM inventory i
         JOIN hospitals_registry h ON i.hospital_name = h.name
         WHERE i.blood_group=? AND i.units > 0`,
        [group],
        (err, hospitals) => {

          if (err) return res.status(500).json({ donors: [], hospitals: [] });

          let filteredHospitals = hospitals;

          if (location) {
            filteredHospitals = filteredHospitals.filter(h =>
              (h.searchLocation || "").toLowerCase().includes(location.toLowerCase())
            );
          }

          res.json({
            donors: filteredDonors,
            hospitals: filteredHospitals.map(h => ({
              location: h.location, // Frontend expects 'location' to mean Hospital Name
              blood_group: group,
              units: h.units
            }))
          });

        }
      );
    }
  );

});


// ================= HOSPITALS REGISTRY (PHASE 1) =================

app.get("/api/hospitals", (req, res) => {
  db.all(`SELECT * FROM hospitals_registry`, [], (err, rows) => {
    if (err) return res.status(500).json([]);
    res.json(rows);
  });
});

app.get("/api/debug-users", (req, res) => {
  db.all("SELECT id, name, email FROM users WHERE role='hospital'", [], (err, rows) => {
    res.json(rows || []);
  });
});

app.post("/admin/add-hospital", (req, res) => {
  const { name, address, contact_no, image_url, district, summary, rating, login_username, login_password } = req.body;
  if (!name || !district) return res.status(400).json({ error: "Name and District required" });

  db.run(
    `INSERT INTO hospitals_registry (name, address, contact_no, image_url, district, summary, rating) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, address, contact_no, image_url, district, summary, rating],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      // Custom credentials or auto-generate backwards compatible defaults
      const username = (login_username && login_username.trim() !== "")
        ? login_username.toLowerCase().trim()
        : name.split(' ')[0].toLowerCase().trim();

      const plainPass = (login_password && login_password.trim() !== "")
        ? login_password.trim()
        : "abc@123";

      bcrypt.hash(plainPass, 10).then(hashed => {
        db.run(`INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
          [name, username, hashed, 'hospital'], function (err) {
            res.json({ message: "Hospital added! (Auto Login - User: " + username + " | Pass: " + plainPass + ")" });
          });
      });
    }
  );
});

app.delete("/admin/delete-hospital/:id", (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM hospitals_registry WHERE id = ?`, [id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Hospital deleted successfully!" });
  });
});

// ================= BOOKING & HOSPITAL INVENTORY =================

// Add Inventory (Hospital only)
app.post("/hospital/inventory", (req, res) => {
  const { hospital_name, blood_group, units } = req.body;
  // Check if inventory already exists for this hospital and blood group
  db.get(`SELECT * FROM inventory WHERE hospital_name = ? AND blood_group = ?`, [hospital_name, blood_group], (err, row) => {
    if (err) return res.status(500).json({error: err.message});
    
    if (row) {
      // If exists, update units
      db.run(`UPDATE inventory SET units = units + ? WHERE id = ?`, [units, row.id], function(err) {
        if (err) return res.status(500).json({error: err.message});
        res.json({message: "Inventory updated"});
      });
    } else {
      // If not, insert new row
      db.run(`INSERT INTO inventory (hospital_name, blood_group, units) VALUES (?,?,?)`, 
        [hospital_name, blood_group, units], function(err) {
          if (err) return res.status(500).json({error: err.message});
          res.json({message: "Inventory added"});
      });
    }
  });
});

// Get Inventory for a specific hospital (filters expired)
app.get("/hospital/inventory/:name", (req, res) => {
  db.all(`SELECT * FROM inventory WHERE hospital_name = ? AND units > 0`, [req.params.name], (err, rows) => {
    res.json(rows || []);
  });
});

// User Books blood
app.post("/user/book", (req, res) => {
  const { hospital_name, blood_group, units, user_name, user_phone } = req.body;
  const today = new Date().toISOString().split('T')[0];

  // Find valid inventory
  db.get(`SELECT * FROM inventory WHERE hospital_name = ? AND blood_group = ? AND units >= ? LIMIT 1`,
    [hospital_name, blood_group, units], (err, inv) => {

      if (err || !inv) return res.status(400).json({ error: "Not enough matching blood units available." });

      // Deduct inventory
      db.run(`UPDATE inventory SET units = units - ? WHERE id = ?`, [units, inv.id], (err) => {
        if (err) return res.status(500).json({ error: err.message });

        // Record booking
        db.run(`INSERT INTO bookings (hospital_name, blood_group, units, user_name, user_phone, booking_date) VALUES (?,?,?,?,?,?)`,
          [hospital_name, blood_group, units, user_name, user_phone, today], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Booking successful!" });
          });
      });
    });
});

// Hospital fetches its bookings
app.get("/hospital/bookings/:name", (req, res) => {
  db.all(`SELECT * FROM bookings WHERE hospital_name = ? ORDER BY id DESC`, [req.params.name], (err, rows) => {
    res.json(rows || []);
  });
});

// Admin fetches all bookings
app.get("/api/all-bookings", (req, res) => {
  db.all(`SELECT * FROM bookings ORDER BY id DESC`, [], (err, rows) => {
    res.json(rows || []);
  });
});

// ================= DONOR APPOINTMENTS (In Person / Home Collect) =================

app.post("/donor/appointment", (req, res) => {
  const { hospital_name, donor_name, donor_phone, blood_group, appointment_type, appointment_date, appointment_time, address, notes } = req.body;
  db.run(`INSERT INTO donor_appointments (hospital_name, donor_name, donor_phone, blood_group, appointment_type, appointment_date, appointment_time, address, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [hospital_name, donor_name, donor_phone, blood_group, appointment_type, appointment_date, appointment_time, address || null, notes || null], function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Appointment booked successfully" });
    });
});

app.get("/hospital/donor-appointments/:name", (req, res) => {
  db.all(`SELECT * FROM donor_appointments WHERE hospital_name = ? ORDER BY id DESC`, [req.params.name], (err, rows) => {
    res.json(rows || []);
  });
});

app.post("/hospital/accept-appointment/:id", (req, res) => {
  db.run(`UPDATE donor_appointments SET status = 'Accepted' WHERE id = ?`, [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Appointment accepted" });
  });
});

app.get("/donor/notifications/:phone", (req, res) => {
  db.all(`SELECT * FROM donor_appointments WHERE donor_phone = ? AND status = 'Accepted' ORDER BY id DESC`, [req.params.phone], (err, rows) => {
    res.json(rows || []);
  });
});


// ================= USER PROFILE =================

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

app.get('/user/profile', authenticateToken, (req, res) => {
  db.get(`SELECT name, email, role, phone, location, blood_group FROM users WHERE id = ?`, [req.user.id], (err, row) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (!row) return res.status(404).json({ error: "User not found" });
    res.json(row);
  });
});

app.put('/user/profile', authenticateToken, (req, res) => {
  const { name, phone, location, blood_group } = req.body;
  db.run(
    `UPDATE users SET name = COALESCE(?, name), phone = ?, location = ?, blood_group = ? WHERE id = ?`,
    [name, phone || null, location || null, blood_group || null, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json({ message: "Profile updated successfully" });
    }
  );
});

// ================= START SERVER =================

bcrypt.hash('abc@123', 10).then(hashed => {
  db.all(`SELECT * FROM hospitals_registry`, [], (err, hospitals) => {
    if (hospitals) {
      hospitals.forEach(h => {
        const autoEmail = h.name.split(' ')[0].toLowerCase().trim();
        db.run(`INSERT OR IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
          [h.name, autoEmail, hashed, 'hospital']);
      });
      console.log(`Seeded or verified logins for ${hospitals.length} pre-existing hospitals.`);
    }
  });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});