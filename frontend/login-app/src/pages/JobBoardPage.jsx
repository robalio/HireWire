import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JobBoardPage({ user }) {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    async function fetchJobs() {
      try {
        const res = await fetch("/api/jobs");
        if (!res.ok) {
          throw new Error(`Failed to load jobs: ${res.status}`);
        }
        const data = await res.json();
        if (isMounted) setJobs(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        if (isMounted) setJobs([]);
      }
    }
    fetchJobs();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleAccountInfo = () => {
    navigate("/account");
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0, // fills the viewport, no borders
        display: "flex",
        backgroundColor: "#121212",
        color: "white",
        fontFamily: "Arial, sans-serif",
        overflow: "hidden", // prevent page-level scroll
        margin: 0,
        padding: 0,
      }}
    >
      {/* Sidebar (fixed, non-scrollable) */}
      <aside
        style={{
          width: "260px",
          backgroundColor: "#1b1b1b",
          padding: "24px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "flex-start",
          boxSizing: "border-box",
          flexShrink: 0,
        }}
      >
        <h2 style={{ marginBottom: "24px", textAlign: "center", width: "100%" }}>Menu</h2>

        <button
          onClick={handleAccountInfo}
          style={{
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "8px",
            padding: "10px 20px",
            cursor: "pointer",
            marginBottom: "10px",
            width: "100%",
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
            padding: "10px 20px",
            cursor: "pointer",
            marginBottom: "20px",
            width: "100%",
          }}
        >
          Log Out
        </button>

        <h3 style={{ fontSize: "1.1rem", marginBottom: "8px" }}>Filters</h3>
        <p style={{ color: "#bbb", fontSize: "0.9rem" }}>
          (Coming soon: search, company, location, etc.)
        </p>
      </aside>

      {/* Main area: header + search bar fixed, job grid scrollable */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden", // only the job section scrolls
          boxSizing: "border-box",
        }}
      >
        {/* Header Section */}
        <div
          style={{
            padding: "24px",
            flex: "0 0 auto",
            boxSizing: "border-box",
            borderBottom: "1px solid #222",
          }}
        >
          <h1 style={{ margin: "0 0 16px 0", fontSize: "2.2rem" }}>Welcome to HireWire!</h1>

          {/* Search Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              width: "100%",
            }}
          >
            <input
              type="text"
              placeholder="Search by title, company, or location"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: "60%",
                padding: "10px 16px",
                borderRadius: "6px",
                border: "1px solid #333",
                backgroundColor: "#1e1e1e",
                color: "white",
                fontSize: "1rem",
                outline: "none",
              }}
            />
            <button
              style={{
                marginLeft: "8px",
                backgroundColor: "#2196F3",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "10px 20px",
                cursor: "pointer",
                fontSize: "1rem",
              }}
              onClick={() => setQuery((q) => q.trim())}
            >
              Search
            </button>
          </div>
        </div>

        {/* Scrollable job list */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            padding: "24px",
            boxSizing: "border-box",
          }}
        >
          {/*
            Compute filtered jobs on the client. Matches title, company, city, state,
            and "City, State" combinations.
          */}
          {(() => {
            const filteredJobs = useMemo(() => {
              const q = query.trim().toLowerCase();
              if (!q) return jobs;
              return jobs.filter((j) => {
                const title = (j.title || "").toLowerCase();
                const company = (j.company || "").toLowerCase();
                const city = (j.city || "").toLowerCase();
                const state = (j.state || "").toLowerCase();
                const cityState = `${city}${city && state ? ", " : ""}${state}`;
                return (
                  title.includes(q) ||
                  company.includes(q) ||
                  city.includes(q) ||
                  state.includes(q) ||
                  cityState.includes(q)
                );
              });
            }, [jobs, query]);
            return (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "20px",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            {filteredJobs.map((j) => (
              <div
                key={j.id}
                style={{
                  borderRadius: "10px",
                  background: "#1e1e1e",
                  padding: "20px",
                  textAlign: "left",
                  boxShadow: "0 3px 6px rgba(0,0,0,0.35)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "10px",
                  wordBreak: "break-word",
                  overflowWrap: "anywhere",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow = "0 6px 12px rgba(0,0,0,0.45)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "none";
                  e.currentTarget.style.boxShadow = "0 3px 6px rgba(0,0,0,0.35)";
                }}
              >
                <div>
                  <h3 style={{ margin: "0 0 6px 0" }}>{j.title}</h3>
                  <p style={{ margin: "3px 0", color: "#aaa" }}>
                    <strong>Company:</strong> {j.company}
                  </p>
                  <p style={{ margin: "3px 0", color: "#aaa" }}>
                    <strong>Location:</strong> {j.city && j.state ? `${j.city}, ${j.state}` : ""}
                  </p>
                </div>

                <button
                  style={{
                    backgroundColor: "#2196F3",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                    alignSelf: "flex-start",
                  }}
                  onClick={() => navigate(`/jobs/${j.id}`)}
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
            );
          })()}
        </div>
      </main>
    </div>
  );
}
