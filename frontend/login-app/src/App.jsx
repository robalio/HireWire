import { useState, useEffect } from "react";
import "./App.css";

// import the two page components
import Login from "./Login";
import Signup from "./Signup";
import UserDetails from "./UserDetails";

import { pingBackend, signupUser } from "./services/ApiClient";

function App() {
  const [screen, setScreen] = useState("login"); // keeps track of which screen we are showing (login, loggedin, signup)
  // no on-screen backend status; log ping result instead
  const [currentUser, setCurrentUser] = useState(null);


  // log ping result once (debug only)
  useEffect(() => {
    pingBackend()
      .then((data) => console.log("Ping:", data))
      .catch((err) => console.error("Ping failed:", err));
  }, []);


  // create account via real backend
  const handleAddUser = async (newUser) => {
    try {
      await signupUser(newUser);
      alert("Account created, please log in");
      setScreen("login");
    } catch (error) {
      console.error("Signup error:", error);
      alert(error.message || "Failed to create account");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "100px", fontFamily: "Arial" }}>
      {screen === "login" && (
        <Login
          onLogin={(user) => {
            setCurrentUser(user);
            setScreen("loggedIn");
          }}
          onSignup={() => setScreen("signup")}
        />
      )}
      {screen === "loggedIn" && (
        <div>
          <h1>You are logged in ✅</h1>
          <UserDetails user={currentUser} />
          <div style={{ marginTop: "20px" }}>
            <button onClick={() => { setCurrentUser(null); setScreen("login"); }}>Log out</button>
          </div>
        </div>
      )}
      {screen === "signup" && (
        <Signup
          onBack={() => setScreen("login")}
          onSignup={handleAddUser} // call through service
        />
      )}
    </div>
  );
}

export default App;
