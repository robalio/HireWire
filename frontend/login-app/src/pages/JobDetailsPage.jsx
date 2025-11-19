// JobDetailsPage.jsx displays detailed information about a specific job posting.
// Import necessary modules and components
import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import ApplicationDetailsModal from "../components/ApplicationDetailsModal";
import { getJobById, getAllJobs } from "../services/ApiClient";

function titlesShareWord(titleA, titleB) {
  const skipWords = ["the", "and", "in", "of", "for", "at", "&"];

  const wordsA = titleA
    .toLowerCase()
    .split(/[\s\-]+/)
    .filter((w) => w.length > 2 && !skipWords.includes(w));

  const wordsB = titleB
    .toLowerCase()
    .split(/[\s\-]+/)
    .filter((w) => w.length > 2 && !skipWords.includes(w));

  return wordsA.some((word) => wordsB.includes(word)); //match if at least one shared word
}

// Job Details Page Component
export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [similarJobs, setSimilarJobs] = useState([]);

  // Fetch job details on component mount
  useEffect(() => {
    const loadJob = async () => {
      try {
        setLoading(true);
        const result = await getJobById(id);
        if (result.success) {
          setJob(result.job);
          const allRes = await getAllJobs();
          if (allRes.success) {
            const filtered = allRes.jobs
              // .filter(j =>
              //   j.title.toLowerCase().includes(result.job.title.toLowerCase()) //similar titles
              // )
              // .filter(j => j.job_id !== result.job.job_id)  //exclude curr job
              // .slice(0, 3); //only show 3
              .filter((j) => titlesShareWord(j.title, result.job.title))
              .filter((j) => j.job_id !== result.job.job_id)
              .slice(0, 3);

            setSimilarJobs(filtered);
          }
        } else {
          setError(result.message);
        }
      } catch (err) {
        setError("Failed to load job details.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  // Helper functions for formatting
  const formatSalary = () => {
    if (!job?.pay) return "Not disclosed";
    const pay = parseFloat(job.pay);
    return pay >= 1000
      ? `$${Math.round(pay / 1000)}K${pay % 1000 !== 0 ? "/mo" : "+/mo"}`
      : `$${pay.toLocaleString()}`;
  };

  // Format location
  const formatLocation = () => {
    if (job?.city && job?.state) return `${job.city}, ${job.state}`;
    return job?.location || "Remote";
  };

  // Format posted date
  const formatPostedDate = () => {
    const now = new Date();
    const posted = new Date(job?.created_at || now);
    const diff = Math.floor((now - posted) / (1000 * 60 * 60 * 24));
    return diff === 0 ? "Today" : diff <= 7 ? `${diff} day${diff > 1 ? "s" : ""} ago` : posted.toLocaleDateString();
  };

  // Render loading, error, or job details
  if (loading) {
    return (
      <div style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#121212",
        color: "#bbb"
      }}>
        <div className="spinner-border text-primary me-3" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        Loading job details...
      </div>
    );
  }

  // Error state
  if (error || !job) {
    return (
      <div style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#121212",
        color: "#ff5c5c"
      }}>
        {error || "Job not found"}
      </div>
    );
  }

  // Main job details layout
  return (
    <div
      style={{
        position: "fixed",      // key change: fixed positioning
        inset: 0,               // key change: stretch to fill the screen
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#121212",
        color: "white",
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
      }}

    >
      {/* HEADER */}
      <header
        style={{
          padding: "1rem 1.5rem",
          borderBottom: "1px solid #222",
          backgroundColor: "#1e1e1e",
          position: "relative",
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            position: "absolute",
            left: "2rem",
            top: "5rem",
            background: "#2d2d2d",
            border: "1px solid #444",
            borderRadius: "6px",
            padding: "0.5rem 1rem",
            color: "white",
            fontSize: "0.9rem",
          }}
        >
          ← Back
        </button>

        {/* Job Title and Action Buttons */}
        <div style={{ marginLeft: "11rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h1 style={{ margin: 0, fontSize: "2rem", fontWeight: "bold", textAlign: "left" }}>
            {job.title}
          </h1>

          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <button
              onClick={() => setIsApplyOpen(true)}
              style={{
                background: "#d32f2f",
                border: "none",
                borderRadius: "6px",
                padding: "0.75rem 1.25rem",
                fontWeight: "bold",
                fontSize: "1rem",
                color: "white",
              }}
            >
              🛫 Apply Now
            </button>
            <button
              onClick={() => setIsSaved(!isSaved)}
              style={{
                background: isSaved ? "#0ea5e9" : "#2d2d2d",
                border: "1px solid #444",
                borderRadius: "6px",
                padding: "0.75rem 1rem",
                fontSize: "0.95rem",
                color: "white",
              }}
            >
              📃 {isSaved ? "Saved" : "Save Job"}
            </button>
            <button style={{
              background: "#2d2d2d",
              border: "1px solid #444",
              borderRadius: "6px",
              padding: "0.75rem 1rem",
              fontSize: "0.95rem",
              color: "white",
            }}>
              🔗 Share
            </button>
            <button style={{
              background: "#2d2d2d",
              border: "1px solid #444",
              borderRadius: "6px",
              padding: "0.75rem 1rem",
              fontSize: "0.95rem",
              color: "white",
            }}>
              🔖 Track Application
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT - scrollable area */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "1.5rem",
          display: "flex",
          gap: "3rem",
          justifyContent: "space-between",
          flexWrap: "wrap",
          maxWidth: "1400px",
          margin: "1rem auto 0 auto",
          width: "100%",
        }}
      >
        {/* LEFT */}
        <div style={{
          flex: "2",
          maxWidth: "750px",         // set max width
          paddingLeft: "2rem",       // left padding
          marginLeft: "1rem",        // left margin
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "1.2rem",
            marginBottom: "3rem",
          }}>
            <div><div style={{ color: "#aaa", fontSize: "0.9rem" }}>Salary</div><div style={{ fontWeight: "bold" }}>{formatSalary()}</div></div>
            <div><div style={{ color: "#aaa", fontSize: "0.9rem" }}>Job Type</div><div style={{ fontWeight: "bold" }}>{job.employment_type || "Full-time"}</div></div>
            <div><div style={{ color: "#aaa", fontSize: "0.9rem" }}>Experience</div><div style={{ fontWeight: "bold" }}>Entry-Level</div></div>
            <div><div style={{ color: "#aaa", fontSize: "0.9rem" }}>Posted</div><div style={{ fontWeight: "bold" }}>{formatPostedDate()}</div></div>
          </div>

          <section style={{ marginBottom: "3rem" }}>
            <h2 style={{ color: "#0ea5e9", fontSize: "1.6rem", marginBottom: "0.75rem", textAlign: "left" }}>About the Role</h2>
            <p style={{ lineHeight: "1.7", color: "#ddd", textAlign: "left" }}>
              {job.description?.split("\n").slice(0, 3).join(" ") || "We are looking for a talented individual to join our growing team."}
            </p>
          </section>

          <section style={{ marginBottom: "3rem" }}>
            <h2 style={{ color: "#0ea5e9", fontSize: "1.6rem", marginBottom: "0.75rem", textAlign: "left" }}>What You'll Do</h2>
            <ul style={{ paddingLeft: "1.5rem", lineHeight: "1.7", color: "#ddd", textAlign: "left" }}>
              <li>Detailed key responsibilities are coming soon.</li>
              <li>You’ll help support upcoming company's projects.</li>
              <li>Tasks may involve teamwork and problem-solving.</li>
            </ul>
          </section>

          <section>
            <h2 style={{ color: "#0ea5e9", fontSize: "1.6rem", marginBottom: "0.75rem", textAlign: "left" }}>Required Skills</h2>
            <ul style={{ paddingLeft: "1.5rem", lineHeight: "1.7", color: "#ddd", textAlign: "left" }}>
              <li>Full qualification details coming soon.</li>
              <li>Basic technical knowledge may be preferred.</li>
              <li>Adaptability and quick learning are important.</li>
              <li>Strong communication and teamwork are valued.</li>

            </ul>
          </section>
        </div>

        {/* RIGHT */}
        <div style={{
          flex: "1",
          minWidth: "260px",
          maxWidth: "320px",
          display: "flex",
          flexDirection: "column",
          gap: "2rem",
          paddingRight: "3.5rem",     // right padding
          marginRight: "1rem",      // right margin
          alignItems: "stretch",
        }}>
          <div style={{ background: "#1e1e1e", padding: "1rem", borderRadius: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "3rem" }}>
              <div style={{ width: "36px", height: "36px", background: "#333", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>Icon</div>
              <div><div style={{ fontWeight: "bold" }}>{job.company || "N/A"}</div><div style={{ color: "#aaa", fontSize: "0.85rem" }}>{formatLocation()}</div></div>
            </div>
          </div>

          <div style={{ background: "#1e1e1e", padding: "1rem", borderRadius: "8px" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1rem" }}>Similar Jobs</h3>
            {/* <ul style={{
              margin: 0,
              paddingLeft: 0,          // remove default padding
              listStyleType: "none",   // remove bullet points
              color: "#ddd",
              fontSize: "0.9rem"
            }}>
              <li>Similar Job 1 (link) – Job Type</li>
              <li>Similar Job 2 (link) – Job Type</li>
              <li>Similar Job 3 (link) – Job Type</li>
            </ul>
          </div>

          <div style={{ background: "#1e1e1e", padding: "1rem", borderRadius: "8px" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1rem" }}>Company Insights</h3>
            <div style={{ fontSize: "0.85rem", color: "#ddd" }}>
              <p><strong>Employee Rating:</strong> ??/5</p>
              <p><strong>Work-Life Balance:</strong> ??/5</p>
              <p><strong>Career Growth:</strong> ??/5</p>
              <p><strong>Interview Difficulty:</strong> ??/5</p>
            </div>
          </div> */}
            {similarJobs.length === 0 ? (
              <p style={{ color: "#999", fontSize: "0.85rem" }}>No similar jobs found</p>
            ) : (
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 0,
                  listStyleType: "none",
                  color: "#ddd",
                  fontSize: "0.9rem",
                }}
              >
                {similarJobs.map((sj) => (
                  <li key={sj.id} style={{ marginBottom: "0.5rem" }}>
                    <a
                      href={`/jobs/${sj.id}`}
                      style={{ color: "#0ea5e9", textDecoration: "underline" }}
                    >
                      {sj.title}
                    </a>
                    <span style={{ color: "#aaa" }}> — {sj.employment_type || "N/A"}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>





          <div style={{ background: "#1e1e1e", padding: "1rem", borderRadius: "8px" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "1rem" }}>Share Job</h3>
            <div style={{ color: "#aaa", fontSize: "0.8rem" }}>Job Link</div>
            <div style={{ background: "#111", padding: "0.5rem", borderRadius: "4px", fontSize: "0.75rem", wordBreak: "break-all", marginTop: "0.25rem" }}>
              https://yourjobboard.com/job-details/{id}
            </div>
          </div>
        </div>
      </div>

      <ApplicationDetailsModal open={isApplyOpen} onClose={() => setIsApplyOpen(false)} job={job} />
    </div>
  );
}
