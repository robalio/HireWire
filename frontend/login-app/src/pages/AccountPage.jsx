













import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { uploadResume, downloadResume } from "../services/ApiClient";

export default function AccountPage({ user, setUser }) {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  const handleBack = () => {
    navigate("/jobs");
  };

  const handleUpload = async () => {
    if (!file) return alert("Select a file first");
    setLoading(true);
    try {
      const updatedUser = await uploadResume(file);
      setUser(updatedUser);
      alert("Resume uploaded successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to upload resume");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    setLoading(true);
    try {
      const blob = await downloadResume();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error(err);
      alert("Failed to download resume");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <h2>Please log in first</h2>;

  // -------------------------
  // NEW: Generate initials for avatar
  // -------------------------
  const initials =
    (user.first_name?.[0] || user.username?.[0] || "").toUpperCase() +
    (user.last_name?.[0] || "");

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
        color: "white",
      }}
    >
      {/* ------------------------------ */}
      {/* NEW PROFILE HEADER */}
      {/* ------------------------------ */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "40px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "2.5rem", fontWeight: "700" }}>
            {user.first_name} {user.last_name}
          </h1>

          {/* Email */}
          <div
            style={{
              marginTop: "12px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "1rem",
              color: "white",
            }}
          >
            <span>📧</span>
            <span>{user.email}</span>
          </div>

          {/* Username */}
          <div
            style={{
              marginTop: "8px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "1rem",
              color: "white",
            }}
          >
            <span>👤</span>
            <span>@{user.username}</span>
          </div>
        </div>

        {/* ------------------------------ */}
        {/* NEW AVATAR CIRCLE */}
        {/* ------------------------------ */}
        <div
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "50%",
            backgroundColor: "#444",
            color: "white",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: "1.8rem",
            fontWeight: "600",
          }}
        >
          {initials}
        </div>
      </div>

      {/* ------------------------------ */}
      {/* RESUME UPLOAD/DOWNLOAD SECTION */}
      {/* (UNCHANGED, KEPT EXACTLY AS REQUESTED) */}
      {/* ------------------------------ */}
      <h2 style={{ marginBottom: "10px" }}>Resume</h2>

      <div
        style={{
          background: "#333333", //BOX COLOR
          padding: "15px",
          borderRadius: "10px",
          marginBottom: "25px",
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}
      >
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />

        <button onClick={handleUpload} disabled={loading}>
          Upload Resume
        </button>

        <button onClick={handleDownload} disabled={loading}>
          Download Resume
        </button>
      </div>

      {/* ------------------------------ */}
      {/* BOTTOM BUTTONS */}
      {/* ------------------------------ */}
      <div
        style={{
          marginTop: "20px",
          display: "flex",
          justifyContent: "center",
          gap: "10px",
        }}
      >
        <button
          onClick={handleBack}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "8px",
          }}
        >
          Back
        </button>

        <button
          onClick={handleLogout}
          style={{
            padding: "10px 20px",
            cursor: "pointer",
            backgroundColor: "#ff5c5c",
            color: "white",
            border: "none",
            borderRadius: "8px",
          }}
        >
          Log Out
        </button>
      </div>
    </div>
  );
}




