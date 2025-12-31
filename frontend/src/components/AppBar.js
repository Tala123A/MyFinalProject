import React from "react";
import { Navbar, Container } from "react-bootstrap";

export default function AppBar({ title }) {
  return (
    <Navbar bg="light" className="shadow-sm">
      <Container>
        <Navbar.Brand style={{ fontWeight: "bold", color: "#2eccb0" }}>
          {title}
        </Navbar.Brand>
      </Container>
    </Navbar>
  );
}
