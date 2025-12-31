import React from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-success">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">HealthTrack</Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto align-items-center">

            <li className="nav-item">
              <Link className="nav-link" to="/">Home</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/about">About</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/dashboard">Dashboard</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/water">Water</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/meals">Meals</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/activity">Activity</Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/onboarding">Take Test</Link>
            </li>

            {/* 🔐 LOGIN ICON */}
            <li className="nav-item ms-3">
              <Link className="nav-link icon-link" to="/login" title="Login">
                <i className="bi bi-box-arrow-in-right fs-5"></i>
              </Link>
            </li>

            {/* 📝 SIGN UP ICON */}
            <li className="nav-item">
              <Link className="nav-link icon-link" to="/signup" title="Sign Up">
                <i className="bi bi-person-plus fs-5"></i>
              </Link>
            </li>

          </ul>
        </div>
      </div>
    </nav>
  );
}
