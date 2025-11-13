import { useState } from "react";

export default function ApplicationDetailsModal({ open, onClose, job }) {
  if (!open) return null;

  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-details-title"
        style={{
          backgroundColor: "#1e1e1e",
          color: "white",
          border: "1px solid #333",
          borderRadius: "8px",
          width: "90%",
          maxWidth: "600px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #333",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2 id="application-details-title" style={{ margin: 0 }}>
            Application Details
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: "transparent",
              color: "#bbb",
              border: "none",
              fontSize: "20px",
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: "20px" }}>
          <p style={{ marginBottom: "16px", color: "#ccc" }}>
            Applying for: <strong>{job?.title}</strong>
            <strong>{job?.company}</strong>
          </p>

          {error && (
            <div style={{ color: "#ff5c5c", marginBottom: "12px" }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ color: "#4CAF50", marginBottom: "12px" }}>
              {success}
            </div>
          )}

          <label style={{ display: "block", marginBottom: "6px" }}>
            Resume URL
          </label>
          <input
            type="text"
            placeholder="Link to resume (PDF, Google Doc, etc.)"
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #444",
              background: "#111",
              color: "white",
              marginBottom: "16px",
            }}
          />

          <label style={{ display: "block", marginBottom: "6px" }}>
            Cover Letter
          </label>
          <textarea
            placeholder="Paste your cover letter here..."
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={6}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "6px",
              border: "1px solid #444",
              background: "#111",
              color: "white",
              marginBottom: "16px",
              resize: "vertical",
            }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
            }}
          >
            <button
              onClick={onClose}
              style={{
                backgroundColor: "#444",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "8px 14px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>

            <button
              style={{
                backgroundColor: "#2196F3",
                color: "white",
                border: "none",
                borderRadius: "6px",
                padding: "8px 14px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() => {
                if (!resumeUrl || !coverLetter) {
                  setError("Please fill in all fields before submitting.");
                  return;
                }

                setError("");
                setSuccess("Application submitted! (frontend only)");

                setTimeout(() => {
                  onClose();
                }, 1200);
              }}
            >
              Submit Application
            </button>
          </div>
        </div>

        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid #333",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
        </div>
      </div>
    </div>
  );
}