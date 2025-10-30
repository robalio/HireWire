// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// export default function JobBoardPage({ user }) {
//   const [jobs, setJobs] = useState([]);
//   const navigate = useNavigate();

//   useEffect(() => {
//     // temporary mock data ... replace with real fetch("/api/jobs") later
//     setJobs([
//       { id: 1, title: "Software Engineer Intern", company: "Acme", location: "Remote" },
//       { id: 2, title: "Data Analyst", company: "Globex", location: "Madison, WI" },
//       { id: 3, title: "Frontend Developer", company: "Initech", location: "Austin, TX" },
//       { id: 4, title: "Project Coordinator", company: "Umbrella Corp", location: "Chicago, IL" },
//       { id: 5, title: "UX Designer", company: "Soylent", location: "New York, NY" },
//       { id: 6, title: "QA Tester", company: "Cyberdyne", location: "San Francisco, CA" },
//     ]);
//   }, []);

//   // 🔹 logout handler
//   const handleLogout = () => {
//     localStorage.removeItem("user");
//     navigate("/");
//   };

//   // 🔹 go to account info page
//   const handleAccountInfo = () => {
//     navigate("/account");
//   };

//   return (
//     <div
//       style={{
//         textAlign: "center",
//         marginTop: "60px",
//         fontFamily: "Arial",
//         color: "white",
//         paddingTop: "40px",
//       }}
//     >
//       <h1>Job Board</h1>

//       {/* Top-right action buttons */}
//       <div
//         style={{
//           position: "absolute",
//           top: "20px",
//           right: "20px",
//           display: "flex",
//           gap: "10px",
//         }}
//       >
//         <button
//           onClick={handleAccountInfo}
//           style={{
//             backgroundColor: "#4CAF50",
//             color: "white",
//             border: "none",
//             borderRadius: "8px",
//             padding: "8px 16px",
//             cursor: "pointer",
//           }}
//         >
//           Account Info
//         </button>

//         <button
//           onClick={handleLogout}
//           style={{
//             backgroundColor: "#ff5c5c",
//             color: "white",
//             border: "none",
//             borderRadius: "8px",
//             padding: "8px 16px",
//             cursor: "pointer",
//           }}
//         >
//           Log Out
//         </button>
//       </div>

//       {jobs.length === 0 ? (
//         <p>No jobs yet.</p>
//       ) : (
//         <div
//           style={{
//             display: "grid",
//             gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
//             gap: "20px",
//             justifyContent: "center",
//             padding: "20px",
//             maxWidth: "1000px",
//             margin: "0 auto",
//             overflowY: "auto", // vertical scroll
//             height: "70vh", // fixed scrollable area
//           }}
//         >
//           {jobs.map((j) => (
//             <div
//               key={j.id}
//               style={{
//                 border: "1px solid #ddd",
//                 borderRadius: "10px",
//                 background: "#1e1e1e",
//                 padding: "20px",
//                 textAlign: "left",
//                 boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
//                 transition: "transform 0.2s, box-shadow 0.2s",
//                 cursor: "pointer",
//               }}
//               onMouseEnter={(e) => {
//                 e.currentTarget.style.transform = "translateY(-4px)";
//                 e.currentTarget.style.boxShadow = "0 6px 12px rgba(0,0,0,0.3)";
//               }}
//               onMouseLeave={(e) => {
//                 e.currentTarget.style.transform = "none";
//                 e.currentTarget.style.boxShadow = "0 4px 8px rgba(0,0,0,0.2)";
//               }}
//             >
//               <h3 style={{ marginBottom: "8px" }}>{j.title}</h3>
//               <p style={{ margin: "4px 0", color: "#aaa" }}>
//                 <strong>Company:</strong> {j.company}
//               </p>
//               <p style={{ margin: "4px 0", color: "#aaa" }}>
//                 <strong>Location:</strong> {j.location}
//               </p>
//               <button
//                 style={{
//                   marginTop: "10px",
//                   backgroundColor: "#2196F3",
//                   color: "white",
//                   border: "none",
//                   borderRadius: "6px",
//                   padding: "8px 12px",
//                   cursor: "pointer",
//                 }}
//               >
//                 View Details
//               </button>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }




// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// export default function JobBoardPage({ user }) {
//   const [jobs, setJobs] = useState([]);
//   const navigate = useNavigate();

//   useEffect(() => {
//     // temporary mock data ... replace with real fetch("/api/jobs") later
//     setJobs([
//       { id: 1, title: "Software Engineer Intern", company: "Acme", location: "Remote" },
//       { id: 2, title: "Data Analyst", company: "Globex", location: "Madison, WI" },
//       { id: 3, title: "Frontend Developer", company: "Initech", location: "Austin, TX" },
//       { id: 4, title: "Project Coordinator", company: "Umbrella Corp", location: "Chicago, IL" },
//       { id: 5, title: "UX Designer", company: "Soylent", location: "New York, NY" },
//       { id: 6, title: "QA Tester", company: "Cyberdyne", location: "San Francisco, CA" },
//     ]);
//   }, []);

//   // 🔹 logout handler
//   const handleLogout = () => {
//     localStorage.removeItem("user");
//     navigate("/");
//   };

//   // 🔹 go to account info page
//   const handleAccountInfo = () => {
//     navigate("/account");
//   };

//   return (
//     <div
//       style={{
//         display: "flex",
//         height: "100vh",
//         backgroundColor: "#121212",
//         color: "white",
//         fontFamily: "Arial",
//       }}
//     >
//       {/* 🔹 Sidebar */}
//       <div
//         style={{
//           width: "250px",
//           backgroundColor: "#1b1b1b",
//           padding: "20px",
//           display: "flex",
//           flexDirection: "column",
//           overflowY: "auto",
//           borderRight: "1px solid #333",
//         }}
//       >
//         <h2 style={{ marginBottom: "20px" }}>Menu</h2>

//         {/* Sidebar buttons */}
//         <button
//           onClick={handleAccountInfo}
//           style={{
//             backgroundColor: "#4CAF50",
//             color: "white",
//             border: "none",
//             borderRadius: "8px",
//             padding: "10px",
//             cursor: "pointer",
//             marginBottom: "10px",
//           }}
//         >
//           Account Info
//         </button>

//         <button
//           onClick={handleLogout}
//           style={{
//             backgroundColor: "#ff5c5c",
//             color: "white",
//             border: "none",
//             borderRadius: "8px",
//             padding: "10px",
//             cursor: "pointer",
//             marginBottom: "20px",
//           }}
//         >
//           Log Out
//         </button>

//         <hr style={{ border: "0.5px solid #333", margin: "10px 0" }} />

//         {/* Future Filters Section */}
//         <div>
//           <h3 style={{ fontSize: "1.1rem", marginBottom: "10px" }}>Filters</h3>
//           <p style={{ color: "#bbb", fontSize: "0.9rem" }}>
//             (Coming soon: search, company, location, etc.)
//           </p>
//         </div>
//       </div>

//       {/* 🔹 Main Content */}
//       <div
//         style={{
//           flex: 1,
//           display: "flex",
//           flexDirection: "column",
//           overflowY: "auto",
//           padding: "30px 20px",
//           textAlign: "center",
//         }}
//       >
//         <h1 style={{ marginBottom: "20px" }}>Job Board</h1>

