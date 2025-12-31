import React, { useState, useEffect } from "react";
import {
  Container,
  Card,
  Button,
  ProgressBar,
  Form,
  ListGroup,
  Modal,
} from "react-bootstrap";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import "./Meals.css";

const USDA_API_KEY = "fisfULpyxKpqCeglERKDcRYxXOkAJgbmfsh7u3u6";

const arabicFoods = [
  { name: "كبه", calories: 200, protein: 12, fat: 10, carbs: 15 },
  { name: "فلافل", calories: 150, protein: 6, fat: 7, carbs: 18 },
  { name: "تبولة", calories: 120, protein: 3, fat: 4, carbs: 20 },
  { name: "حمص", calories: 170, protein: 8, fat: 9, carbs: 15 },
  { name: "مجدرة", calories: 180, protein: 7, fat: 5, carbs: 25 },
];

export default function Meals() {
  const [caloriesTarget, setCaloriesTarget] = useState(2000);
  const [burnedCalories, setBurnedCalories] = useState(0);
  const [meals, setMeals] = useState({
    breakfast: [],
    lunch: [],
    dinner: [],
    snacks: [],
  });

  const [searchQuery, setSearchQuery] = useState({
    breakfast: "",
    lunch: "",
    dinner: "",
    snacks: "",
  });
  const [searchResults, setSearchResults] = useState([]);
  const [currentMealType, setCurrentMealType] = useState("breakfast");

  const [showPortionModal, setShowPortionModal] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);
  const [portion, setPortion] = useState(100);
  const [unit, setUnit] = useState("g");
  const [controller, setController] = useState(null);

  const [fadeIn, setFadeIn] = useState(false);

  const [showAddFoodModal, setShowAddFoodModal] = useState(false);
  const [newFood, setNewFood] = useState({
    name: "",
    calories: 0,
    protein: 0,
    fat: 0,
    carbs: 0,
    mealType: "breakfast",
    portion: 100,
    unit: "g",
  });

  const [editFoodIndex, setEditFoodIndex] = useState(null);
  const [editMealType, setEditMealType] = useState(null);

  const [saving, setSaving] = useState(false); // NEW: for save button

  useEffect(() => {
    const timeout = setTimeout(() => setFadeIn(true), 50);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const profile = JSON.parse(localStorage.getItem("healthProfile"));
    if (profile) setCaloriesTarget(profile.calories);
    const savedMeals = JSON.parse(localStorage.getItem("meals")) || {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    };
    setMeals(savedMeals);

    const activityData = JSON.parse(localStorage.getItem("activityData"));
    if (activityData && activityData.burnedCalories)
      setBurnedCalories(activityData.burnedCalories);
  }, []);

  useEffect(() => {
    localStorage.setItem("meals", JSON.stringify(meals));
  }, [meals]);

  const addFoodToMeal = (mealType, food) => {
    setMeals((prev) => ({
      ...prev,
      [mealType]: [...prev[mealType], food],
    }));
  };

  const deleteFood = (mealType, index) => {
    const updatedMeal = [...meals[mealType]];
    updatedMeal.splice(index, 1);
    setMeals({ ...meals, [mealType]: updatedMeal });
  };

  const startEditFood = (mealType, index) => {
    const food = meals[mealType][index];
    setSelectedFood({ ...food });
    const numberPortion = parseFloat(food.portion) || 100;
    setPortion(numberPortion);
    setUnit(food.portion.replace(/[0-9.]/g, "") || "g");
    setEditFoodIndex(index);
    setEditMealType(mealType);
    setShowPortionModal(true);
  };

  const searchArabicFoods = (query) =>
    arabicFoods.filter((f) => f.name.includes(query));

  const fetchUSDA = async (query, signal) => {
    try {
      const res = await fetch(
        `https://api.nal.usda.gov/fdc/v1/foods/search?query=${query}&pageSize=10&api_key=${USDA_API_KEY}`,
        { signal }
      );
      const data = await res.json();
      if (!data.foods) return [];
      return data.foods.map((f) => ({
        id: "usda-" + f.fdcId,
        name: f.description,
        calories:
          f.foodNutrients.find((n) => n.nutrientName === "Energy")?.value || 0,
        protein:
          f.foodNutrients.find((n) => n.nutrientName === "Protein")?.value || 0,
        fat:
          f.foodNutrients.find(
            (n) => n.nutrientName === "Total lipid (fat)"
          )?.value || 0,
        carbs:
          f.foodNutrients.find(
            (n) => n.nutrientName === "Carbohydrate, by difference"
          )?.value || 0,
      }));
    } catch (err) {
      if (err.name !== "AbortError") console.error(err);
      return [];
    }
  };

  const fetchOpenFoodFacts = async (query, signal) => {
    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${query}&search_simple=1&action=process&json=1`,
        { signal }
      );
      const data = await res.json();
      if (!data.products) return [];
      return data.products
        .filter((p) => p.product_name && p.nutriments)
        .map((p) => ({
          id: "off-" + p.id,
          name: p.product_name,
          calories: p.nutriments["energy-kcal_100g"] || 0,
          protein: p.nutriments.proteins_100g || 0,
          fat: p.nutriments.fat_100g || 0,
          carbs: p.nutriments.carbohydrates_100g || 0,
        }));
    } catch (err) {
      if (err.name !== "AbortError") console.error(err);
      return [];
    }
  };

  const performSearch = async (query) => {
    if (controller) controller.abort();
    const newController = new AbortController();
    setController(newController);

    let results = [];
    if (/[\u0600-\u06FF]/.test(query)) {
      results = searchArabicFoods(query);
    } else {
      const usda = await fetchUSDA(query, newController.signal);
      const off = await fetchOpenFoodFacts(query, newController.signal);
      results = [...usda, ...off];
    }
    setSearchResults(results);
  };

  useEffect(() => {
    const query = searchQuery[currentMealType];
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }
    const delay = setTimeout(() => performSearch(query), 400);
    return () => clearTimeout(delay);
  }, [searchQuery, currentMealType]);

  const scaleValue = (baseValue) => {
    if (baseValue === null) return 0;
    if (unit === "piece") return (baseValue * portion).toFixed(1);
    return ((baseValue / 100) * portion).toFixed(1);
  };

  const confirmAddPortion = () => {
    if (!selectedFood) return;
    const scaledFood = {
      name: selectedFood.name,
      portion: `${portion}${unit}`,
      calories: Number(scaleValue(selectedFood.calories)),
      protein: Number(scaleValue(selectedFood.protein)),
      fat: Number(scaleValue(selectedFood.fat)),
      carbs: Number(scaleValue(selectedFood.carbs)),
    };
    addFoodToMeal(currentMealType, scaledFood);
    setShowPortionModal(false);
    setPortion(100);
    setUnit("g");
    setSelectedFood(null);
  };

  const confirmEditPortion = () => {
    if (!selectedFood) return;
    const updatedFood = {
      name: selectedFood.name,
      portion: `${portion}${unit}`,
      calories: Number(scaleValue(selectedFood.calories)),
      protein: Number(scaleValue(selectedFood.protein)),
      fat: Number(scaleValue(selectedFood.fat)),
      carbs: Number(scaleValue(selectedFood.carbs)),
    };
    const updatedMeal = [...meals[editMealType]];
    updatedMeal[editFoodIndex] = updatedFood;
    setMeals({ ...meals, [editMealType]: updatedMeal });
    setShowPortionModal(false);
    setEditFoodIndex(null);
    setEditMealType(null);
    setPortion(100);
    setUnit("g");
    setSelectedFood(null);
  };

  const addCustomFood = () => {
    const scale = newFood.unit === "piece" ? newFood.portion : newFood.portion / 100;
    const foodToAdd = {
      name: newFood.name,
      portion: `${newFood.portion}${newFood.unit}`,
      calories: Number(newFood.calories) * scale,
      protein: Number(newFood.protein) * scale,
      fat: Number(newFood.fat) * scale,
      carbs: Number(newFood.carbs) * scale,
    };
    addFoodToMeal(newFood.mealType, foodToAdd);
    setShowAddFoodModal(false);
    setNewFood({
      name: "",
      calories: 0,
      protein: 0,
      fat: 0,
      carbs: 0,
      mealType: "breakfast",
      portion: 100,
      unit: "g",
    });
  };

  const totalCalories = (items) => items.reduce((sum, item) => sum + item.calories, 0);
  const totalCaloriesEaten = ["breakfast", "lunch", "dinner", "snacks"].reduce(
    (sum, type) => sum + totalCalories(meals[type]),
    0
  );
  const caloriesPercentage = Math.round((totalCaloriesEaten / caloriesTarget) * 100);
  const remainingCalories = caloriesTarget - totalCaloriesEaten;
  const mealDistribution = { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snacks: 0.1 };


// === SAVE MEALS FUNCTION ===
const saveMealsSummary = async () => {
  const userId = localStorage.getItem("userId"); // ✅ get logged-in user ID
  if (!userId) {
    alert("User ID required");
    return;
  }

  setSaving(true);
  try {
    const response = await fetch("http://localhost:5000/meals/saveSummary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meals, userId }), // ✅ send userId
    });

    const data = await response.json();

    if (response.ok) {
      alert(data.message || "Meals summary saved successfully!");
    } else {
      alert(data.error || "Failed to save meals summary.");
    }
  } catch (err) {
    console.error(err);
    alert("An error occurred while saving meals.");
  } finally {
    setSaving(false);
  }
};


  return (
    <Container className={`py-4 ${fadeIn ? "page-fade-in" : ""}`}>
      {/* TODAY CARD */}
      <Card className="p-3 shadow mb-4 fade-in-item" style={{ background: "#a8e6cf" }}>
        <h4 className="text-center mb-3">Today</h4>
        <div className="d-flex justify-content-around">
          <div><strong>Eaten</strong><p>{totalCaloriesEaten} kcal</p></div>
          <div><strong>Remaining</strong><p>{remainingCalories} kcal</p></div>
          <div><strong>Burned</strong><p>{burnedCalories} kcal</p></div>
        </div>
      </Card>

      {/* CALORIES PROGRESS */}
      <Card className="p-3 shadow mb-4 text-center fade-in-item" style={{ background: "#a8e6cf" }}>
        <h5>Calories Progress</h5>
        <div style={{ width: 150, margin: "0 auto" }}>
          <CircularProgressbar
            value={caloriesPercentage}
            text={`${totalCaloriesEaten} / ${caloriesTarget} kcal`}
            styles={buildStyles({
              textSize: "12px",
              pathColor: "#4caf50",
              textColor: "#000",
              trailColor: "#d6d6d6",
            })}
          />
        </div>
      </Card>

      {/* MEALS CARDS */}
      {["breakfast", "lunch", "dinner", "snacks"].map((mealType) => (
        <Card key={mealType} className="mb-3 shadow fade-in-item">
          <div className="p-3">
            <h5 className="text-capitalize">{mealType}</h5>
            <ProgressBar
              now={(totalCalories(meals[mealType]) / (caloriesTarget * mealDistribution[mealType])) * 100}
              label={`${totalCalories(meals[mealType])} / ${Math.round(caloriesTarget * mealDistribution[mealType])} kcal`}
              className="mb-2"
            />
            <ListGroup className="mb-2">
              {meals[mealType].map((food, i) => (
                <ListGroup.Item key={i} className="fade-in-item">
                  {food.name} ({food.portion}) – {food.calories} kcal | P:{food.protein}g F:{food.fat}g C:{food.carbs}g
                </ListGroup.Item>
              ))}
            </ListGroup>

            {/* SEARCH BAR */}
            <Form.Group className="d-flex mb-2">
              <Form.Control
                type="text"
                placeholder={`Add food to ${mealType}`}
                value={searchQuery[mealType]}
                onChange={(e) => setSearchQuery({ ...searchQuery, [mealType]: e.target.value })}
                onFocus={() => setCurrentMealType(mealType)}
                style={{ borderColor: "green", boxShadow: "0 0 5px green" }}
              />
            </Form.Group>

            {/* SEARCH RESULTS */}
            {currentMealType === mealType && searchResults.length > 0 && (
              <ListGroup className="mt-2">
                {searchResults.map((food) => (
                  <ListGroup.Item key={food.id} className="d-flex justify-content-between align-items-center fade-in-item">
                    <div><strong>{food.name}</strong> – {food.calories} kcal</div>
                    <Button
                      style={{ backgroundColor: "white", color: "black", borderColor: "black" }}
                      onMouseEnter={e => e.target.style.backgroundColor="#a4f5d7ff"}
                      onMouseLeave={e => e.target.style.backgroundColor="white"}
                      onClick={() => { setSelectedFood(food); setShowPortionModal(true); setEditFoodIndex(null); setEditMealType(null); }}
                    >
                      +
                    </Button>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            )}
          </div>
        </Card>
      ))}

      {/* PORTION MODAL */}
      <Modal show={showPortionModal} onHide={() => setShowPortionModal(false)}>
        <Modal.Header closeButton><Modal.Title>{editFoodIndex !== null ? "Edit Portion" : "Add Portion"}</Modal.Title></Modal.Header>
        <Modal.Body>
          {selectedFood && (
            <>
              <p><strong>{selectedFood.name}</strong></p>
              <Form.Group className="mb-2">
                <Form.Label>Unit</Form.Label>
                <Form.Select value={unit} onChange={(e) => setUnit(e.target.value)}>
                  <option value="g">Grams (g)</option>
                  <option value="ml">Milliliters (ml)</option>
                  <option value="piece">Piece</option>
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-2">
                <Form.Label>Amount</Form.Label>
                <Form.Control type="number" value={portion} onChange={(e) => setPortion(Number(e.target.value))}/>
              </Form.Group>
              <hr/>
              <p><strong>Nutrition for {portion}{unit === "piece" ? " piece(s)" : unit}:</strong></p>
              <ul>
                <li>Calories: {scaleValue(selectedFood.calories)}</li>
                <li>Protein: {scaleValue(selectedFood.protein)} g</li>
                <li>Fat: {scaleValue(selectedFood.fat)} g</li>
                <li>Carbs: {scaleValue(selectedFood.carbs)} g</li>
              </ul>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPortionModal(false)}>Cancel</Button>
          <Button variant="success" onClick={editFoodIndex !== null ? confirmEditPortion : confirmAddPortion}>
            {editFoodIndex !== null ? "Update" : "Add"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* FLOATING ADD FOOD BUTTON */}
      <Button
        style={{
          position: "fixed",
          bottom: 30,
          right: 30,
          borderRadius: "50%",
          width: 60,
          height: 60,
          fontSize: 30,
          padding: 0,
          backgroundColor: "white",
          color: "black",
          border: "2px solid black",
        }}
        onMouseEnter={e => { e.target.style.backgroundColor="#a4ffdeff"; e.target.style.color="black"; }}
        onMouseLeave={e => { e.target.style.backgroundColor="white"; e.target.style.color="black"; }}
        onClick={() => setShowAddFoodModal(true)}
      >
        +
      </Button>

      {/* ADD CUSTOM FOOD MODAL */}
      <Modal show={showAddFoodModal} onHide={() => setShowAddFoodModal(false)}>
        <Modal.Header closeButton><Modal.Title>Add Custom Food</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-2">
            <Form.Label>Meal Type</Form.Label>
            <Form.Select
              value={newFood.mealType}
              onChange={(e) => setNewFood({ ...newFood, mealType: e.target.value })}
            >
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snacks">Snacks</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Food Name</Form.Label>
            <Form.Control
              type="text"
              value={newFood.name}
              onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
            />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Unit</Form.Label>
            <Form.Select
              value={newFood.unit}
              onChange={(e) => setNewFood({ ...newFood, unit: e.target.value })}
            >
              <option value="g">Grams (g)</option>
              <option value="ml">Milliliters (ml)</option>
              <option value="piece">Piece</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Amount</Form.Label>
            <Form.Control
              type="number"
              value={newFood.portion}
              onChange={(e) => setNewFood({ ...newFood, portion: Number(e.target.value) })}
            />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Calories (kcal)</Form.Label>
            <Form.Control
              type="number"
              value={newFood.calories}
              onChange={(e) => setNewFood({ ...newFood, calories: Number(e.target.value) })}
            />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Protein (g)</Form.Label>
            <Form.Control
              type="number"
              value={newFood.protein}
              onChange={(e) => setNewFood({ ...newFood, protein: Number(e.target.value) })}
            />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Fat (g)</Form.Label>
            <Form.Control
              type="number"
              value={newFood.fat}
              onChange={(e) => setNewFood({ ...newFood, fat: Number(e.target.value) })}
            />
          </Form.Group>
          <Form.Group className="mb-2">
            <Form.Label>Carbs (g)</Form.Label>
            <Form.Control
              type="number"
              value={newFood.carbs}
              onChange={(e) => setNewFood({ ...newFood, carbs: Number(e.target.value) })}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddFoodModal(false)}>Cancel</Button>
          <Button variant="success" onClick={addCustomFood}>Add Food</Button>
        </Modal.Footer>
      </Modal>

      {/* MEAL SUMMARY */}
      <Card className="p-3 shadow mt-4 fade-in-item">
        <h5>Meal Summary</h5>
        {["breakfast", "lunch", "dinner", "snacks"].map((mealType) => (
          meals[mealType].length > 0 && (
            <div key={mealType} className="mb-3">
              <h6 className="text-capitalize">{mealType}</h6>
              <ListGroup>
                {meals[mealType].map((food, i) => (
                  <ListGroup.Item
                    key={i}
                    className="d-flex justify-content-between align-items-center"
                  >
                    <div>
                      {food.name} ({food.portion}) – {food.calories} kcal | P:{food.protein}g F:{food.fat}g C:{food.carbs}g
                    </div>
                    <div>
                      <Button size="sm" variant="warning" className="me-2" onClick={() => startEditFood(mealType, i)}>Edit</Button>
                      <Button size="sm" variant="danger" onClick={() => deleteFood(mealType, i)}>Delete</Button>
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </div>
          )
        ))}

        {/* === SAVE MEALS BUTTON === */}
        <div className="text-center mt-3">
          <Button variant="success" onClick={saveMealsSummary} disabled={saving}>
            {saving ? "Saving..." : "Save Meals Summary"}
          </Button>
        </div>
      </Card>
      
    </Container>
  );
}
