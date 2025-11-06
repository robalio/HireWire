import { useNavigate } from "react-router-dom";
import UserDetails from "../components/UserDetails";

function AccountPage({ user }) {
  const navigate = useNavigate();

  // returning to login page
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  // go back to the job board
  const handleBack = () => {
    navigate("/jobs");
  };

  if (!user) {
    return <h2>Please log in first</h2>;
  }

  return (
    <div
      style={{
        textAlign: "center",
        marginTop: "40px",
        fontFamily: "Arial",
      }}
    >
      <h1>Welcome, {user.first_name || user.username}!</h1>

      <div style={{ margin: "30px auto", display: "inline-block" }}>
        <UserDetails user={user} />
      </div>

      <div style={{ marginTop: "20px", display: "flex", justifyContent: "center", gap: "10px" }}>
        <button
          onClick={handleBack}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "8px",
          }}
        >
          Back
        </button>

        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
            backgroundColor: "#ff5c5c",
            color: "white",
            border: "none",
            borderRadius: "8px",
          }}
        >
          Log Out
        </button>
      </div>
    </div>
  );
}

export default AccountPage;
