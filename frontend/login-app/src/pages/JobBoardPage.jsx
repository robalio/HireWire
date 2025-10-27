import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JobBoardPage({ user }) {
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // temporary mock data ... replace with real fetch("/api/jobs") later
    setJobs([
      { id: 1, title: "Software Engineer Intern", company: "Acme", location: "Remote" },
      { id: 2, title: "Data Analyst", company: "Globex", location: "Madison, WI" },
    ]);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleAccountInfo = () => {
    navigate("/account"); // navigates to AccountPage (which shows UserDetails)
  };

  return (
    <div
      style={{
        textAlign: "center",
        marginTop: "60px",
        fontFamily: "Arial",
        color: "white",
        paddingTop: "40px",
      }}
    >
      <h1>Job Board</h1>

      <div
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          display: "flex",
          gap: "10px",
        }}
      >
        <button
          onClick={handleAccountInfo}
          style={{
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "8px",
            padding: "8px 16px",
            cursor: "pointer",
          }}
        >
          Account Info
        </button>

        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "#ff5c5c",
            color: "white",
            border: "none",
            borderRadius: "8px",
            padding: "8px 16px",
            cursor: "pointer",
          }}
        >
          Log Out
        </button>
      </div>

      {jobs.length === 0 ? (
        <p>No jobs yet.</p>
      ) : (
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            marginTop: "40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          {jobs.map((j) => (
            <li
              key={j.id}
              style={{
                border: "1px solid #ddd",
                padding: "12px 20px",
                width: "min(90%, 500px)",
                borderRadius: "6px",
                background: "#1e1e1e",
                textAlign: "left",
              }}
            >
              <strong>{j.title}</strong> — {j.company} · {j.location}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
