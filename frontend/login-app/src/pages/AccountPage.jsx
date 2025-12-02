import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  uploadResume,
  downloadResume,
  fetchApplicantProfile,
  deleteResume,
} from "../services/ApiClient";
import UserDetails from "../components/UserDetails";

export default function AccountPage({ user, setUser }) {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [profileRefreshing, setProfileRefreshing] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const applicantId = user?.applicant_id ?? user?.applicantId;

  useEffect(() => {
    if (!applicantId) return;
    let isMounted = true;
    async function refreshProfile() {
      setProfileRefreshing(true);
      try {
        const latest = await fetchApplicantProfile(applicantId);
        if (!isMounted || !latest) return;
        if (latest.exists === false) {
          console.warn("Applicant not found for id", applicantId);
          return;
        }
        const { exists, ...rest } = latest;
        if (typeof setUser === "function") {
          setUser((prev) => (prev ? { ...prev, ...rest } : rest));
        }
      } catch (err) {
        console.error("Failed to refresh applicant profile", err);
      } finally {
        if (isMounted) {
          setProfileRefreshing(false);
        }
      }
    }
    refreshProfile();
    return () => {
      isMounted = false;
    };
  }, [applicantId, setUser]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    if (typeof setUser === "function") {
      setUser(null);
    }
    navigate("/");
  };

  const handleBack = () => {
    navigate("/jobs");
  };

  const handleUpload = async () => {
    if (!file) return alert("Select a file first");
    if (!applicantId) return alert("Missing applicant id. Please log in again.");
    setLoading(true);
    try {
      const uploadResult = await uploadResume(file, applicantId);
      if (typeof setUser === "function") {
        setUser((prev) => ({
          ...prev,
          resume_filename: uploadResult.resume_filename,
          resume_size_bytes: uploadResult.resume_size_bytes,
        }));
      }
      alert("Resume uploaded successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to upload resume");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!applicantId) return alert("Missing applicant id. Please log in again.");
    setLoading(true);
    try {
      const blob = await downloadResume(applicantId);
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

  const handleDeleteResume = async () => {
    if (!applicantId) return alert("Missing applicant id. Please log in again.");
    if (
      !user?.resume &&
      !user?.resume_filename &&
      !user?.resumeFilename
    ) {
      return alert("No resume is currently stored.");
    }
    const confirmDelete = window.confirm(
      "Delete the stored resume? This cannot be undone."
    );
    if (!confirmDelete) return;
    setDeleteLoading(true);
    try {
      await deleteResume(applicantId);
      if (typeof setUser === "function") {
        setUser((prev) =>
          prev
            ? {
              ...prev,
              resume: null,
              resume_filename: null,
              resumeFilename: null,
              resume_size_bytes: null,
              resumeSizeBytes: null,
            }
            : prev
        );
      }
      alert("Resume deleted.");
    } catch (err) {
      console.error(err);
      alert("Failed to delete resume");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!user) return <h2>Please log in first</h2>;
  if (!applicantId) return <h2>Invalid user session. Please log in again.</h2>;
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

      {/* BIO SECTION — UI ONLY (not connected to backend yet) */}
      <div
        style={{
          background: "#2a2a2a",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "30px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >

        <h2 style={{ marginBottom: "10px" }}>Bio</h2>

        <textarea
          value={user.bio || ""}
          onChange={(e) => {
            // UI-only update; backend comes later
            if (typeof setUser === "function") {
              setUser((prev) => ({ ...prev, bio: e.target.value }));
            }
          }}
          placeholder="Tell us about yourself..."
          rows={4}
          style={{
            width: "100%",
            background: "#1f1f1f",
            border: "1px solid #444",
            borderRadius: "8px",
            padding: "10px",
            color: "white",
            fontSize: "1rem",
            resize: "vertical",
          }}
        />
      </div>

      <h2 style={{ marginBottom: "10px" }}>Resume</h2>


      <div
        style={{
          background: "#333333",
          padding: "15px",
          borderRadius: "10px",
          marginBottom: "25px",
          display: "flex",
          alignItems: "center",
          gap: "15px",
        }}
      >
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />

        {/* CASE 1 — no resume uploaded */}
        {!user.resume && !user.resume_filename && !user.resumeFilename && (
          <>
            <button onClick={handleUpload} disabled={loading || deleteLoading}>
              Upload Resume
            </button>
          </>
        )}

        {/* CASE 2 — resume exists */}
        {(user.resume || user.resume_filename || user.resumeFilename) && (
          <>
            <button onClick={handleDownload} disabled={loading || deleteLoading}>
              Download Resume
            </button>

            <button onClick={handleUpload} disabled={loading || deleteLoading}>
              Re-upload Resume
            </button>
          </>
        )}
      </div>

      {profileRefreshing && (
        <p style={{ textAlign: "center", color: "#ccc" }}>
          Refreshing account details...
        </p>
      )}
      {user && (
        <div style={{ marginTop: "30px", display: "flex", justifyContent: "center" }}>
          <UserDetails
            user={user}
            onDeleteResume={handleDeleteResume}
            disableDelete={deleteLoading || loading}
          />
        </div>
      )}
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