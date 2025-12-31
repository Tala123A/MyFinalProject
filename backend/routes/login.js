const express = require("express");

module.exports = (pool) => {
  const router = express.Router();

  // =============================
  // LOGIN USER
  // =============================
  router.post("/", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }

    pool.query(
      "SELECT id, name FROM users WHERE email = ? AND password = ?",
      [email, password],
      (err, rows) => {
        if (err) {
          console.error("LOGIN ERROR:", err);
          return res.status(500).json({ error: "Server error" });
        }

        if (rows.length === 0) {
          return res.status(401).json({ error: "Invalid email or password" });
        }

        res.json(rows[0]);
      }
    );
  });

  return router;
};
