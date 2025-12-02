import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Signup({ onSignup }) {
  // state variables store the user’s input values as they type
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  // called when user hits "Sign Up" button (at the bottom of the signup screen)
  const handleSignup = async () => { // made it async so we can wait for onSignup to complete
    if (!firstName || !lastName || !email || !username || !password) {
      alert("Please fill in all fields"); // alerts user if all necessary info is not input
      return;
    }

    const newUser = { firstName, lastName, email, username, password }; // object to hold user iput values
    onSignup(newUser); // pass up to App (which passes it to the backend to be saved)
  };

  return (
    <div>
      <h1>Create Your Account</h1>
      <div style={{ margin: "20px" }}>
        <input
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)} // updates state whenever the user types
          style={{ padding: "10px", marginBottom: "10px", width: "220px" }}
        />
        <br />
        <input
          type="text"
          placeholder="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          style={{ padding: "10px", marginBottom: "10px", width: "220px" }}
        />
        <br />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ padding: "10px", marginBottom: "10px", width: "220px" }}
        />
        <br />
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ padding: "10px", marginBottom: "10px", width: "220px" }}
        />
        <br />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ padding: "10px", width: "220px" }}
        />
      </div>

      <button
        onClick={handleSignup} // hiting this button calls handleSignup() (above) to process user input
        style={{
          padding: "10px 20px",
          marginRight: "10px",
          cursor: "pointer",
        }}
      >
        Sign Up
      </button>

      <button
        onClick={() => navigate("/")}
        style={{ padding: "10px 20px", cursor: "pointer" }}
      >
        Back to Login
      </button>
    </div>
  );
}

export default Signup;
