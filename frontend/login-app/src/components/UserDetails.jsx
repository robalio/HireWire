import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getUserApplications } from "../services/ApiClient";

function UserDetails({ user, onDeleteResume, disableDelete = false }) {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [applicationsError, setApplicationsError] = useState(null);

  const applicantId = user?.applicant_id || user?.applicantId;

  useEffect(() => {
    if (!applicantId) return;

    async function loadApplications() {
      setLoadingApplications(true);
      setApplicationsError(null);
      try {
        const result = await getUserApplications(applicantId);
        if (result.success) {
          setApplications(result.applications || []);
        } else {
          setApplicationsError(result.message || "Failed to load applications");
          setApplications([]);
        }
      } catch (err) {
        console.error("Failed to load applications:", err);
        setApplicationsError("Failed to load applications");
        setApplications([]);
      } finally {
        setLoadingApplications(false);
      }
    }

    loadApplications();
  }, [applicantId]);

  if (!user) return null;

  const resumeFilename = user.resume_filename || user.resumeFilename;
  const showDelete = typeof onDeleteResume === "function";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "800px", margin: "0 auto" }}>
      {/* Resume Section */}
      {resumeFilename && (
        <div
          style={{
            background: "#1f1f1f",
            padding: "12px 18px",
            borderRadius: "8px",
            border: "1px solid #333",
            color: "#fff",
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span style={{ fontWeight: 600 }}>Uploaded Resume:</span>
          <span>{resumeFilename}</span>
          {showDelete && (
            <button
              onClick={onDeleteResume}
              disabled={disableDelete}
              style={{
                marginLeft: "12px",
                backgroundColor: "#ff5c5c",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "6px 12px",
                cursor: disableDelete ? "not-allowed" : "pointer",
                opacity: disableDelete ? 0.6 : 1,
              }}
            >
              {disableDelete ? "Deleting..." : "Delete"}
            </button>
          )}
        </div>
      )}

      {/* Applications Section */}
      <div
        style={{
          background: "#1f1f1f",
          padding: "18px",
          borderRadius: "8px",
          border: "1px solid #333",
          color: "#fff",
        }}
      >
        <h3 style={{ margin: "0 0 16px 0", fontSize: "1.2rem", fontWeight: 600 }}>
          Jobs You've Applied To
        </h3>
        
        {loadingApplications && (
          <p style={{ color: "#aaa", margin: "10px 0" }}>Loading applications...</p>
        )}

        {applicationsError && !loadingApplications && (
          <p style={{ color: "#ff5c5c", margin: "10px 0" }}>{applicationsError}</p>
        )}

        {!loadingApplications && !applicationsError && applications.length === 0 && (
          <p style={{ color: "#aaa", margin: "10px 0" }}>You haven't applied to any jobs yet.</p>
        )}

        {!loadingApplications && applications.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {applications.map((app) => (
              <div
                key={app.application_id}
                style={{
                  background: "#2a2a2a",
                  padding: "12px 16px",
                  borderRadius: "6px",
                  border: "1px solid #444",
                  cursor: "pointer",
                  transition: "background-color 0.2s",
                }}
                onClick={() => navigate(`/jobs/${app.job_id}`)}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#333")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2a2a2a")}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: "1rem", marginBottom: "4px" }}>
                      {app.title || "Untitled Job"}
                    </div>
                    {(app.city || app.state) && (
                      <div style={{ color: "#aaa", fontSize: "0.9rem" }}>
                        {[app.city, app.state].filter(Boolean).join(", ")}
                      </div>
                    )}
                  </div>
                  <div style={{ color: "#0ea5e9", fontSize: "0.9rem", marginLeft: "12px" }}>
                    View →
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDetails;