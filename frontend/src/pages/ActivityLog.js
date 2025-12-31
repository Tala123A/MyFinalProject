import React, { useEffect, useState, useRef } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Modal,
  ListGroup,
} from "react-bootstrap";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import "./ActivityPage.css";

const METS = {
  walking: 3.5,
  running: 9.8,
  cycling: 7.5,
  hiking: 6.0,
  climbing: 8.0,
  swimming: 7.0,
  strength: 6.0,
  yoga: 2.8,
  hiit: 10.0,
  other: 4.0,
};

const DEFAULT_WEIGHT_KG = 70;
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
function caloriesFromMET(met, weightKg, minutes) {
  return Math.round(met * weightKg * (minutes / 60));
}

export default function ActivityPage() {
  const userId = localStorage.getItem("userId");
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("healthProfile")) || null;
    } catch {
      return null;
    }
  });
  const weight = profile?.weight || DEFAULT_WEIGHT_KG;

  const [activities, setActivities] = useState([]);
  const [stepsToday, setStepsToday] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [form, setForm] = useState({
    type: "walking",
    name: "",
    minutes: 30,
    distanceKm: "",
    elevationM: "",
    intensity: "moderate",
    caloriesManual: "",
    date: todayISO(),
    steps: 0,
    notes: "",
  });

  const [scanning, setHrScanning] = useState(false);
  const [hrResult, setHrResult] = useState(null);

  const [autoStepEnabled, setAutoStepEnabled] = useState(false);
  const stepCounterRef = useRef({ lastAccel: null, steps: 0, strideThreshold: 1.1 });
  const motionListenerRef = useRef(null);

  // ================= Load activities =================
  useEffect(() => {
    if (!userId) return;
    async function fetchActivities() {
      try {
        const res = await fetch(
          `http://localhost:5000/api/activities?userId=${userId}&date=${todayISO()}`
        );
        const data = await res.json();
        if (res.ok || Array.isArray(data)) {
          setActivities(data);
          // Count steps today from activities
          const steps = data.reduce((s, a) => s + (Number(a.steps) || 0), 0);
          setStepsToday(steps);
        }
      } catch (err) {
        console.error(err);
      }
    }
    fetchActivities();
  }, [userId]);

  // ================= Calculate calories =================
  const totalCaloriesBurned = activities.reduce(
    (s, a) => s + (Number(a.calories) || 0),
    0
  );
  const calorieTarget = profile?.calories || 2000;
  const caloriesProgressPercent = Math.min(
    100,
    Math.round((totalCaloriesBurned / calorieTarget) * 100)
  );

  // ================= Modal =================
  function openAddModal(forEdit = null) {
    if (forEdit !== null) {
      const a = activities[forEdit];
      setForm({
        type: a.type || "other",
        name: a.name || "",
        minutes: a.minutes || 30,
        distanceKm: a.distanceKm || "",
        elevationM: a.elevationM || "",
        intensity: a.intensity || "moderate",
        caloriesManual: a.calories || "",
        date: a.date || todayISO(),
        steps: a.steps || 0,
        notes: a.notes || "",
      });
      setEditIndex(forEdit);
    } else {
      setForm({
        type: "walking",
        name: "",
        minutes: 30,
        distanceKm: "",
        elevationM: "",
        intensity: "moderate",
        caloriesManual: "",
        date: todayISO(),
        steps: 0,
        notes: "",
      });
      setEditIndex(null);
    }
    setShowModal(true);
  }

  // ================= Save activity =================
  async function saveActivity() {
    if (!userId) {
      alert("User not logged in.");
      return;
    }

    const manual = form.caloriesManual && String(form.caloriesManual).trim() !== "";
    let calories = manual
      ? Number(form.caloriesManual)
      : caloriesFromMET(METS[form.type] || METS.other, weight, Number(form.minutes || 0));

    const entry = {
      type: form.type,
      name: form.name || form.type,
      minutes: Number(form.minutes || 0),
      distanceKm: form.distanceKm ? Number(form.distanceKm) : null,
      elevationM: form.elevationM ? Number(form.elevationM) : null,
      intensity: form.intensity,
      calories,
      date: form.date || todayISO(),
      steps: Number(form.steps || 0),
      notes: form.notes || "",
      userId,
    };

    try {
      if (editIndex !== null && activities[editIndex].id) {
        const res = await fetch(
          `http://localhost:5000/api/activities/${activities[editIndex].id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(entry),
          }
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");
        setActivities((prev) => {
          const copy = [...prev];
          copy[editIndex] = { ...copy[editIndex], ...entry };
          return copy;
        });
      } else {
        const res = await fetch("http://localhost:5000/api/activities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Save failed");
        setActivities((prev) => [{ ...entry, id: data.id }, ...prev]);
      }
    } catch (err) {
      alert(err.message);
      return;
    }

    if (entry.steps && entry.date === todayISO()) setStepsToday((s) => s + entry.steps);
    setShowModal(false);
  }

  // ================= Delete activity =================
  async function removeActivity(idx) {
    if (!window.confirm("Delete this activity?")) return;
    const activity = activities[idx];
    try {
      const res = await fetch(`http://localhost:5000/api/activities/${activity.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setActivities((prev) => {
        const copy = [...prev];
        if (activity.steps && activity.date === todayISO())
          setStepsToday((s) => Math.max(0, s - activity.steps));
        copy.splice(idx, 1);
        return copy;
      });
    } catch (err) {
      alert(err.message);
    }
  }

  // ================= Heart scan =================
  function startHeartScan() {
    setHrScanning(true);
    setHrResult(null);
    setTimeout(() => {
      const bpm = Math.round(55 + Math.random() * 45);
      const spo2 = Math.round(94 + Math.random() * 5);
      setHrResult({ bpm, spo2 });
      setHrScanning(false);
    }, 3200);
  }

  // ================= Auto step tracking =================
  async function enableAutoStep() {
    try {
      if (typeof DeviceMotionEvent !== "undefined" && DeviceMotionEvent.requestPermission) {
        const perm = await DeviceMotionEvent.requestPermission();
        if (perm !== "granted") {
          alert("Motion permission denied.");
          return;
        }
      }
    } catch {}

    if (autoStepEnabled) {
      if (motionListenerRef.current)
        window.removeEventListener("devicemotion", motionListenerRef.current);
      motionListenerRef.current = null;
      setAutoStepEnabled(false);
      return;
    }

    const listener = (e) => {
      const acc = e.accelerationIncludingGravity || e.acceleration || null;
      if (!acc) return;
      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      const now = Date.now();
      const state = stepCounterRef.current;
      if (!state.lastAccel) {
        state.lastAccel = { mag, t: now };
        return;
      }
      const delta = mag - state.lastAccel.mag;
      if (delta > state.strideThreshold) {
        if (!state.lastStepTime || now - state.lastStepTime > 300) {
          state.steps += 1;
          state.lastStepTime = now;
          setStepsToday((s) => s + 1);
        }
      }
      state.lastAccel = { mag, t: now };
    };

    motionListenerRef.current = listener;
    window.addEventListener("devicemotion", listener);
    setAutoStepEnabled(true);
  }

  // ================= Manual steps =================
  function addManualSteps(n) {
    setStepsToday((s) => s + n);
    const stepEntry = {
      id: Date.now(),
      type: "walking",
      name: "Manual steps",
      minutes: Math.round((n / 1000) * 12),
      calories: Math.round(METS.walking * weight * ((n / 1000) * 12 / 60)),
      date: todayISO(),
      steps: n,
      notes: "Added manually",
    };
    setActivities((prev) => [stepEntry, ...prev]);
  }

  // ================= Weekly steps =================
  const weeklySteps = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayStr = d.toISOString().slice(0, 10);
    const activityForDay = activities.filter((a) => a.date === dayStr);
    const steps = activityForDay.reduce((s, a) => s + (Number(a.steps) || 0), 0);
    return { date: dayStr, steps };
  });
  const maxWeek = Math.max(...weeklySteps.map((d) => d.steps), 1000);

 
  return (
    <Container className="py-4 activity-page">
      <Row className="mb-3 align-items-center">
        <Col><h3>Activity</h3><div className="text-muted small">Track steps, workouts and heart rate</div></Col>
        <Col className="text-end"><Button variant="outline-success" onClick={()=>openAddModal(null)}>+ Add activity</Button></Col>
      </Row>

      <Row className="g-3">
        <Col md={4}>
          <Card className="p-3 mint-card">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="small text-muted">Calories Burned</div>
                <h4>{totalCaloriesBurned} kcal</h4>
                <div className="small text-muted">of {calorieTarget} kcal</div>
              </div>
              <div style={{width:90}}>
                <CircularProgressbar value={caloriesProgressPercent} text={`${caloriesProgressPercent}%`} styles={buildStyles({ pathColor:"#3bd7a6", textColor:"#0b3b2f", trailColor:"#e6f6ef" })}/>
              </div>
            </div>
            <hr />
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div><div className="small text-muted">Steps today</div><div className="h5 mb-0">{stepsToday}</div></div>
              <div><Button size="sm" variant={autoStepEnabled?"success":"outline-success"} onClick={enableAutoStep}>{autoStepEnabled?"Auto On":"Enable Auto"}</Button></div>
            </div>
            <div className="d-flex gap-2 mb-2">
              <Button size="sm" variant="light" onClick={()=>addManualSteps(100)}>+100</Button>
              <Button size="sm" variant="light" onClick={()=>addManualSteps(500)}>+500</Button>
              <Button size="sm" variant="light" onClick={()=>addManualSteps(1000)}>+1000</Button>
            </div>
            <div><div className="small text-muted">Weekly steps</div>
              <div className="weekly-chart mt-2">
                {weeklySteps.map(d=>(
                  <div key={d.date} className="bar-item" title={`${d.date}: ${d.steps} steps`}>
                    <div className="bar" style={{height:`${(d.steps/maxWeek)*100}%`,background:"#aef2db"}}/>
                    <div className="bar-label">{new Date(d.date).toLocaleDateString(undefined,{weekday:"short"}).slice(0,2)}</div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-3 mt-3 mint-card">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="small text-muted">Heart Rate & SpO₂</div>
                {!hrResult && !scanning && <div className="h5">-- bpm</div>}
                {scanning && <div className="h5">Scanning...</div>}
                {hrResult && <div className="h5">{hrResult.bpm} bpm</div>}
                <div className="small text-muted">{hrResult?`${hrResult.spo2}% SpO₂`:""}</div>
              </div>
              <div><Button variant="outline-success" onClick={startHeartScan}>Scan</Button></div>
            </div>
            <div className="mt-3 small text-muted">Web demo scan only.</div>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="p-3 mint-card">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div><div className="small text-muted">Activity Log</div><h5 className="mb-0">Recent</h5></div>
              <div><Button variant="outline-success" onClick={()=>openAddModal(null)}>New</Button></div>
            </div>
            <ListGroup className="mb-2">
              {activities.length===0?<ListGroup.Item className="text-muted">No activities yet — add one.</ListGroup.Item>:activities.map((a,idx)=>(
                <ListGroup.Item key={a.id} className="d-flex justify-content-between align-items-start">
                  <div>
                    <div className="fw-semibold">{a.name} <span className="text-muted small">· {a.type}</span></div>
                    <div className="small text-muted">{a.minutes} min{a.distanceKm?` · ${a.distanceKm} km`:""}{a.steps?` · ${a.steps} steps`:""} · {a.calories} kcal</div>
                    {a.notes && <div className="small mt-1">{a.notes}</div>}
                  </div>
                  <div className="d-flex gap-2">
                    <Button size="sm" variant="outline-success" onClick={()=>openAddModal(idx)}>Edit</Button>
                    <Button size="sm" variant="danger" onClick={()=>removeActivity(idx)}>Delete</Button>
                  </div>
                </ListGroup.Item>
              ))}
            </ListGroup>
          </Card>
        </Col>
      </Row>

      <Modal show={showModal} onHide={()=>setShowModal(false)} centered>
        <Modal.Header closeButton><Modal.Title>{editIndex!==null?"Edit activity":"Add activity"}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}><Form.Group className="mb-2"><Form.Label>Activity Type</Form.Label><Form.Select value={form.type} onChange={(e)=>setForm({...form,type:e.target.value})}><option value="walking">Walking</option><option value="running">Running</option><option value="cycling">Cycling</option><option value="hiking">Hiking</option><option value="climbing">Climbing</option><option value="swimming">Swimming</option><option value="strength">Strength</option><option value="yoga">Yoga</option><option value="hiit">HIIT</option><option value="other">Other</option></Form.Select></Form.Group></Col>
              <Col md={6}><Form.Group className="mb-2"><Form.Label>Activity Name</Form.Label><Form.Control placeholder="e.g. Evening walk" value={form.name} onChange={(e)=>setForm({...form,name:e.target.value})}/></Form.Group></Col>
            </Row>
            <Row>
              <Col md={4}><Form.Group className="mb-2"><Form.Label>Minutes</Form.Label><Form.Control type="number" value={form.minutes} onChange={(e)=>setForm({...form,minutes:e.target.value})}/></Form.Group></Col>
              <Col md={4}><Form.Group className="mb-2"><Form.Label>Distance (km)</Form.Label><Form.Control type="number" value={form.distanceKm} onChange={(e)=>setForm({...form,distanceKm:e.target.value})}/></Form.Group></Col>
              <Col md={4}><Form.Group className="mb-2"><Form.Label>Steps (optional)</Form.Label><Form.Control type="number" value={form.steps} onChange={(e)=>setForm({...form,steps:e.target.value})}/></Form.Group></Col>
            </Row>
            <Row>
              <Col md={6}><Form.Group className="mb-2"><Form.Label>Intensity</Form.Label><Form.Select value={form.intensity} onChange={(e)=>setForm({...form,intensity:e.target.value})}><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option></Form.Select></Form.Group></Col>
              <Col md={6}><Form.Group className="mb-2"><Form.Label>Date</Form.Label><Form.Control type="date" value={form.date} onChange={(e)=>setForm({...form,date:e.target.value})}/></Form.Group></Col>
            </Row>
            <Form.Group className="mb-2"><Form.Label>Calories (manual override)</Form.Label><Form.Control type="number" placeholder="Leave blank to auto-calc" value={form.caloriesManual} onChange={(e)=>setForm({...form,caloriesManual:e.target.value})}/><div className="small text-muted mt-1">Auto-calculated if blank</div></Form.Group>
            <Form.Group className="mb-2"><Form.Label>Notes</Form.Label><Form.Control as="textarea" rows={2} value={form.notes} onChange={(e)=>setForm({...form,notes:e.target.value})}/></Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={()=>setShowModal(false)}>Cancel</Button>
          <Button variant="success" onClick={saveActivity}>{editIndex!==null?"Save":"Add"}</Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}
