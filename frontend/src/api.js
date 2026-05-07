const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? "http://localhost:8080/api"
    : "/api");

async function request(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {})
  };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new Error("Cannot reach the backend server. Start Spring Boot on http://localhost:8080.");
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload?.message
        ? payload.message
        : "Request failed";
    throw new Error(message);
  }

  return payload;
}

export const api = {
  login(data) {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },
  registerPatient(data) {
    return request("/patients/register", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },
  registerDoctor(data) {
    return request("/doctors/register", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },
  getDoctors() {
    return request("/doctors");
  },
  bookAppointment(data) {
    return request("/appointments/book", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },
  getDoctorAppointments(doctorId) {
    return request(`/appointments/doctor/${doctorId}`);
  },
  getPatientAppointments(patientId) {
    return request(`/appointments/patient/${patientId}`);
  },
  updateAppointmentStatus(appointmentId, status) {
    return request(`/appointments/${appointmentId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
  },
  createPrescription(data) {
    return request("/prescriptions", {
      method: "POST",
      body: JSON.stringify(data)
    });
  },
  getDoctorPrescriptions(doctorId) {
    return request(`/prescriptions/doctor/${doctorId}`);
  },
  getPatientPrescriptions(patientId) {
    return request(`/prescriptions/patient/${patientId}`);
  }
};
