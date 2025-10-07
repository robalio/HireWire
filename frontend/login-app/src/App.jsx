import { useState } from 'react'
import './App.css'
import Login from "./Login";
import Signup from "./Signup";

function App() {
  const [screen, setScreen] = useState("login"); // "login", "loggedIn", "signup"

  return (
    <div style={{ textAlign: "center", marginTop: "100px", fontFamily: "Arial" }}>
      {screen === "login" && <Login onLogin={() => setScreen("loggedIn")} onSignup={() => setScreen("signup")} />}
      {screen === "loggedIn" && (
        <div>
          <h1>You are logged in ✅</h1>
          <button onClick={() => setScreen("login")}>Log out</button>
        </div>
      )}
      {screen === "signup" && <Signup onBack={() => setScreen("login")} />}
    </div>
  );
}

export default App;


