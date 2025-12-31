import React, { useState } from "react";
import { Container, Row, Col, Card, Form, Button, ProgressBar } from "react-bootstrap";
import "./Onboarding.css";

// Step 1: Name input
function StepOne({ formData, handleChange }) {
return (
<Form.Group className="mb-3">
<Form.Label>Name</Form.Label>
<Form.Control
type="text"
name="name"
value={formData.name}
onChange={handleChange}
required
/>
</Form.Group>
);
}

// Step 2: Age, Weight, Height
function StepTwo({ formData, handleChange }) {
return ( <Row> <Col md={4}>
<Form.Group className="mb-3">
<Form.Label>Age</Form.Label>
<Form.Control
type="number"
name="age"
value={formData.age}
onChange={handleChange}
min={1}
required
/>
</Form.Group> </Col> <Col md={4}>
<Form.Group className="mb-3">
<Form.Label>Weight (kg)</Form.Label>
<Form.Control
type="number"
name="weight"
value={formData.weight}
onChange={handleChange}
min={1}
required
/>
</Form.Group> </Col> <Col md={4}>
<Form.Group className="mb-3">
<Form.Label>Height (cm)</Form.Label>
<Form.Control
type="number"
name="height"
value={formData.height}
onChange={handleChange}
min={1}
required
/>
</Form.Group> </Col> </Row>
);
}

// Step 3: Gender, Activity, Goal
function StepThree({ formData, handleChange }) {
return (
<>
<Form.Group className="mb-3">
<Form.Label>Gender</Form.Label>
<Form.Select name="gender" value={formData.gender} onChange={handleChange}> <option value="male">Male</option> <option value="female">Female</option>
</Form.Select>
</Form.Group>

```
  <Form.Group className="mb-3">
    <Form.Label>Activity Level</Form.Label>
    <Form.Select name="activity" value={formData.activity} onChange={handleChange}>
      <option value="sedentary">Sedentary</option>
      <option value="light">Light</option>
      <option value="moderate">Moderate</option>
      <option value="active">Active</option>
    </Form.Select>
  </Form.Group>

  <Form.Group className="mb-3">
    <Form.Label>Goal</Form.Label>
    <Form.Select name="goal" value={formData.goal} onChange={handleChange}>
      <option value="maintain">Maintain Weight</option>
      <option value="lose">Lose Weight</option>
      <option value="gain">Gain Weight</option>
    </Form.Select>
  </Form.Group>
</>


);
}

// Results Display
function Results({ results, onRestart }) {
return ( <div className="mt-4 text-center"> <h4>Your Daily Needs</h4> <p>Calories: {results.calories} kcal/day</p> <p>Water Intake: {results.water} L/day</p> <Button className="btn-mint" onClick={onRestart}>Start Over</Button> </div>
);
}

// Main Onboarding Component
export default function Onboarding() {
const [step, setStep] = useState(1);
const [formData, setFormData] = useState({
name: "",
age: "",
gender: "male",
weight: "",
height: "",
activity: "sedentary",
goal: "maintain",
});
const [results, setResults] = useState(null);

const handleChange = (e) => {
const { name, value } = e.target;
setFormData({ ...formData, [name]: value });
};

const calculateNeeds = () => {
const weight = parseFloat(formData.weight);
const height = parseFloat(formData.height);
const age = parseInt(formData.age);
if (!weight || !height || !age) return;


let bmr =
  formData.gender === "male"
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161;

const multipliers = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725 };
let calories = bmr * multipliers[formData.activity];

if (formData.goal === "lose") calories -= 500;
if (formData.goal === "gain") calories += 500;

const water = weight * 0.033;

const calculated = {
  calories: Math.round(calories),
  water: water.toFixed(1),
};

setResults(calculated);
localStorage.setItem("healthProfile", JSON.stringify(calculated));


};

const nextStep = () => setStep(step + 1);
const prevStep = () => setStep(step - 1);
const progress = (step / 3) * 100;

const handleRestart = () => {
setStep(1);
setResults(null);
setFormData({
name: "",
age: "",
gender: "male",
weight: "",
height: "",
activity: "sedentary",
goal: "maintain",
});
};

return ( <Container className="onboarding-container py-5"> <Row className="justify-content-center"> <Col md={8}> <Card className="onboarding-card shadow-sm p-4"> <h2 className="mb-4 text-center">Personalize Your Plan</h2> <ProgressBar now={progress} className="mb-4" />


        {!results ? (
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              step === 3 ? calculateNeeds() : nextStep();
            }}
          >
            {step === 1 && <StepOne formData={formData} handleChange={handleChange} />}
            {step === 2 && <StepTwo formData={formData} handleChange={handleChange} />}
            {step === 3 && <StepThree formData={formData} handleChange={handleChange} />}

            <div className="d-flex justify-content-between mt-3">
              {step > 1 && <Button className="btn-mint" onClick={prevStep}>Previous</Button>}
              <Button className="btn-mint" type="submit">{step === 3 ? "Finish" : "Next"}</Button>
            </div>
          </Form>
        ) : (
          <Results results={results} onRestart={handleRestart} />
        )}
      </Card>
    </Col>
  </Row>
</Container>


);
}
