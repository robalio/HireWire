import { useState, useEffect } from "react";
import "./App.css";

// import the page components
import Login from "./Login";
import Signup from "./Signup";
import UserDetails from "./UserDetails";

import { pingBackend, signupUser } from "./services/ApiClient"; // pulls helper functions

function App() {
  const [screen, setScreen] = useState("login"); // keeps track of which screen we are showing (login, loggedin, signup)
  // no on-screen backend status anymore; log ping result instead (in console)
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
      //await signupUser(newUser);
      const result = await signupUser(newUser); // signUpUser attempt is stored in result.

      //Calls for 409 message if username/email is taken and returns early
      if (!result.success) {
        alert(result.message);
        return;
      }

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
          onLogin={(user) => { // when user successfully logs in we store the info in currentUser & switch the screen to "loggedIn"
            setCurrentUser(user);
            setScreen("loggedIn");
          }}
          onSignup={() => setScreen("signup")} // if signup button is clicked, then switch pages
        />
      )}
      {screen === "loggedIn" && ( // if screen state is loggedIn then we display confirmation message & user’s details
        <div>
          <h1>You are logged in ✅</h1>
          <UserDetails user={currentUser} />
          <div style={{ marginTop: "20px" }}>
            <button onClick={() => { setCurrentUser(null); setScreen("login"); }}>Log out</button> {/* When log out button is clicked we clear curr user info & return to login screen*/}
          </div>
        </div>
      )}
      {screen === "signup" && (
        <Signup
          onBack={() => setScreen("login")} //"back" button takes bus back to login screen
          onSignup={handleAddUser} // triggers signupUser() from ApiClient.js, which then sends the user’s info to the backend (/api/signup) to create a new account

        />
      )}
    </div>
  );
}

export default App;
