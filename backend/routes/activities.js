// routes/activities.js
module.exports = (pool) => {
  const express = require("express");
  const router = express.Router();

  // GET activities for a user by date
  router.get("/", (req, res) => {
    const { userId, date } = req.query;
    if (!userId || !date) return res.status(400).json({ error: "User ID and date required" });

    pool.query(
      "SELECT * FROM activities WHERE user_id=? AND date=? ORDER BY id DESC",
      [userId, date],
      (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(rows);
      }
    );
  });

  // POST new activity
  router.post("/", (req, res) => {
    const { userId, type, name, minutes, distanceKm, elevationM, intensity, calories, date, steps, notes } = req.body;
    if (!userId || !type || !minutes || !calories || !date) return res.status(400).json({ error: "Missing required fields" });

    pool.query(
      "INSERT INTO activities (user_id, type, name, minutes, distanceKm, elevationM, intensity, calories, date, steps, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [userId, type, name, minutes, distanceKm, elevationM, intensity, calories, date, steps, notes],
      (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.status(201).json({ id: result.insertId });
      }
    );
  });

  // PUT update activity
  router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { userId, type, name, minutes, distanceKm, elevationM, intensity, calories, date, steps, notes } = req.body;
    if (!id || !userId) return res.status(400).json({ error: "Missing ID or User ID" });

    pool.query(
      "UPDATE activities SET type=?, name=?, minutes=?, distanceKm=?, elevationM=?, intensity=?, calories=?, date=?, steps=?, notes=? WHERE id=? AND user_id=?",
      [type, name, minutes, distanceKm, elevationM, intensity, calories, date, steps, notes, id, userId],
      (err, result) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ message: "Updated successfully" });
      }
    );
  });

  // DELETE activity
  router.delete("/:id", (req, res) => {
    const { id } = req.params;
    const { userId } = req.body;
    if (!id || !userId) return res.status(400).json({ error: "Missing ID or User ID" });

    pool.query(
      "DELETE FROM activities WHERE id=? AND user_id=?",
      [id, userId],
      (err) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json({ message: "Deleted successfully" });
      }
    );
  });

  return router;
};
