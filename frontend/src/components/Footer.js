import React from "react";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="bg-success text-white text-center py-3 mt-auto">
      <div className="container">
        <p className="mb-1">&copy; {new Date().getFullYear()} HealthTrack</p>
        <p className="small mb-0">All rights reserved</p>
      </div>
    </footer>
  );
}
