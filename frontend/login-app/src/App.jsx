import { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; // React Router lets us switch between actual pages (URLs) instead of manually toggling screens

// import the page components
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import UserDetails from "./components/UserDetails";
import AccountPage from "./pages/AccountPage";
import JobBoardPage from "./pages/JobBoardPage";
import JobDetailsPage from "./pages/JobDetailsPage";
import SavedJobsPage from "./pages/SavedJobsPage";
import { pingBackend, signupUser } from "./services/ApiClient"; // pulls helper functions

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem("user");
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch (err) {
      console.warn("Failed to parse saved user from localStorage", err);
      return null;
    }
  });   // stores info about whoever is currently logged in (starts empty)

  // when the app first loads, check if backend is reachable (for debugging only)
  useEffect(() => {
    pingBackend()
      .then((data) => console.log("Ping:", data))
      .catch((err) => console.error("Ping failed:", err));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    if (currentUser) {
      window.localStorage.setItem("user", JSON.stringify(currentUser));
    } else {
      window.localStorage.removeItem("user");
    }
  }, [currentUser]);


  // function that runs when a new user signs up
  const handleAddUser = async (newUser) => {
    try {
      const result = await signupUser(newUser); // sends signup request to backend
      if (!result.success) { //Calls for 409 message if signupUser attempt failed
        alert(result.message);
        return;
      }

      alert("Account created, please log in");
    } catch (error) {
      console.error("Signup error:", error);
      alert(error.message || "Failed to create account");
    }
  };

  return (
    // router wraps the whole app ... allows navigation between pages like /, /signup, /account
    <Router>
      <div style={{ textAlign: "center", marginTop: "100px", fontFamily: "Arial" }}>
        <Routes>
          <Route
            path="/"
            element={
              <Login
                onLogin={(user) => setCurrentUser(user)} // stores user info after successful login
              />
            }
          />
          <Route
            path="/signup"
            element={
              <Signup
                onSignup={(user) => handleAddUser(user)} // handles signup logic
              />
            }
          />
          <Route
            path="/account"
            element={
              currentUser ? (
                <AccountPage user={currentUser} setUser={setCurrentUser} />
              ) : (
                <h2>Please log in first</h2>
              )
            }
          />
          <Route
            path="/jobs"
            element={
              <JobBoardPage
                user={currentUser}
                onLogout={() => setCurrentUser(null)}
              />
            }
          />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          <Route path="/saved" element={<SavedJobsPage />} />

        </Routes>
      </div>
    </Router>
  );
}

export default App;
