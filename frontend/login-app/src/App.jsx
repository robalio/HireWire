import { useState, useEffect } from "react";
import "./App.css";

// import the two page components
import Login from "./Login";
import Signup from "./Signup";

// import the “mock backend” functions (these simulate database for now)
import { getAllUsers, addUser } from "./services/UserService";

import { pingBackend } from "./services/ApiClient"; // NEW

function App() {
  const [screen, setScreen] = useState("login"); // keeps track of which screen we are showing (login, loggedin, signup)
  const [users, setUsers] = useState([]); // stores all registered users (for now this comes from the fake database)
  const [backendStatus, setBackendStatus] = useState("Checking backend..."); // state to check backend connection


  // test the real backend connection at startup
  useEffect(() => {
    fetch("/api/test") // goes through Vite proxy  (backend:8080/api/test)
      .then((res) => res.json())
      .then((data) => setBackendStatus(`✅ Backend: ${data.message}`))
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


  // add new user via service (mimics POST to backend)
  const handleAddUser = async (newUser) => {
    try {
      const created = await addUser(newUser);
      setUsers((prev) => [...prev, created]);
      alert("Account created, please log in");
      setScreen("login");
    } catch (error) {
      alert(error.message);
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
