const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const db = new sqlite3.Database('./vibe.db');

app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize Database
db.serialize(() => {
    db.run("CREATE TABLE IF NOT EXISTS waitlist (id INTEGER PRIMARY KEY, email TEXT, date DATETIME DEFAULT CURRENT_TIMESTAMP)");
});

// Route to save email (User side)
app.post('/join', (req, res) => {
    const { email } = req.body;
    db.run("INSERT INTO waitlist (email) VALUES (?)", [email], (err) => {
        if (err) return res.status(500).send("Error saving");
        res.json({ status: "success" });
    });
});

// Route to see leads (Admin side)
app.get('/api/leads', (req, res) => {
    db.all("SELECT * FROM waitlist ORDER BY date DESC", [], (err, rows) => {
        res.json(rows);
    });
});

app.listen(8080, () => console.log("Engine Started at http://localhost:8080"));