export async function pingBackend() {
  const res = await fetch("/api/ping");
  if (!res.ok) throw new Error("Ping failed");
  return res.json();
}

export async function loginUser(credentials) {
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  if (res.status === 401) {
    return { success: false, message: "User not found" };
  }
  if (!res.ok) throw new Error("Login failed");
  return res.json();
}

export async function signupUser(applicant) {
  const payload = {
    first_name: applicant.firstName,
    last_name: applicant.lastName,
    email: applicant.email,
    username: applicant.username,
  };

  const res = await fetch("/api/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to create account");
  }

  return res.json();
}