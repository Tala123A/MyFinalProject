import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import "./Dashboard.css";

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function Dashboard() {
  const [meals, setMeals] = useState({});
  const [activities, setActivities] = useState([]);
  const [waterData, setWaterData] = useState({});
  const [caloriesTarget, setCaloriesTarget] = useState(2000);
  const [waterGoal, setWaterGoal] = useState(2000);
  const [fadeIn, setFadeIn] = useState(false);

  // Fade-in effect
  useEffect(() => {
    const timer = setTimeout(() => setFadeIn(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Load initial meals/activities from localStorage
  useEffect(() => {
    try { setMeals(JSON.parse(localStorage.getItem("meals")) || {}); } catch {}
    try { setActivities(JSON.parse(localStorage.getItem("activities_v2")) || []); } catch {}
  }, []);

  // Fetch water data from backend
  useEffect(() => {
    const fetchWaterData = async () => {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) return;

        const res = await fetch(`http://localhost:5000/water?userId=${userId}`);
        const data = await res.json();

        const normalizedData = {};
        Object.entries(data).forEach(([dateStr, value]) => {
          normalizedData[dateStr] = value;
        });

        setWaterData(normalizedData);
      } catch (err) {
        console.error("Failed to load water data:", err);
      }
    };

    fetchWaterData();

    // Listen for water updates from Water.js
    const handleWaterUpdate = (e) => {
      setWaterData(prev => ({
        ...prev,
        [e.detail.date]: { intake: e.detail.intake, status: e.detail.intake >= waterGoal ? "Sufficient" : "Below Required" }
      }));
    };

    window.addEventListener("waterUpdated", handleWaterUpdate);
    return () => window.removeEventListener("waterUpdated", handleWaterUpdate);
  }, [waterGoal]);

  const totalCaloriesConsumed = Object.values(meals)
    .flat()
    .reduce((sum, m) => {
      if (!m) return sum;
      if ("date" in m) return m.date === todayISO() ? sum + (m.calories || 0) : sum;
      return sum + (m.calories || 0);
    }, 0);

  const todayActivities = activities.filter(a => a.date === todayISO());
  const totalCaloriesBurned = todayActivities.reduce((sum, a) => sum + (a.calories || 0), 0);
  const waterIntake = waterData[todayISO()]?.intake || 0;

  const caloriesPercent = Math.min(100, Math.round((totalCaloriesConsumed / caloriesTarget) * 100));
  const burnedPercent = Math.min(100, Math.round((totalCaloriesBurned / caloriesTarget) * 100));
  const waterPercent = Math.min(100, Math.round((waterIntake / waterGoal) * 100));

  const fadeStyle = {
    opacity: fadeIn ? 1 : 0,
    transform: fadeIn ? "translateY(0)" : "translateY(15px)",
    transition: "opacity 1s ease, transform 1s ease",
  };

  return (
    <Container className="dashboard-container py-4" style={fadeStyle}>
      <Row className="g-3 mb-3">
        <Col md={4}>
          <Card className="p-3 dashboard-card">
            <h5>Calories Consumed</h5>
            <CircularProgressbar
              value={caloriesPercent}
              text={`${caloriesPercent}%`}
              styles={buildStyles({ pathColor: "#32e367ba", textColor: "#333", trailColor: "#eee" })}
            />
            <div className="mt-2 text-center">{totalCaloriesConsumed} / {caloriesTarget} kcal</div>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="p-3 dashboard-card">
            <h5>Calories Burned</h5>
            <CircularProgressbar
              value={burnedPercent}
              text={`${burnedPercent}%`}
              styles={buildStyles({ pathColor: "#3bd7a6", textColor: "#333", trailColor: "#eee" })}
            />
            <div className="mt-2 text-center">{totalCaloriesBurned} kcal</div>
          </Card>
        </Col>

        <Col md={4}>
          <Card className="p-3 dashboard-card">
            <h5>Water Intake</h5>
            <CircularProgressbar
              value={waterPercent}
              text={`${waterPercent}%`}
              styles={buildStyles({ pathColor: "#0a6847", textColor: "#333", trailColor: "#eee" })}
            />
            <div className="mt-2 text-center">{waterIntake} / {waterGoal} ml</div>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
