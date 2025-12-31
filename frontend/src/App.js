import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import Water from "./pages/Water";
import Meals from "./pages/Meals";
import ActivityLog from "./pages/ActivityLog";
import Onboarding from "./pages/Onboarding";
import AuthModal from "./components/AuthModal";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

function App() {
  const [showAuth, setShowAuth] = React.useState(false);

  React.useEffect(() => {
    const hasVisited = localStorage.getItem("hasVisited");
    if (!hasVisited) {
      setShowAuth(true);
      localStorage.setItem("hasVisited", "true");
    }
  }, []);

  const handleCloseAuth = () => setShowAuth(false);

  return (
    <Router>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <AuthModal show={showAuth} handleClose={handleCloseAuth} redirectTo="/" />

        <div className="flex-grow-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/water" element={<Water />} />
            <Route path="/meals" element={<Meals />} />
            <Route path="/activity" element={<ActivityLog />} />
            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/login" element={<Login />} />
<Route path="/signup" element={<Signup />} />

          </Routes>
        </div>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
