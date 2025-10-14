import { useState, useEffect } from "react";
import "./App.css";

// import the two page components
import Login from "./Login";
import Signup from "./Signup";

// import the “mock backend” functions (these simulate database for now)
import { getAllUsers, addUser } from "./services/UserService";

function App() {
  const [screen, setScreen] = useState("login"); // keeps track of which screen we are showing (login, loggedin, signup)
  const [users, setUsers] = useState([]); // stores all registered users (for now this comes from the fake database)


  // load sample users (mimics fetching from backend)
  useEffect(() => {
    getAllUsers().then(setUsers);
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
