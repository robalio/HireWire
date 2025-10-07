import { useState } from "react";
import logo from "./assets/logo.png";

function Login({ onLogin, onSignup }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // sample registered accounts
  const registeredUsers = [
    { username: "admin", password: "1234" },
    { username: "test", password: "password" }
  ];

  const handleLoginClick = () => {
    if (!username || !password) {
      alert("Please enter all fields");
      return;
    }

    // checking credentials
    const user = registeredUsers.find(
      (u) => u.username === username && u.password === password
    );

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
          style={{ padding: "10px", marginBottom: "10px", width: "200px" }}
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: "10px", width: "200px" }}
        />
      </div>

      <button
        onClick={handleLoginClick}
        style={{ padding: "10px 20px", marginRight: "10px", cursor: "pointer" }}
      >
        Log In
      </button>

      <button
        onClick={onSignup}
        style={{ padding: "10px 20px", cursor: "pointer" }}
      >
        Sign Up
      </button>
    </div>
  );
}

export default Login;
