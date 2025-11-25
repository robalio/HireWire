import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JobBoardPage() {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [selectedJobType, setSelectedJobType] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 50;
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
        console.log("First job:", data[0]);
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

  useEffect(() => {
    setCurrentPage(1);
  }, [query, selectedJobType]);

  const filteredJobs = useMemo(() => {
    let results = jobs;

    if (selectedJobType) {
      results = results.filter(
        (j) =>
          (j.employment_type || "").toLowerCase() ===
          selectedJobType.toLowerCase()
      );
    }

    const q = query.trim().toLowerCase();
    if (!q) return results;

    return results.filter((j) => {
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
  }, [jobs, query, selectedJobType]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredJobs.length / PAGE_SIZE)),
    [filteredJobs.length]
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const visibleJobs = useMemo(
    () => filteredJobs.slice(startIndex, endIndex),
    [filteredJobs, startIndex, endIndex]
  );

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
        inset: 0,
        display: "flex",
        backgroundColor: "#121212",
        color: "white",
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
        margin: 0,
        padding: 0,
      }}
    >
      {/* Sidebar */}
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
        <h2 style={{ marginBottom: "24px", textAlign: "center", width: "100%" }}>
          Menu
        </h2>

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
        <label style={{ marginTop: "12px", fontSize: "0.95rem" }}>Job Type</label>
        <select
          value={selectedJobType}
          onChange={(e) => setSelectedJobType(e.target.value)}
          style={{
            width: "100%",
            padding: "8px",
            marginTop: "6px",
            marginBottom: "16px",
            backgroundColor: "#1e1e1e",
            color: "white",
            border: "1px solid #333",
            borderRadius: "6px",
          }}
        >
          <option value="">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Temporary">Temporary</option>
          <option value="Internship">Internship</option>
        </select>
      </aside>

      {/* Main area */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "24px",
            flex: "0 0 auto",
            boxSizing: "border-box",
            borderBottom: "1px solid #222",
          }}
        >
          <h1 style={{ margin: "0 0 16px 0", fontSize: "2.2rem" }}>
            Welcome to HireWire!
          </h1>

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

        {/* Job List */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            padding: "24px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "20px",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            {visibleJobs.map((j) => (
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
                  <p style={{ margin: "3px 0", color: "#aaa" }}>
                    <strong>Type:</strong> {j.employment_type}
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
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "16px",
            }}
          >
            <span style={{ color: "#bbb", fontSize: "0.9rem" }}>
              {filteredJobs.length === 0
                ? "Showing 0 of 0"
                : `Showing ${startIndex + 1}–${Math.min(
                    endIndex,
                    filteredJobs.length
                  )} of ${filteredJobs.length}`}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                style={{
                  backgroundColor: currentPage <= 1 ? "#333" : "#2196F3",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 12px",
                  cursor: currentPage <= 1 ? "not-allowed" : "pointer",
                }}
              >
                Prev
              </button>
              <span style={{ color: "#bbb", fontSize: "0.9rem" }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage >= totalPages}
                style={{
                  backgroundColor: currentPage >= totalPages ? "#333" : "#2196F3",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 12px",
                  cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
