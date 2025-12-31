import { Carousel, Button, Container, Row, Col, Card } from "react-bootstrap";
import React from "react";
import { useNavigate } from "react-router-dom";
import fitnessImg from "../assets/images/fitness.jpg";
import hydrationImg from "../assets/images/hydration.avif";
import foodImg from "../assets/images/real-food-pyramid-assortment.avif";
import { Fade, Slide } from "react-awesome-reveal";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate(); 

  const handleTakeTest = () => {
    navigate("/onboarding"); 
  };

  return (
    <>
      
      <Carousel fade>
        <Carousel.Item>
          <img
            className="d-block w-100"
            src={fitnessImg}
            alt="Fitness"
            style={{ maxHeight: "600px", objectFit: "cover" }}
          />
          <Carousel.Caption className="hero-caption">
            <Fade direction="up">
              <h1 className="display-4 fw-bold">Track Your Wellness</h1>
              <p>Stay healthy and achieve your fitness goals with HealthTrack.</p>
            </Fade>
          </Carousel.Caption>
        </Carousel.Item>

        <Carousel.Item>
          <img
            className="d-block w-100"
            src={hydrationImg}
            alt="Hydration"
            style={{ maxHeight: "600px", objectFit: "cover" }}
          />
          <Carousel.Caption className="hero-caption">
            <Fade direction="up">
              <h1 className="display-4 fw-bold">Stay Hydrated</h1>
              <p>Monitor your daily water intake and improve your wellness.</p>
            </Fade>
          </Carousel.Caption>
        </Carousel.Item>

        <Carousel.Item>
          <img
            className="d-block w-100"
            src={foodImg}
            alt="Nutrition"
            style={{ maxHeight: "600px", objectFit: "cover" }}
          />
          <Carousel.Caption className="hero-caption">
            <Fade direction="up">
              <h1 className="display-4 fw-bold">Healthy Nutrition</h1>
              <p>Track your meals and follow a balanced diet for better health.</p>
            </Fade>
          </Carousel.Caption>
        </Carousel.Item>
      </Carousel>

    
      <Container className="py-5">
        <h2 className="text-center mb-4">Features</h2>
        <Row className="text-center">
          <Col lg={4} md={6} sm={12} className="mb-4">
            <Slide direction="left">
              <Card className="shadow h-100 feature-card">
                <Card.Body>
                  <Card.Title>Water Intake</Card.Title>
                  <Card.Text>
                    Log your daily water consumption and stay hydrated.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Slide>
          </Col>

          <Col lg={4} md={6} sm={12} className="mb-4">
            <Slide direction="up">
              <Card className="shadow h-100 feature-card">
                <Card.Body>
                  <Card.Title>Meals</Card.Title>
                  <Card.Text>
                    Keep track of your meals, calories, and nutrition easily.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Slide>
          </Col>

          <Col lg={4} md={12} sm={12} className="mb-4">
            <Slide direction="right">
              <Card className="shadow h-100 feature-card">
                <Card.Body>
                  <Card.Title>Activity</Card.Title>
                  <Card.Text>
                    Record your daily activities and exercises to stay fit.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Slide>
          </Col>
        </Row>
      </Container>

    
      <Container className="text-center py-5 bg-light rounded">
        <h2 className="mb-4">Your Progress in Numbers</h2>
        <Row>
          <Col md={4} sm={12} className="mb-4">
            <Fade>
              <h3>💧 8 Glasses</h3>
              <p>Average daily water intake</p>
            </Fade>
          </Col>
          <Col md={4} sm={12} className="mb-4">
            <Fade>
              <h3>🥗 3 Meals</h3>
              <p>Tracked every day</p>
            </Fade>
          </Col>
          <Col md={4} sm={12} className="mb-4">
            <Fade>
              <h3>🏃 5000 Steps</h3>
              <p>Average daily activity</p>
            </Fade>
          </Col>
        </Row>
      </Container>

     
      <Container className="text-center py-5">
        <Fade>
          <h2 className="mb-3">Ready to Start Your Wellness Journey?</h2>
          <Button
            variant="success"
            size="lg"
            className="cta-button"
            onClick={handleTakeTest} // <-- use navigate
          >
            Take Test Now!
          </Button>
        </Fade>
      </Container>
    </>
  );
}