//         {jobs.length === 0 ? (
//           <p>No jobs yet.</p>
//         ) : (
//           <div
//             style={{
//               display: "grid",
//               gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
//               gap: "18px 14px",
//               justifyContent: "center",
//               padding: "10px",
//               maxWidth: "1000px",
//               margin: "0 auto",
//               overflowY: "auto",
//             }}
//           >
//             {jobs.map((j) => (
//               <div
//                 key={j.id}
//                 style={{
//                   border: "1px solid #2b2b2b",
//                   borderRadius: "10px",
//                   background: "#1e1e1e",
//                   padding: "16px",
//                   textAlign: "left",
//                   boxShadow: "0 3px 6px rgba(0,0,0,0.25)",
//                   transition: "transform 0.2s, box-shadow 0.2s",
//                   cursor: "pointer",
//                   height: "150px",
//                   display: "flex",
//                   flexDirection: "column",
//                   justifyContent: "space-between",
//                 }}
//                 onMouseEnter={(e) => {
//                   e.currentTarget.style.transform = "translateY(-3px)";
//                   e.currentTarget.style.boxShadow = "0 6px 10px rgba(0,0,0,0.3)";
//                 }}
//                 onMouseLeave={(e) => {
//                   e.currentTarget.style.transform = "none";
//                   e.currentTarget.style.boxShadow = "0 3px 6px rgba(0,0,0,0.25)";
//                 }}
//               >
//                 <div>
//                   <h3 style={{ marginBottom: "6px" }}>{j.title}</h3>
//                   <p style={{ margin: "3px 0", color: "#aaa" }}>
//                     <strong>Company:</strong> {j.company}
//                   </p>
//                   <p style={{ margin: "3px 0", color: "#aaa" }}>
//                     <strong>Location:</strong> {j.location}
//                   </p>
//                 </div>

//                 <button
//                   style={{
//                     marginTop: "6px",
//                     backgroundColor: "#2196F3",
//                     color: "white",
//                     border: "none",
//                     borderRadius: "6px",
//                     padding: "6px 10px",
//                     cursor: "pointer",
//                     fontSize: "0.85rem",
//                   }}
//                 >
//                   View Details
//                 </button>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


// import { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// export default function JobBoardPage({ user }) {
//   const [jobs, setJobs] = useState([]);
//   const navigate = useNavigate();

//   useEffect(() => {
//     setJobs([
//       { id: 1, title: "Software Engineer Intern", company: "Acme", location: "Remote" },
//       { id: 2, title: "Data Analyst", company: "Globex", location: "Madison, WI" },
//       { id: 3, title: "Frontend Developer", company: "Initech", location: "Austin, TX" },
//       { id: 4, title: "Project Coordinator", company: "Umbrella Corp", location: "Chicago, IL" },
//       { id: 5, title: "UX Designer", company: "Soylent", location: "New York, NY" },
//       { id: 6, title: "QA Tester", company: "Cyberdyne", location: "San Francisco, CA" },
//       { id: 7, title: "Backend Engineer", company: "Wayne Enterprises", location: "Gotham City" },
//       { id: 8, title: "DevOps Engineer", company: "Oscorp", location: "New York, NY" },
//     ]);
//   }, []);

//   const handleLogout = () => {
//     localStorage.removeItem("user");
//     navigate("/");
//   };

//   const handleAccountInfo = () => {
//     navigate("/account");
//   };

//   return (
//     <div
//       style={{
//         display: "flex",
//         height: "100dvh", // ✅ full dynamic viewport height (works even on iOS)
//         width: "100dvw", // ✅ full dynamic viewport width
//         backgroundColor: "#121212",
//         color: "white",
//         fontFamily: "Arial, sans-serif",
//         overflow: "hidden", // ✅ never scroll horizontally
//         margin: 0,
//         padding: 0,
//       }}
//     >
//       {/* 🔹 Sidebar */}
//       <aside
//         style={{
//           flex: "0 0 20%", // ✅ relative size — takes up 20% of screen width
//           minWidth: "220px",
//           maxWidth: "320px",
//           backgroundColor: "#1b1b1b",
//           padding: "2vh 1.5vw",
//           display: "flex",
//           flexDirection: "column",
//           overflowY: "auto",
//           overflowX: "hidden",
//           boxSizing: "border-box",
//         }}
//       >
//         <h2 style={{ marginBottom: "24px", textAlign: "center" }}>Menu</h2>

