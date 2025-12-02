import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JobBoardPage() {
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [selectedJobType, setSelectedJobType] = useState("ALL");
  const [minPay, setMinPay] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 50;

  const navigate = useNavigate();

  // Load all jobs
  useEffect(() => {
    let isMounted = true;

    async function fetchJobs() {
      try {
        const res = await fetch("/api/jobs");
        if (!res.ok) throw new Error(`Failed to load jobs: ${res.status}`);

        const raw = await res.json();
        console.log("Raw first job:", raw[0]);

        // Normalize backend field employment_type → employmentType
        const normalized = raw.map((j) => ({
          ...j,
          employmentType: j.employment_type,
          salary: Number(j.pay || 0),
        }));

        if (isMounted) setJobs(Array.isArray(normalized) ? normalized : []);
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

  // Reset pagination when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [query, locationQuery, selectedJobType]);

  // Filtering logic
  const filteredJobs = useMemo(() => {
    let results = jobs;

    // MIN PAY FILTER
    if (minPay > 0) {
      results = results.filter((j) => (j.salary || 0) >= minPay);
    }
    // JOB TYPE FILTER
    if (selectedJobType !== "ALL") {
      results = results.filter(
        (j) =>
          (j.employmentType || "").toLowerCase() ===
          selectedJobType.toLowerCase()
      );
    }

    // LOCATION FILTER
    if (locationQuery.trim() !== "") {
      const loc = locationQuery.toLowerCase();
      results = results.filter(
        (j) =>
          (j.city || "").toLowerCase().includes(loc) ||
          (j.state || "").toLowerCase().includes(loc)
      );
    }

    // TEXT SEARCH
    const q = query.trim().toLowerCase();
    if (!q) return results;

    return results.filter((j) => {
      const title = (j.title || "").toLowerCase();
      const company = (j.company || "").toLowerCase();
      const city = (j.city || "").toLowerCase();
      const state = (j.state || "").toLowerCase();
      const combined = `${city}, ${state}`;

      return (
        title.includes(q) ||
        company.includes(q) ||
        city.includes(q) ||
        state.includes(q) ||
        combined.includes(q)
      );
    });
  }, [jobs, query, locationQuery, selectedJobType, minPay]); 

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredJobs.length / PAGE_SIZE)
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const visibleJobs = filteredJobs.slice(startIndex, endIndex);

  // Navigation handlers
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
          boxSizing: "border-box",
        }}
      >
        <h2 style={{ marginBottom: "24px", textAlign: "center" }}>Menu</h2>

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

        <button
          onClick={() => navigate("/saved")}
          style={{
            padding: "12px 20px",
            marginBottom: "10px",
            width: "100%",
            backgroundColor: "#0ea5e9",
            border: "none",
            borderRadius: "8px",
            color: "white",
            cursor: "pointer",
          }}
        >
          Saved Jobs
        </button>

        <h3 style={{ fontSize: "1.1rem", marginBottom: "8px" }}>Filters</h3>

        {/* MIN PAY FILTER */}
        <label style={{ marginTop: "12px", fontSize: "0.95rem" }}>
          Min Pay: ${minPay.toLocaleString()}
        </label>
        <input
          type="range"
          min="0"
          max="200000"
          step="5000"
          value={minPay}
          onChange={(e) => setMinPay(Number(e.target.value))}
          style={{
            width: "100%",
            marginTop: "6px",
            marginBottom: "16px",
            cursor: "pointer",
            accentColor: "#444",
          }}
        />

        {/* JOB TYPE FILTER */}
        <label style={{ marginTop: "12px", fontSize: "0.95rem" }}>
          Job Type
        </label>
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
          <option value="ALL">All Types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Temporary">Temporary</option>
          <option value="Internship">Internship</option>
        </select>

        {/* LOCATION FILTER */}
        <label style={{ marginTop: "12px", fontSize: "0.95rem" }}>
          Location
        </label>
        <input
          type="text"
          placeholder="e.g. new, ill, wash"
          value={locationQuery}
          onChange={(e) => setLocationQuery(e.target.value)}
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
        />
      </aside>

      {/* MAIN CONTENT */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "24px",
            borderBottom: "1px solid #222",
          }}
        >
          <h1 style={{ margin: "0 0 16px 0", fontSize: "2.2rem" }}>
            Welcome to HireWire!
          </h1>

          {/* SEARCH BAR */}
          <div style={{ display: "flex", justifyContent: "center" }}>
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
            padding: "24px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "20px",
            }}
          >
            {visibleJobs.map((j) => (
              <div
                key={j.id}
                style={{
                  borderRadius: "10px",
                  background: "#1e1e1e",
                  padding: "20px",
                  boxShadow: "0 3px 6px rgba(0,0,0,0.35)",
                  cursor: "pointer",
                }}
                onClick={() => navigate(`/jobs/${j.id}`)}
              >
                <h3>{j.title}</h3>
                <p style={{ color: "#aaa", margin: "4px 0" }}>
                  <strong>Company:</strong> {j.company}
                </p>
                <p style={{ color: "#aaa", margin: "4px 0" }}>
                  <strong>Location:</strong>{" "}
                  {j.city && j.state ? `${j.city}, ${j.state}` : ""}
                </p>
                <p style={{ color: "#aaa", margin: "4px 0" }}>
                  <strong>Type:</strong> {j.employmentType}
                </p>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div
            style={{
              marginTop: "16px",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span style={{ color: "#bbb" }}>
              {filteredJobs.length === 0
                ? "Showing 0 of 0"
                : `Showing ${startIndex + 1}–${Math.min(
                    endIndex,
                    filteredJobs.length
                  )} of ${filteredJobs.length}`}
            </span>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                style={{
                  backgroundColor: currentPage <= 1 ? "#333" : "#2196F3",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 12px",
                }}
              >
                Prev
              </button>

              <span style={{ color: "#bbb" }}>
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
