import { useState } from "react";

function Signup({ onSignup, onBack }) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");

  const handleSignup = () => {
    if (!firstName || !lastName || !username) {
      alert("Please fill in all fields");
      return;
    }

    const newUser = { firstName, lastName, username };
    onSignup(newUser); // pass up to App
  };

  return (
    <div>
      <h1>Create Your Account</h1>
      <div style={{ margin: "20px" }}>
        <input
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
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
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          style={{ padding: "10px", width: "220px" }}
        />
      </div>

      <button
        onClick={handleSignup}
        style={{
          padding: "10px 20px",
          marginRight: "10px",
          cursor: "pointer",
        }}
      >
        Sign Up
      </button>

      <button
        onClick={onBack}
        style={{ padding: "10px 20px", cursor: "pointer" }}
      >
        Back to Login
      </button>
    </div>
  );
}

export default Signup;
