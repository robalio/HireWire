import { useNavigate } from "react-router-dom";
import { useState } from "react";
import UserDetails from "../components/UserDetails";
import { uploadResume, downloadResume } from "../services/ApiClient";

function AccountPage({ user, setUser }) {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);       
  const [loading, setLoading] = useState(false);

  // returning to login page
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  // go back to the job board
  const handleBack = () => {
    navigate("/jobs");
  };

  // upload resume
  const handleUpload = async () => {
    if (!file) return alert("Select a file first");
    setLoading(true);
    try {
      const updatedUser = await uploadResume(file);
      setUser(updatedUser); // refresh user/resume state
      alert("Resume uploaded successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to upload resume");
    } finally {
      setLoading(false);
    }
  };

  // download resume
  const handleDownload = async () => {
    setLoading(true);
    try {
      const blob = await downloadResume();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "resume.pdf"; // or fetch name from user info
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

  if (!user) {
    return <h2>Please log in first</h2>;
  }

  return (
    <div
      style={{
        textAlign: "center",
        marginTop: "40px",
        fontFamily: "Arial",
      }}
    >
      <h1>Welcome, {user.first_name || user.username}!</h1>

      <div style={{ margin: "30px auto", display: "inline-block" }}>
        <UserDetails user={user} />
      </div>

      {/* Resume upload/download controls */}
      <div style={{ marginTop: "20px" }}>
        <input type="file" onChange={e => setFile(e.target.files[0])} />
        <button onClick={handleUpload} disabled={loading}>
          Upload Resume
        </button>
        <button onClick={handleDownload} disabled={loading}>
          Download Resume
        </button>
      </div>

      <div style={{ marginTop: "20px", display: "flex", justifyContent: "center", gap: "10px" }}>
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

export default AccountPage;
