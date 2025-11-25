import React from "react";

function UserDetails({ user }) {
  if (!user) return null;

  const resumeFilename = user.resume_filename || user.resumeFilename;
  if (!resumeFilename) return null;

  return (
    <div
      style={{
        background: "#1f1f1f",
        padding: "12px 18px",
        borderRadius: "8px",
        border: "1px solid #333",
        color: "#fff",
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
      }}
    >
      <span style={{ fontWeight: 600 }}>Uploaded Resume:</span>
      <span>{resumeFilename}</span>
    </div>
  );
}

export default UserDetails;