import { useEffect, useState } from "react";

export default function JobBoardPage() {
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    // temporary mock data ... replace with real fetch("/api/jobs") later
    setJobs([
      { id: 1, title: "Software Engineer Intern", company: "Acme", location: "Remote" },
      { id: 2, title: "Data Analyst", company: "Globex", location: "Madison, WI" },
    ]);
  }, []);

  return (
    <div>
      <h1>Job Board</h1>
      {jobs.length === 0 ? (
        <p>No jobs yet.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {jobs.map((j) => (
            <li key={j.id} style={{ margin: "12px 0", border: "1px solid #ddd", padding: "12px" }}>
              <strong>{j.title}</strong> — {j.company} · {j.location}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
