const express = require("express");

module.exports = (pool) => {
  const router = express.Router();

  // =============================
  // GET water logs
  // =============================
  router.get("/", (req, res) => {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    pool.query("SELECT * FROM water_logs WHERE user_id = ?", [userId], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      const formatted = {};
      rows.forEach(row => {
        const localDate = new Date(row.date);
        const tzOffset = localDate.getTimezoneOffset() * 60000;
        const localISO = new Date(localDate - tzOffset).toISOString().split("T")[0];

        formatted[localISO] = {
          intake: row.intake,
          status: row.intake >= 2000 ? "Sufficient" : "Below Required",
        };
      });

      res.json(formatted);
    });
  });

  // =============================
  // ADD water log
  // =============================
  router.post("/", (req, res) => {
    const { userId, intake, date } = req.body;
    if (!userId || !intake || !date) return res.status(400).json({ error: "All fields required" });

    pool.query(
      "INSERT INTO water_logs (user_id, intake, date) VALUES (?, ?, ?)",
      [userId, intake, date],
      (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, userId, intake, date });
      }
    );
  });

  // =============================
  // DELETE water log
  // =============================
  router.delete("/:date", (req, res) => {
    const { userId } = req.body;
    const { date } = req.params;
    if (!userId) return res.status(400).json({ error: "User ID required" });

    pool.query(
      "DELETE FROM water_logs WHERE user_id = ? AND date = ?",
      [userId, date],
      (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Water log deleted" });
      }
    );
  });

  return router;
};
