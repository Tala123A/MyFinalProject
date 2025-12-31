const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");

const mealsRouter = require("./routes/meals");
const activitiesRoutes = require("./routes/activities");

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({ origin: "*" }));
app.use(express.json());

// MySQL pool
const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "healthtrack",
  timezone: "Z",
});

// Global logger
app.use((req, res, next) => {
  console.log("➡️", req.method, req.url);
  if (req.method !== "GET") console.log("📦", req.body);
  next();
});

// =============================
// SIGNUP - CREATE USER
// =============================
app.post("/users", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: "All fields are required" });

  pool.query("SELECT id FROM users WHERE email = ?", [email], (err, rows) => {
    if (err) return res.status(500).json({ error: "Server error" });
    if (rows.length > 0) return res.status(400).json({ error: "Email already exists" });

    pool.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, password],
      (err, result) => {
        if (err) return res.status(500).json({ error: "Server error" });
        res.json({ id: result.insertId, name, email });
      }
    );
  });
});

// =============================
// LOGIN - USER
// =============================
app.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Missing credentials" });

  pool.query(
    "SELECT id, name FROM users WHERE email = ? AND password = ?",
    [email, password],
    (err, rows) => {
      if (err) return res.status(500).json({ error: "Server error" });
      if (rows.length === 0) return res.status(401).json({ error: "Invalid email or password" });

      res.json(rows[0]);
    }
  );
});

// =============================
// ROUTES
// =============================
app.use("/meals", mealsRouter(pool));
app.use("/api/activities", activitiesRoutes(pool));

// =============================
// WATER ROUTES
// =============================
app.get("/water", (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "User ID required" });

  pool.query("SELECT * FROM water_logs WHERE user_id=?", [userId], (err, rows) => {
    if (err) return res.status(500).json({ error: "Database error" });

    const formatted = {};
    rows.forEach(row => {
      const localDate = new Date(row.date);
      const tzOffset = localDate.getTimezoneOffset() * 60000;
      const localISO = new Date(localDate - tzOffset).toISOString().split("T")[0];
      formatted[localISO] = { intake: row.intake, status: row.intake >= 2000 ? "Sufficient" : "Below Required" };
    });

    res.json(formatted);
  });
});

app.post("/water", (req, res) => {
  const { intake, date, userId } = req.body;
  if (!intake || !date || !userId) return res.status(400).json({ error: "All fields required" });

  pool.query("INSERT INTO water_logs (user_id, intake, date) VALUES (?, ?, ?)", [userId, intake, date], (err, result) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.status(201).json({ id: result.insertId, userId, intake, date });
  });
});

app.delete("/water/:date", (req, res) => {
  const { date } = req.params;
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "User ID required" });

  pool.query("DELETE FROM water_logs WHERE user_id=? AND date=?", [userId, date], (err) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json({ message: "Deleted successfully" });
  });
});

// Root
app.get("/", (_, res) => res.json({ message: "HealthTrack API running 🚀" }));

// Start server
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
