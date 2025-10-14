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
  if (!res.ok) throw new Error("Login failed");
  return res.json();
}
