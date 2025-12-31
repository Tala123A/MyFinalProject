import React, { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./AuthModal.css";

export default function AuthModal({ show, handleClose, redirectTo = "/" }) {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();

  const toggleForm = () => setIsLogin(!isLogin);

  const handleSubmit = (e) => {
    e.preventDefault();

  
    localStorage.setItem("loggedIn", "true");

    
    alert(`${isLogin ? "Logged in" : "Signed up"} successfully!`);

    
    handleClose();

 
    navigate(redirectTo);
  };

  return (
    <Modal show={show} onHide={handleClose} centered animation={true}>
      <Modal.Header closeButton>
        <Modal.Title>{isLogin ? "Login" : "Sign Up"}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="fade-in-auth">
        <Form onSubmit={handleSubmit}>
          {!isLogin && (
            <Form.Group className="mb-3" controlId="signupName">
              <Form.Label>Full Name</Form.Label>
              <Form.Control type="text" placeholder="Enter your name" required />
            </Form.Group>
          )}
          <Form.Group className="mb-3" controlId="authEmail">
            <Form.Label>Email address</Form.Label>
            <Form.Control type="email" placeholder="Enter email" required />
          </Form.Group>
          <Form.Group className="mb-3" controlId="authPassword">
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" placeholder="Password" required />
          </Form.Group>
          {!isLogin && (
            <Form.Group className="mb-3" controlId="signupConfirmPassword">
              <Form.Label>Confirm Password</Form.Label>
              <Form.Control type="password" placeholder="Confirm Password" required />
            </Form.Group>
          )}

          <Button variant="mint" type="submit" className="w-100 mb-2">
            {isLogin ? "Login" : "Sign Up"}
          </Button>
        </Form>
        <div className="text-center mt-2">
          <span>
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <Button variant="link" onClick={toggleForm}>
              {isLogin ? "Sign Up" : "Login"}
            </Button>
          </span>
        </div>
      </Modal.Body>
    </Modal>
  );
}
