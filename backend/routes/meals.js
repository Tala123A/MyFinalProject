const express = require("express");

module.exports = (pool) => {
  const router = express.Router();

  // ✅ Removed hardcoded userId

  // GET today's meals
  router.get("/", (req, res) => {
    const today = new Date().toISOString().split("T")[0];
    const userId = req.query.userId; // get userId from query

    if (!userId) return res.status(400).json({ error: "User ID required" });

    pool.query("SELECT * FROM meals WHERE user_id=? AND date=?", [userId, today], (err, rows) => {
      if (err) {
        console.error("Error fetching meals:", err);
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  });

  // ADD single meal
  router.post("/", (req, res) => {
    const { name, portion, calories, protein, fat, carbs, meal_type, date, userId } = req.body;
    if (!name || !meal_type || !date || !userId) 
      return res.status(400).json({ error: "Missing required fields" });

    pool.query(
      `INSERT INTO meals
       (user_id,name,serving,calories,protein,fat,carbs,meal_type,date,created_at)
       VALUES (?,?,?,?,?,?,?,?,?,NOW())`,
      [userId, name, portion || "100g", Number(calories), Number(protein), Number(fat), Number(carbs), meal_type, date],
      (err, result) => {
        if (err) {
          console.error("Error inserting meal:", err);
          return res.status(500).json({ error: err.message });
        }
        res.json({ id: result.insertId });
      }
    );
  });

  // DELETE meal by ID
  router.delete("/:id", (req, res) => {
    const { userId } = req.body; // get userId from request body
    if (!userId) return res.status(400).json({ error: "User ID required" });

    pool.query("DELETE FROM meals WHERE id=? AND user_id=?", [req.params.id, userId], (err) => {
      if (err) {
        console.error("Error deleting meal:", err);
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Meal deleted" });
    });
  });

  // SAVE entire meal summary (replace today's meals)
  router.post("/saveSummary", (req, res) => {
    const { meals, userId } = req.body;

    if (!userId) return res.status(400).json({ error: "User ID required" });
    console.log("🚀 /saveSummary called with:", meals); // DEBUG

    if (!meals) return res.status(400).json({ error: "Missing meals data" });

    const today = new Date().toISOString().split("T")[0];

    // Delete today's meals first
    pool.query("DELETE FROM meals WHERE user_id=? AND date=?", [userId, today], (err) => {
      if (err) {
        console.error("Error deleting today's meals:", err);
        return res.status(500).json({ error: err.message });
      }

      // Flatten meals object into array for insertion
      const mealEntries = [];
      ["breakfast", "lunch", "dinner", "snacks"].forEach((type) => {
        meals[type]?.forEach((food) => {
          const calories = Number(food.calories) || 0;
          const protein = Number(food.protein) || 0;
          const fat = Number(food.fat) || 0;
          const carbs = Number(food.carbs) || 0;
          const portion = food.portion || "100g";
          const name = food.name || "Unknown";

          mealEntries.push([
            userId,
            name,
            portion,
            calories,
            protein,
            fat,
            carbs,
            type,
            today,
          ]);
        });
      });

      console.log("🍽 Meal entries to insert:", mealEntries);

      if (mealEntries.length === 0) return res.json({ message: "No meals to save" });

      const placeholders = mealEntries.map(() => "(?,?,?,?,?,?,?,?,?,NOW())").join(",");
      const flattenedValues = mealEntries.flat();

      pool.query(
        `INSERT INTO meals
         (user_id,name,serving,calories,protein,fat,carbs,meal_type,date,created_at)
         VALUES ${placeholders}`,
        flattenedValues,
        (err) => {
          if (err) {
            console.error("❌ Error inserting meal summary:", err);
            return res.status(500).json({ error: err.message });
          }
          res.json({ message: "Meal summary saved successfully" });
        }
      );
    });
  });

  return router;
};
