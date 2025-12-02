import React from "react";

function UserDetails({ user, onDeleteResume, disableDelete = false }) {
  if (!user) return null;

  //const entries = Object.entries(user);
  const entries = Object.entries(user).filter(([key]) => key !== "password"); //filter out password
  const resumeFilename = user.resume_filename || user.resumeFilename;
  if (!resumeFilename) return null;

  const showDelete = typeof onDeleteResume === "function";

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
  );
}

export default UserDetails;