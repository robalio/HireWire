import React from "react";

function formatKey(key) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function UserDetails({ user }) {
  if (!user) return null;

  //const entries = Object.entries(user);
  const entries = Object.entries(user).filter(([key]) => key !== "password"); //filter out password

  return (
    <div style={{ display: "inline-block", textAlign: "left" }}>
      <h2 style={{ textAlign: "center" }}>User Details</h2>
      <table
        style={{
          borderCollapse: "collapse",
          minWidth: "360px",
          border: "1px solid #ddd",
        }}
      >
        <tbody>
          {entries.map(([key, value]) => (
            <tr key={key}>
              <th
                style={{
                  textAlign: "left",
                  padding: "8px 12px",
                  borderBottom: "1px solid #eee",
                  background: "#fafafa",
                  width: "40%",
                  whiteSpace: "nowrap",
                }}
              >
                {formatKey(key)}
              </th>
              <td
                style={{
                  padding: "8px 12px",
                  borderBottom: "1px solid #eee",
                }}
              >
                {String(value)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserDetails;


