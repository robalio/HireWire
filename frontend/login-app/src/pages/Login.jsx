import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import { loginUser } from "../services/ApiClient"; // imports func that sends login request to backend

function Login({ onLogin }) {
  const [username, setUsername] = useState(""); // state variables store the user’s input values as they type
  const [password, setPassword] = useState(""); // state variables store the user’s input values as they type

  const navigate = useNavigate();

  const handleLoginClick = async () => {   // runs when user clicks "Log In" button
    if (!username || !password) { // username and password field cant be empty
      alert("Please enter your username and password.");
      return;
    }

    try {
      // sends username to backend through ApiClient.js ... the 'credentials' variable in ApiClient refers to this object { username }
      const response = await loginUser({ username, password }); // calls the /api/login endpoint

      console.log("Login response:", response); // prints backend response in console for debugging

      if (response.success) {
        onLogin(response.user, response.password); // send user data up to App.jsx, password added ra
        navigate("/jobs");
      } else {
        alert(response.message || "Username or password incorrect");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Error connecting to backend."); // if something goes wrong with the API we alert the user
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
          onChange={(e) => setUsername(e.target.value)} // updates username state as user types
          style={{
            padding: "10px",
            marginBottom: "10px",
            width: "200px",
          }}
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)} // updates password state as user types
          style={{
            padding: "10px",
            marginBottom: "10px",
            width: "200px",
          }}
        />

      </div>

      <button
        onClick={handleLoginClick} // checks if a username was entered, then sends it to the backend to log in (func is above)
        style={{
          padding: "10px 20px",
          marginRight: "10px",
          cursor: "pointer",
        }}
      >
        Log In
      </button>

      <button
        onClick={() => navigate("/signup")} // switches screen to signup 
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