//         <button
//           onClick={handleAccountInfo}
//           style={{
//             backgroundColor: "#4CAF50",
//             color: "white",
//             border: "none",
//             borderRadius: "8px",
//             padding: "10px",
//             cursor: "pointer",
//             marginBottom: "10px",
//             fontSize: "1rem",
//           }}
//         >
//           Account Info
//         </button>

//         <button
//           onClick={handleLogout}
//           style={{
//             backgroundColor: "#ff5c5c",
//             color: "white",
//             border: "none",
//             borderRadius: "8px",
//             padding: "10px",
//             cursor: "pointer",
//             marginBottom: "20px",
//             fontSize: "1rem",
//           }}
//         >
//           Log Out
//         </button>

//         <h3 style={{ marginTop: "10px", fontSize: "1.1rem" }}>Filters</h3>
//         <p style={{ color: "#bbb", fontSize: "0.9rem" }}>
//           (Coming soon: search, company, location, etc.)
//         </p>
//       </aside>

//       {/* 🔹 Job Board */}
//       <main
//         style={{
//           flex: "1 1 auto", // ✅ fills the rest of the space
//           height: "100%",
//           overflowY: "auto",
//           overflowX: "hidden",
//           padding: "3vh 3vw",
//           boxSizing: "border-box",
//         }}
//       >
//         <h1 style={{ marginBottom: "3vh", fontSize: "2.2rem" }}>Job Board</h1>

//         <div
//           style={{
//             display: "grid",
//             gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
//             gap: "1.5rem",
//             width: "100%",
//             boxSizing: "border-box",
//           }}
//         >
//           {jobs.map((j) => (
//             <div
//               key={j.id}
//               style={{
//                 borderRadius: "10px",
//                 background: "#1e1e1e",
//                 padding: "1.5rem",
//                 textAlign: "left",
//                 boxShadow: "0 3px 6px rgba(0,0,0,0.35)",
//                 transition: "transform 0.2s, box-shadow 0.2s",
//                 cursor: "pointer",
//                 height: "auto",
//                 display: "flex",
//                 flexDirection: "column",
//                 justifyContent: "space-between",
//               }}
//               onMouseEnter={(e) => {
//                 e.currentTarget.style.transform = "translateY(-3px)";
//                 e.currentTarget.style.boxShadow = "0 6px 12px rgba(0,0,0,0.45)";
//               }}
//               onMouseLeave={(e) => {
//                 e.currentTarget.style.transform = "none";
//                 e.currentTarget.style.boxShadow = "0 3px 6px rgba(0,0,0,0.35)";
//               }}
//             >
//               <div>
//                 <h3 style={{ marginBottom: "6px", fontSize: "1.1rem" }}>{j.title}</h3>
//                 <p style={{ margin: "3px 0", color: "#aaa" }}>
//                   <strong>Company:</strong> {j.company}
//                 </p>
//                 <p style={{ margin: "3px 0", color: "#aaa" }}>
//                   <strong>Location:</strong> {j.location}
//                 </p>
//               </div>

