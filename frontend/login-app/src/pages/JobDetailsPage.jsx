import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import ApplicationDetailsModal from "../components/ApplicationDetailsModal";

export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isApplyOpen, setIsApplyOpen] = useState(false);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#121212",
        color: "white",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* Top bar */}
      <div
        style={{
          padding: "24px",
          borderBottom: "1px solid #222",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: "12px",
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            backgroundColor: "#1e1e1e",
            color: "white",
            border: "1px solid #333",
            borderRadius: "6px",
            padding: "8px 12px",
            cursor: "pointer",
          }}
        >
          Back
        </button>
        <h1 style={{ margin: 0 }}>Job Details</h1>
        <div style={{ marginLeft: "auto" }}>
          <button
            onClick={() => setIsApplyOpen(true)}
            style={{
              backgroundColor: "#0ea5e9",
              color: "white",
              border: "1px solid #1f87c7",
              borderRadius: "6px",
              padding: "8px 12px",
              cursor: "pointer",
            }}
          >
            Apply
          </button>
        </div>
      </div>

      {/* Scrollable content */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "24px",
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        <p style={{ color: "#bbb", marginTop: 0 }}>Job ID: {id}</p>
        <p style={{ color: "#bbb" }}>(Full job details coming soon.)</p>
      </div>

      <ApplicationDetailsModal
        open={isApplyOpen}
        onClose={() => setIsApplyOpen(false)}
      />
    </div>
  );
}


