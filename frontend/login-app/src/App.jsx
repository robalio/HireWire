import { useState, useEffect } from "react";
import "./App.css";

// import the two page components
import Login from "./Login";
import Signup from "./Signup";

// import the “mock backend” functions (these simulate database for now)
import { getAllUsers } from "./services/UserService";

import { pingBackend, createApplicant } from "./services/ApiClient"; // NEW

function App() {
  const [screen, setScreen] = useState("login"); // keeps track of which screen we are showing (login, loggedin, signup)
  const [users, setUsers] = useState([]); // stores all registered users (for now this comes from the fake database)
  const [backendStatus, setBackendStatus] = useState("Checking backend..."); // state to check backend connection


  // test the real backend connection at startup
  useEffect(() => {
    pingBackend()
      .then(() => setBackendStatus("✅ Backend OK"))
      .catch(() => setBackendStatus("❌ Backend not reachable"));
  }, []);

  // load sample users (mimics fetching from backend)
  useEffect(() => {
    getAllUsers().then(setUsers);
  }, []);

  //NEW
  useEffect(() => {
    pingBackend()
      .then((data) => console.log("Ping:", data))
      .catch((err) => console.error("Ping failed:", err));
  }, []);


  // create applicant via real backend
  const handleAddUser = async (newUser) => {
    try {
      const created = await createApplicant(newUser);
      // optionally keep local list for display/demo
      setUsers((prev) => [...prev, created]);
      alert("Account created, please log in");
      setScreen("login");
    } catch (error) {
      console.error("Signup error:", error);
      alert(error.message || "Failed to create account");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px", fontFamily: "Arial" }}>
      {/* 👉 NEW: Display backend connection status */}
      <p style={{ color: backendStatus.startsWith("✅") ? "green" : "red" }}>
        {backendStatus}
      </p>

      {screen === "login" && (
        <Login
          users={users}
          onLogin={() => setScreen("loggedIn")}
          onSignup={() => setScreen("signup")}
        />
      )}
      {screen === "loggedIn" && (
        <div>
          <h1>You are logged in ✅</h1>
          <button onClick={() => setScreen("login")}>Log out</button>
        </div>
      )}
      {screen === "signup" && (
        <Signup
          users={users}
          onBack={() => setScreen("login")}
          onSignup={handleAddUser} // call through service
        />
      )}
    </div>
  );
}

export default App;
