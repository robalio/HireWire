import { useState } from "react";
import logo from "./assets/logo.png";

function Login({ onLogin, onSignup, users }) {
  const [username, setUsername] = useState("");

  const handleLoginClick = () => {
    if (!username) {
      alert("Please enter your username");
      return;
    }

    // check only username (no password)
    const user = users.find((u) => u.username === username);

    if (user) {
      onLogin();
    } else {
      alert("Account not found.");
    }
  };

  return (
    <div>
      <img src={logo} alt="Logo" width="250" />
      <h1>Welcome to HireWire</h1>

      <div style={{ margin: "20px" }}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{
            padding: "10px",
            marginBottom: "10px",
            width: "200px",
          }}
        />
      </div>

      <button
        onClick={handleLoginClick}
        style={{
          padding: "10px 20px",
          marginRight: "10px",
          cursor: "pointer",
        }}
      >
        Log In
      </button>

      <button
        onClick={onSignup}
        style={{
          padding: "10px 20px",
          cursor: "pointer",
        }}
      >
        Sign Up
      </button>
    </div>
  );
}

export default Login;
