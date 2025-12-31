import React, { useState, useEffect } from "react";
import { Card, Button, Form } from "react-bootstrap";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import "./Water.css";

export default function Water() {
  const dailyGoal = 2000;

  const formatDate = (date) => {
    const tzOffset = date.getTimezoneOffset() * 60000;
    return new Date(date - tzOffset).toISOString().split("T")[0];
  };

  const today = new Date();
  const todayKey = formatDate(today);

  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [waterData, setWaterData] = useState({});
  const [waterIntake, setWaterIntake] = useState(0);
  const [bounce, setBounce] = useState(false);
  const [drops, setDrops] = useState([]);
  const [customAmount, setCustomAmount] = useState("");
  const [unit, setUnit] = useState("l");
  const [showCalendar, setShowCalendar] = useState(false);

  const percentage = Math.min((waterIntake / dailyGoal) * 100, 100);

  // Fetch water data for the logged-in user
  useEffect(() => {
    const fetchWaterData = async () => {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) return;

        const res = await fetch(`http://localhost:5000/water?userId=${userId}`);
        const data = await res.json();

        const normalizedData = {};
        Object.entries(data).forEach(([dateStr, value]) => {
          const localDate = formatDate(new Date(dateStr));
          normalizedData[localDate] = value;
        });

        setWaterData(normalizedData);
        setWaterIntake(normalizedData[todayKey]?.intake || 0);
        setSelectedDate(todayKey);
      } catch (err) {
        console.error("Failed to load water data:", err);
      }
    };
    fetchWaterData();
  }, []);

  // Update intake when selectedDate changes
  useEffect(() => {
    setWaterIntake(waterData[selectedDate]?.intake || 0);
  }, [selectedDate, waterData]);

  const addWater = (amount) => {
    const newIntake = (waterIntake || 0) + amount;
    const status = newIntake >= dailyGoal ? "Sufficient" : "Below Required";

    setWaterIntake(newIntake);
    setWaterData({ ...waterData, [selectedDate]: { intake: newIntake, status } });

    if (amount > 0) {
      setBounce(true);
      setTimeout(() => setBounce(false), 300);
      const newDrops = Array.from({ length: 5 }, (_, i) => ({
        id: Date.now() + i,
        left: Math.random() * 90 + "%",
      }));
      setDrops(newDrops);
      setTimeout(() => setDrops([]), 1000);
    }
  };

  const saveDay = async () => {
    const status = waterIntake >= dailyGoal ? "Sufficient" : "Below Required";
    setWaterData({ ...waterData, [selectedDate]: { intake: waterIntake, status } });

    try {
      const userId = localStorage.getItem("userId");
      if (!userId) {
        alert("User not logged in.");
        return;
      }

      await fetch("http://localhost:5000/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          date: selectedDate,
          intake: waterIntake,
        }),
      });

      // Dispatch a custom event so Dashboard updates instantly
      window.dispatchEvent(
        new CustomEvent("waterUpdated", { detail: { date: selectedDate, intake: waterIntake } })
      );
    } catch (err) {
      console.error("Failed to save water data:", err);
    }
  };

  const removeDay = async (date) => {
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) return;

      await fetch(`http://localhost:5000/water/${date}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const newData = { ...waterData };
      delete newData[date];
      setWaterData(newData);
      if (selectedDate === date) setWaterIntake(0);

      window.dispatchEvent(
        new CustomEvent("waterUpdated", { detail: { date, intake: 0 } })
      );
    } catch (err) {
      console.error("Failed to remove water data:", err);
    }
  };

  const changeDate = (days) => {
    const current = new Date(selectedDate);
    const newDate = new Date(current);
    newDate.setDate(current.getDate() + days);
    if (newDate > today) return;
    setSelectedDate(formatDate(newDate));
  };

  const formatDisplayDate = (dateStr) => {
    const date = new Date(dateStr);
    return `${date.toLocaleDateString("en-US", { weekday: "long" })}, ${date.toLocaleDateString("en-US", { month: "long" })} ${date.getDate()}`;
  };

  const handleCustomAmount = () => {
    let amount = parseFloat(customAmount);
    if (!isNaN(amount) && amount >= 0) {
      if (unit === "l") amount = amount * 1000;
      addWater(amount);
      setCustomAmount("");
    }
  };

  return (
    <div className="water-container fade-in">
      {drops.map((drop) => (
        <div key={drop.id} className="water-drop" style={{ left: drop.left }} />
      ))}

      <Card className="water-card shadow">
        <h2 className="text-center mb-3">Water Tracker</h2>

        <div className="d-flex justify-content-center align-items-center mb-3 gap-2">
          <Button variant="outline-dark" onClick={() => changeDate(-1)}>&lt;</Button>
          <h4 className="mx-3">{formatDisplayDate(selectedDate)}</h4>
          <Button variant="outline-dark" onClick={() => changeDate(1)} disabled={selectedDate === todayKey}>&gt;</Button>
          <Button variant="outline-dark" onClick={() => setShowCalendar(!showCalendar)}>📅</Button>
        </div>

        {showCalendar && (
          <input type="date" value={selectedDate} max={todayKey} onChange={(e) => setSelectedDate(e.target.value)} className="calendar-input" />
        )}

        <div className={`chart-wrapper ${bounce ? "bounce" : ""}`}>
          <CircularProgressbar value={percentage} text={`${Math.round(percentage)}%`} styles={buildStyles({ textColor: "#000", pathColor: "#0A6847", trailColor: "#d6d6d6" })} />
        </div>

        <h4 className="text-center mt-3">{waterIntake || 0} ml / {dailyGoal} ml</h4>

        {/* Preset Buttons */}
        <div className="water-buttons d-flex justify-content-center gap-2 mt-3">
          {[0, 250, 500, 1000].map((amount) => {
            const display = unit === "ml" ? `${amount === 0 ? 0 : `+${amount} ml`}` : amount === 1000 ? "+1 L" : `+${amount / 1000} L`;
            return <Button key={amount} className="small-btn black-btn" onClick={() => addWater(amount)}>{display}</Button>;
          })}
        </div>

        {/* Custom input */}
        <div className="custom-input mt-3 d-flex justify-content-center gap-2">
          <Form.Control type="number" placeholder={`Custom amount (${unit})`} value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} />
          <Form.Select value={unit} onChange={(e) => setUnit(e.target.value)} style={{ width: "80px" }}>
            <option value="ml">ml</option>
            <option value="l">L</option>
          </Form.Select>
          <Button className="small-btn black-btn" onClick={handleCustomAmount}>Add</Button>
        </div>

        <Button variant="none" className="save-btn mt-3 w-100" onClick={saveDay}>Save Day Record</Button>
      </Card>

      <h3 className="history-title mt-4">📅 History</h3>
      <ul className="history-list">
        {Object.keys(waterData).length === 0 && <p>No records yet.</p>}
        {Object.entries(waterData)
          .sort((a, b) => new Date(b[0]) - new Date(a[0]))
          .map(([date, data]) => (
            <li key={date} className="history-item">
              <div>
                <strong>{formatDisplayDate(date)}</strong>
                <p>{data.intake} ml</p>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <span className={data.status === "Sufficient" ? "status sufficient" : "status insufficient"}>{data.status}</span>
                <Button size="sm" variant="danger" onClick={() => removeDay(date)} style={{ padding: "0 8px", fontSize: "12px" }}>Cancel</Button>
              </div>
            </li>
          ))}
      </ul>
    </div>
  );
}
