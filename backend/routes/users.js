const express = require("express");

module.exports = (pool) => {
  const router = express.Router();

  // =============================
  // SIGN UP - CREATE USER
  // =============================
  router.post("/", (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Check if email already exists
    pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email],
      (err, rows) => {
        if (err) {
          console.error("CHECK USER ERROR:", err);
          return res.status(500).json({ error: "Server error" });
        }

        if (rows.length > 0) {
          return res.status(400).json({ error: "Email already exists" });
        }

        // Insert new user
        pool.query(
          "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
          [name, email, password],
          (err, result) => {
            if (err) {
              console.error("INSERT USER ERROR:", err);
              return res.status(500).json({ error: "Server error" });
            }

            res.json({
              id: result.insertId,
              name,
              email,
            });
          }
        );
      }
    );
  });

  return router;
};
