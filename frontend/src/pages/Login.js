import React, { useState } from "react";
import { Form, Button, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
      return;
    }

    // Save user info
    localStorage.setItem("userId", data.id);
    localStorage.setItem("userName", data.name);

    // Redirect to homepage
    navigate("/");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #e8f8f1, #d2f1e3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Card
        className="p-4"
        style={{
          maxWidth: "400px",
          width: "100%",
          borderRadius: "14px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        <h3 className="text-center mb-3" style={{ color: "#1f7a63" }}>
          Login
        </h3>

        {error && <p className="text-danger text-center">{error}</p>}

        <Form onSubmit={handleLogin}>
          <Form.Control
            className="mb-3"
            placeholder="Email"
            type="email"
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Form.Control
            className="mb-4"
            placeholder="Password"
            type="password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            className="w-100"
            style={{
              backgroundColor: "#3bd7a6",
              borderColor: "#3bd7a6",
              fontWeight: "600",
              padding: "10px",
            }}
          >
            Login
          </Button>
        </Form>
      </Card>
    </div>
  );
}