//               <button
//                 style={{
//                   marginTop: "6px",
//                   backgroundColor: "#2196F3",
//                   color: "white",
//                   border: "none",
//                   borderRadius: "6px",
//                   padding: "8px 12px",
//                   cursor: "pointer",
//                   fontSize: "0.9rem",
//                   alignSelf: "flex-start",
//                 }}
//               >
//                 View Details
//               </button>
//             </div>
//           ))}
//         </div>
//       </main>
//     </div>
//   );
// }


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function JobBoardPage({ user }) {
  const [jobs, setJobs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    setJobs([
      { id: 1, title: "Software Engineer Intern", company: "Acme", location: "Remote" },
      { id: 2, title: "Data Analyst", company: "Globex", location: "Madison, WI" },
      { id: 3, title: "Frontend Developer", company: "Initech", location: "Austin, TX" },
      { id: 4, title: "Project Coordinator", company: "Umbrella Corp", location: "Chicago, IL" },
      { id: 5, title: "UX Designer", company: "Soylent", location: "New York, NY" },
      { id: 6, title: "QA Tester", company: "Cyberdyne", location: "San Francisco, CA" },
      { id: 7, title: "Backend Engineer", company: "Wayne Enterprises", location: "Gotham City" },
      { id: 8, title: "DevOps Engineer", company: "Oscorp", location: "New York, NY" },
    ]);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const handleAccountInfo = () => {
    navigate("/account");
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        height: "100dvh", // ✅ dynamic viewport height (no gaps)
        width: "100dvw", // ✅ full viewport width
        margin: 0,
        padding: 0,
        overflow: "hidden", // ✅ no scrollbars on container
        backgroundColor: "#121212",
        color: "white",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* 🔹 Sidebar */}
      <aside
        style={{
          flex: "0 0 20%",
          minWidth: "220px",
          maxWidth: "320px",
          backgroundColor: "#1b1b1b",
          padding: "2vh 1.5vw",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
          overflowX: "hidden",
          boxSizing: "border-box",
          scrollbarWidth: "thin",
        }}
      >
        <h2 style={{ marginBottom: "24px", textAlign: "center" }}>Menu</h2>

        <button
          onClick={handleAccountInfo}
          style={{
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "8px",
            padding: "10px",
            cursor: "pointer",
            marginBottom: "10px",
            fontSize: "1rem",
          }}
        >
          Account Info
        </button>

        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "#ff5c5c",
            color: "white",
            border: "none",
            borderRadius: "8px",
            padding: "10px",
            cursor: "pointer",
            marginBottom: "20px",
            fontSize: "1rem",
          }}
        >
          Log Out
        </button>

        <h3 style={{ marginTop: "10px", fontSize: "1.1rem" }}>Filters</h3>
        <p style={{ color: "#bbb", fontSize: "0.9rem" }}>
          (Coming soon: search, company, location, etc.)
        </p>
      </aside>

      {/* 🔹 Job Board */}
      <main
        style={{
          flex: "1 1 auto",
          height: "100%",
          overflowY: "auto",
          overflowX: "hidden",
          padding: "3vh 3vw",
          boxSizing: "border-box",
          scrollbarWidth: "thin",
        }}
      >
        <h1 style={{ marginBottom: "3vh", fontSize: "2.2rem" }}>Job Board</h1>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "1.5rem",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          {jobs.map((j) => (
            <div
              key={j.id}
              style={{
                borderRadius: "10px",
                background: "#1e1e1e",
                padding: "1.5rem",
                textAlign: "left",
                boxShadow: "0 3px 6px rgba(0,0,0,0.35)",
                transition: "transform 0.2s, box-shadow 0.2s",
                cursor: "pointer",
                height: "auto",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 6px 12px rgba(0,0,0,0.45)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "none";
                e.currentTarget.style.boxShadow = "0 3px 6px rgba(0,0,0,0.35)";
              }}
            >
              <div>
                <h3 style={{ marginBottom: "6px", fontSize: "1.1rem" }}>{j.title}</h3>
                <p style={{ margin: "3px 0", color: "#aaa" }}>
                  <strong>Company:</strong> {j.company}
                </p>
                <p style={{ margin: "3px 0", color: "#aaa" }}>
                  <strong>Location:</strong> {j.location}
                </p>
              </div>

              <button
                style={{
                  marginTop: "6px",
                  backgroundColor: "#2196F3",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  padding: "8px 12px",
                  cursor: "pointer",
                  fontSize: "0.9rem",
                  alignSelf: "flex-start",
                }}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
