import { useState } from "react";
import logo from "./assets/logo.png";
import { loginUser } from "./services/ApiClient";

function Login({ onLogin, onSignup }) {
  const [username, setUsername] = useState("");

  const handleLoginClick = async () => {
    if (!username) {
      alert("Please enter your username");
      return;
    }

    try {
      // calls the real backend, not the mock/placeholder
      const response = await loginUser({ username });

      console.log("Login response:", response); // helps us debug

      if (response.success) {
        onLogin(response.user); // pass user up
      } else {
        alert(response.message || "User not found");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Error connecting to backend.");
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
