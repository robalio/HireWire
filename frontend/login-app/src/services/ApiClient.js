// These functions handle communication between the React frontend and the backend API.
// The fetch() calls rely on Vite’s proxy setup (in vite.config.js) to automatically forward 
// any request starting with “/api” to the Spring Boot backend (running on port 8080)

const API_BASE = "http://localhost:8080";  // **** added for VM deployment ****

// checks if  frontend can reach the backend (debugging)
export async function pingBackend() {
  const res = await fetch(`${API_BASE}/api/ping`); // vite forwards this to http://localhost:8080/api/ping
  if (!res.ok) throw new Error("Ping failed");
  return res.json();
}

// sends a POST request to backend w user’s login info
export async function loginUser(credentials) { // credentials is defined in Login.jsx
  const res = await fetch(`${API_BASE}/api/login`, { // handled by backend /api/login endpoint
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials), // turns user login info into JSON so it can be sent to the backend
  });
  if (res.status === 401) {
    return { success: false, message: "Username or password incorrect" }; // backend rejected login
  }
  if (!res.ok) throw new Error("Login failed"); // diff server error
  return res.json(); // server’s response output in console
}

// sends new user info to the backend to create an account
export async function signupUser(applicant) { // triggered by signup button
  const payload = {
    first_name: applicant.firstName,
    last_name: applicant.lastName,
    email: applicant.email,
    username: applicant.username,
    password: applicant.password
  };

  const res = await fetch(`${API_BASE}/api/signup`, { // vite forwards this to http://localhost:8080/api/signup
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload), // turns payload into JSON so it can be sent to the backend
  });

  if (res.status === 409) {
    return { success: false, message: "Email or username already in use" };
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to create account");
  }

  const data = await res.json();
  // return confirmation from backend to consoles
  return {
    success: true,
    message: "Account created successfully",
    user: data,
  };
}

// retrieves a specific job posting by ID from the backend
export async function getJobById(id) {
  const res = await fetch(`${API_BASE}/api/jobs/${id}`); // vite proxies this to http://localhost:8080/api/jobs/{id}

  if (res.status === 404) {
    return { success: false, message: "Job not found" };
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to fetch job details");
  }

  const data = await res.json();
  return {
    success: true,
    job: data,
  };
}

//added to support "similar jobs" section of jobdetailspage 
export async function getAllJobs() {
  const res = await fetch(`${API_BASE}/api/jobs`);  //backend endpoint exists in JobController.java

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to load all jobs");
  }

  const data = await res.json();

  return {
    success: true,
    jobs: data,  //matches the .jobs used in JobDetailsPage.jsx
  };
}

// UPLOAD a resume file using multipart/form-data POST
export async function uploadResume(file, applicantId) {
  if (!applicantId) {
    throw new Error("Missing applicant id for resume upload");
  }

  const formData = new FormData();
  formData.append("resume", file); // key "resume" must match backend expectation

  const res = await fetch(`${API_BASE}/api/me/resume`, {
    method: "POST",
    headers: {
      "X-Applicant-Id": String(applicantId),
    },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to upload resume");
  }

  return res.json(); // backend returns upload metadata
}

// DOWNLOAD the resume PDF
export async function downloadResume(applicantId) {
  if (!applicantId) {
    throw new Error("Missing applicant id for resume download");
  }

  const res = await fetch(`${API_BASE}/api/me/resume`, {
    method: "GET",
    headers: {
      "X-Applicant-Id": String(applicantId),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to download resume");
  }

  const blob = await res.blob(); // convert response to Blob for PDF download
  return blob;
}

// Fetch the latest applicant profile (without the binary resume)
export async function fetchApplicantProfile(applicantId) {
  if (!applicantId) {
    throw new Error("Missing applicant id for profile fetch");
  }

  const res = await fetch(`/api/applicants/${applicantId}`);

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to load applicant profile");
  }

  return res.json();
}

// Delete the stored resume and related metadata
export async function deleteResume(applicantId) {
  if (!applicantId) {
    throw new Error("Missing applicant id for resume deletion");
  }

  const res = await fetch("/api/me/resume", {
    method: "DELETE",
    headers: {
      "X-Applicant-Id": String(applicantId),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to delete resume");
  }

  return res.json();
}

// Submit an application for a job
export async function submitApplication(jobId, applicantId) {
  if (!jobId) {
    throw new Error("Missing job id for application submission");
  }
  if (!applicantId) {
    throw new Error("Missing applicant id for application submission");
  }

  const res = await fetch(`${API_BASE}/api/jobs/${jobId}/applications`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ applicant_id: applicantId }),
  });

  if (res.status === 404) {
    const errorData = await res.json().catch(() => ({}));
    return { success: false, message: errorData.error || "Job or applicant not found" };
  }

  if (res.status === 409) {
    const errorData = await res.json().catch(() => ({}));
    return { success: false, message: errorData.error || "Already applied to this job" };
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to submit application");
  }

  const data = await res.json();
  return {
    success: true,
    application: data,
  };
}

// Get all applications for a specific applicant
export async function getUserApplications(applicantId) {
  if (!applicantId) {
    throw new Error("Missing applicant id for fetching applications");
  }

  const res = await fetch(`${API_BASE}/api/${applicantId}/applications`);

  if (res.status === 404) {
    const errorData = await res.json().catch(() => ({}));
    return { success: false, message: errorData.error || "No applications found" };
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || "Failed to fetch applications");
  }

  const data = await res.json();
  return {
    success: true,
    applications: Array.isArray(data) ? data : [],
  };
}