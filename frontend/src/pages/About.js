import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card } from "react-bootstrap";
import "./About.css";

export default function About() {
const [fadeIn, setFadeIn] = useState(false);

useEffect(() => {

const timer = setTimeout(() => setFadeIn(true), 100);
return () => clearTimeout(timer);
}, []);

const fadeStyle = {
opacity: fadeIn ? 1 : 0,
transition: "opacity 1s ease-in",
};

return (
<div className="about-page" style={{ paddingTop: "2rem", paddingBottom: "2rem" }}> <div style={fadeStyle} className="text-center mb-5"> <h1>About HealthTrack</h1> <p>Empowering you to live healthier every day</p> </div>


  <Container>
    <Row className="mb-5 align-items-center">
      <Col md={6} style={fadeStyle}>
        <h2>Our Mission</h2>
        <p>
          HealthTrack helps you monitor your daily habits, improve your wellness,
          and stay motivated. We combine simplicity, clean design, and powerful
          tracking tools to make healthy living easier for everyone.
        </p>
      </Col>

      <Col md={6} style={fadeStyle}>
        <img
          src="https://images.pexels.com/photos/669577/pexels-photo-669577.jpeg"
          alt="Wellness"
          className="img-fluid rounded shadow"
        />
      </Col>
    </Row>

    <Row>
      <Col md={4} sm={12} className="mb-4" style={fadeStyle}>
        <Card className="h-100 shadow-sm">
          <Card.Body>
            <Card.Title>Track Activities</Card.Title>
            <Card.Text>
              Monitor workouts, steps, and daily movement to maintain an active lifestyle.
            </Card.Text>
          </Card.Body>
        </Card>
      </Col>

      <Col md={4} sm={12} className="mb-4" style={fadeStyle}>
        <Card className="h-100 shadow-sm">
          <Card.Body>
            <Card.Title>Healthy Nutrition</Card.Title>
            <Card.Text>
              Log meals, track calories, and make smart nutrition choices that suit your goals.
            </Card.Text>
          </Card.Body>
        </Card>
      </Col>

      <Col md={4} sm={12} className="mb-4" style={fadeStyle}>
        <Card className="h-100 shadow-sm">
          <Card.Body>
            <Card.Title>Stay Hydrated</Card.Title>
            <Card.Text>
              Track your daily water intake and keep your body hydrated for better performance.
            </Card.Text>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  </Container>
</div>


);
}
