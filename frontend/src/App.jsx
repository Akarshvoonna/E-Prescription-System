import { useEffect, useMemo, useState } from "react";
import { api } from "./api";

const SESSION_KEY = "eprescription_session";

function createMedicalVisual(title, subtitle, toneA, toneB, pulse) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${toneA}"/>
          <stop offset="100%" stop-color="${toneB}"/>
        </linearGradient>
      </defs>
      <rect width="900" height="620" rx="34" fill="url(#bg)"/>
      <circle cx="760" cy="120" r="110" fill="${pulse}" opacity="0.18"/>
      <circle cx="150" cy="520" r="140" fill="${pulse}" opacity="0.12"/>
      <rect x="72" y="86" width="756" height="448" rx="28" fill="#081821" opacity="0.88" stroke="rgba(255,255,255,0.14)"/>
      <rect x="110" y="132" width="212" height="126" rx="22" fill="${pulse}" opacity="0.9"/>
      <rect x="350" y="136" width="414" height="18" rx="9" fill="#d8f1f0" opacity="0.88"/>
      <rect x="350" y="174" width="298" height="18" rx="9" fill="#d8f1f0" opacity="0.52"/>
      <rect x="110" y="298" width="654" height="26" rx="13" fill="#0f7f82" opacity="0.88"/>
      <rect x="110" y="348" width="580" height="26" rx="13" fill="#0f7f82" opacity="0.56"/>
      <rect x="110" y="398" width="500" height="26" rx="13" fill="#0f7f82" opacity="0.42"/>
      <rect x="110" y="462" width="220" height="24" rx="12" fill="${pulse}" opacity="0.9"/>
      <text x="144" y="208" fill="#ffffff" font-size="56" font-family="Segoe UI, Arial, sans-serif" font-weight="700">eRx</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const patientDefaults = {
  name: "",
  email: "",
  password: "",
  phone: "",
  age: "",
  gender: "Male"
};

const doctorDefaults = {
  name: "",
  email: "",
  password: "",
  phone: "",
  specialization: "",
  experience: "",
  consultationFee: ""
};

const appointmentDefaults = {
  doctorId: "",
  appointmentDate: "",
  appointmentTime: ""
};

const prescriptionDefaults = {
  appointmentId: "",
  diagnosis: "",
  symptoms: "",
  notes: "",
  medicines: [{ name: "", dosage: "", frequency: "", duration: "" }]
};

const portalMeta = {
  patient: {
    title: "Patient Access",
    subtitle: "Consultations, prescriptions, and follow-up care in one polished hospital workspace.",
    demoEmail: "patient@demo.com",
    accent: "Care access",
    gif: createMedicalVisual(
      "Patient journey",
      "Appointments, reports, and prescriptions in one place",
      "#0c2437",
      "#13536a",
      "#2ec7c9"
    )
  },
  doctor: {
    title: "Doctor Access",
    subtitle: "A clinical workspace for reviewing requests and issuing digital prescriptions with clarity.",
    demoEmail: "doctor@demo.com",
    accent: "Clinical access",
    gif: createMedicalVisual(
      "Doctor workflow",
      "Review patients, approve visits, and issue treatment",
      "#09142d",
      "#13395d",
      "#26b4d8"
    )
  }
};

const landingVisuals = {
  hero: {
    title: "Connected care experience",
    description: "Live hospital workflows, digital records, and guided treatment access in one visual space.",
    media: createMedicalVisual(
      "Connected care",
      "Digital records and guided prescribing",
      "#081520",
      "#0e5062",
      "#30d5c8"
    )
  },
  auth: {
    title: "Portal walkthrough",
    description: "Quick visuals to help users understand the digital consultation flow before signing in.",
    mediaA: createMedicalVisual(
      "Clinical workspace",
      "Fast review and treatment actions",
      "#0a1830",
      "#124766",
      "#2db7d4"
    ),
    mediaB: createMedicalVisual(
      "Care workspace",
      "Simple access for patients and follow-up",
      "#0c1f2e",
      "#10556b",
      "#32c8b6"
    )
  }
};

function App() {
  const [session, setSession] = useState(() => {
    const saved = window.localStorage.getItem(SESSION_KEY);
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
  });
  const [portal, setPortal] = useState(session?.user?.role || null);
  const [authMode, setAuthMode] = useState("signin");
  const [patientTab, setPatientTab] = useState("overview");
  const [doctorTab, setDoctorTab] = useState("overview");
  const [signinForm, setSigninForm] = useState({
    email: "patient@demo.com",
    password: "password"
  });
  const [patientForm, setPatientForm] = useState(patientDefaults);
  const [doctorForm, setDoctorForm] = useState(doctorDefaults);
  const [appointmentForm, setAppointmentForm] = useState(appointmentDefaults);
  const [prescriptionForm, setPrescriptionForm] = useState(prescriptionDefaults);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [message, setMessage] = useState({
    type: "info",
    text: "Select an access area to continue."
  });

  useEffect(() => {
    loadDoctors();
  }, []);

  useEffect(() => {
    if (session) {
      refreshDashboard(session);
    } else {
      setAppointments([]);
      setPrescriptions([]);
    }
  }, [session]);

  const acceptedAppointments = useMemo(
    () => appointments.filter((item) => item.status === "ACCEPTED"),
    [appointments]
  );
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const pendingAppointments = useMemo(
    () => appointments.filter((item) => item.status === "PENDING"),
    [appointments]
  );
  const writableAppointments = useMemo(
    () =>
      acceptedAppointments.filter(
        (appointment) =>
          !prescriptions.some((prescription) => prescription.appointment?.id === appointment.id)
      ),
    [acceptedAppointments, prescriptions]
  );

  async function loadDoctors() {
    try {
      setDoctors(await api.getDoctors());
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    }
  }

  async function refreshDashboard(currentSession = session) {
    if (!currentSession) {
      return;
    }
    setDashboardLoading(true);
    try {
      if (currentSession.user.role === "doctor") {
        const [nextAppointments, nextPrescriptions] = await Promise.all([
          api.getDoctorAppointments(currentSession.user.id),
          api.getDoctorPrescriptions(currentSession.user.id)
        ]);
        setAppointments(nextAppointments);
        setPrescriptions(nextPrescriptions);
      } else {
        const [nextAppointments, nextPrescriptions] = await Promise.all([
          api.getPatientAppointments(currentSession.user.id),
          api.getPatientPrescriptions(currentSession.user.id)
        ]);
        setAppointments(nextAppointments);
        setPrescriptions(nextPrescriptions);
      }
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setDashboardLoading(false);
    }
  }

  function saveSession(nextSession) {
    setSession(nextSession);
    setPortal(nextSession.user.role);
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    setMessage({ type: "success", text: `Welcome, ${nextSession.user.name}.` });
  }

  function leavePortal() {
    setPortal(null);
    setAuthMode("signin");
    setSigninForm({ email: "patient@demo.com", password: "password" });
      setMessage({ type: "info", text: "Select an access area to continue." });
  }

  function logout() {
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null);
    setPortal(null);
    setPatientTab("overview");
    setDoctorTab("overview");
    setPrescriptionForm(prescriptionDefaults);
    setMessage({ type: "info", text: "You have been signed out." });
  }

  async function handleSignin(event) {
    event.preventDefault();
    setLoading(true);
    try {
      const data = await api.login({ ...signinForm, role: portal });
      saveSession(data);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handlePatientSignup(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await api.registerPatient({ ...patientForm, age: Number(patientForm.age) });
      const data = await api.login({
        email: patientForm.email,
        password: patientForm.password,
        role: "patient"
      });
      setPatientForm(patientDefaults);
      saveSession(data);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleDoctorSignup(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await api.registerDoctor({
        ...doctorForm,
        experience: Number(doctorForm.experience),
        consultationFee: Number(doctorForm.consultationFee)
      });
      const data = await api.login({
        email: doctorForm.email,
        password: doctorForm.password,
        role: "doctor"
      });
      setDoctorForm(doctorDefaults);
      saveSession(data);
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleBookAppointment(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await api.bookAppointment({
        ...appointmentForm,
        doctorId: Number(appointmentForm.doctorId),
        patientId: session.user.id
      });
      setAppointmentForm(appointmentDefaults);
      await refreshDashboard();
      setPatientTab("appointments");
      setMessage({ type: "success", text: "Appointment request submitted." });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusUpdate(id, status) {
    setLoading(true);
    try {
      await api.updateAppointmentStatus(id, status);
      await refreshDashboard();
      setMessage({ type: "success", text: `Appointment marked as ${status.toLowerCase()}.` });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleCreatePrescription(event) {
    event.preventDefault();
    setLoading(true);
    try {
      await api.createPrescription({
        ...prescriptionForm,
        appointmentId: Number(prescriptionForm.appointmentId),
        doctorId: session.user.id,
        medicines: prescriptionForm.medicines.map((medicine) => ({ ...medicine }))
      });
      setPrescriptionForm(prescriptionDefaults);
      await refreshDashboard();
      setDoctorTab("prescriptions");
      setMessage({ type: "success", text: "Prescription issued successfully." });
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setLoading(false);
    }
  }

  function updateMedicine(index, field, value) {
    const next = [...prescriptionForm.medicines];
    next[index] = { ...next[index], [field]: value };
    setPrescriptionForm({ ...prescriptionForm, medicines: next });
  }

  function addMedicine() {
    setPrescriptionForm({
      ...prescriptionForm,
      medicines: [...prescriptionForm.medicines, { name: "", dosage: "", frequency: "", duration: "" }]
    });
  }

  function removeMedicine(index) {
    if (prescriptionForm.medicines.length === 1) {
      return;
    }
    setPrescriptionForm({
      ...prescriptionForm,
      medicines: prescriptionForm.medicines.filter((_, current) => current !== index)
    });
  }

  function openPortal(role) {
    setPortal(role);
    setAuthMode("signin");
    setSigninForm({ email: portalMeta[role].demoEmail, password: "password" });
    setMessage({ type: "info", text: `${portalMeta[role].title} selected.` });
  }

  function formatPrescriptionDate(value) {
    if (!value) return "N/A";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function downloadPrescription(prescription) {
    const doctorName = prescription.appointment?.doctor?.name || "Doctor";
    const patientName = prescription.appointment?.patient?.name || session?.user?.name || "Patient";
    const patientAge = prescription.appointment?.patient?.age || session?.user?.age || "N/A";
    const patientGender = prescription.appointment?.patient?.gender || session?.user?.gender || "N/A";
    const doctorSpecialization = prescription.appointment?.doctor?.specialization || "Specialist";
    const diagnosis = prescription.diagnosis || "N/A";
    const symptoms = prescription.symptoms || "N/A";
    const notes = prescription.notes || "N/A";
    const medicineRows = (prescription.medicines || [])
      .map(
        (medicine, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${medicine.name || "Medicine"}</td>
            <td>${medicine.dosage || "As advised"}</td>
            <td>${medicine.frequency || "As advised"}</td>
            <td>${medicine.duration || "As advised"}</td>
          </tr>
        `
      )
      .join("");

    const printWindow = window.open("", "_blank", "width=960,height=900");
    if (!printWindow) {
      setMessage({
        type: "error",
        text: "Allow pop-ups to open the printable prescription view."
      });
      return;
    }

    const doc = printWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Prescription ${prescription.id ?? ""}</title>
          <style>
            :root {
              color-scheme: light;
              --ink: #143042;
              --muted: #607788;
              --line: #d7e4ea;
              --panel: #ffffff;
              --accent: #0f7f82;
              --accent-soft: #e8f6f5;
            }
            * { box-sizing: border-box; }
            body {
              margin: 0;
              background: #eef4f6;
              font-family: "Segoe UI", Arial, sans-serif;
              color: var(--ink);
            }
            .sheet {
              width: 210mm;
              min-height: 297mm;
              margin: 24px auto;
              padding: 22mm 18mm;
              background: var(--panel);
              box-shadow: 0 16px 42px rgba(20, 48, 66, 0.12);
            }
            .topbar,
            .meta-grid,
            .signature-row {
              display: flex;
              justify-content: space-between;
              gap: 18px;
            }
            .brand {
              display: flex;
              align-items: center;
              gap: 14px;
            }
            .brand-badge {
              width: 54px;
              height: 54px;
              border-radius: 16px;
              display: grid;
              place-items: center;
              background: linear-gradient(135deg, #0f7f82, #0b5768);
              color: #fff;
              font-weight: 800;
              letter-spacing: 0.08em;
            }
            .brand-copy small,
            .meta-card span,
            .section span,
            .footer-note {
              color: var(--muted);
            }
            .brand-copy h1 {
              margin: 4px 0 0;
              font-size: 28px;
              line-height: 1.1;
            }
            .rx-chip {
              padding: 10px 16px;
              border-radius: 999px;
              background: var(--accent-soft);
              color: var(--accent);
              font-weight: 700;
              align-self: flex-start;
            }
            .meta-grid {
              margin: 26px 0 20px;
              flex-wrap: wrap;
            }
            .meta-card {
              flex: 1 1 180px;
              padding: 14px 16px;
              border: 1px solid var(--line);
              border-radius: 16px;
              background: #fbfdfe;
            }
            .meta-card strong,
            .section strong {
              display: block;
              margin-top: 6px;
            }
            .section {
              margin-top: 20px;
              padding: 16px 18px;
              border: 1px solid var(--line);
              border-radius: 18px;
              background: #fcfeff;
            }
            .section p {
              margin: 8px 0 0;
              line-height: 1.6;
              white-space: pre-wrap;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              overflow: hidden;
              border-radius: 16px;
            }
            thead {
              background: var(--accent-soft);
            }
            th, td {
              padding: 12px 10px;
              border-bottom: 1px solid var(--line);
              text-align: left;
              vertical-align: top;
            }
            th {
              color: var(--accent);
              font-size: 13px;
              text-transform: uppercase;
              letter-spacing: 0.06em;
            }
            .signature-row {
              margin-top: 34px;
              align-items: end;
            }
            .signature-block {
              min-width: 220px;
              padding-top: 18px;
              border-top: 1px solid var(--line);
              text-align: right;
            }
            .footer-note {
              margin-top: 18px;
              font-size: 13px;
              text-align: center;
            }
            @media print {
              body {
                background: #fff;
              }
              .sheet {
                width: auto;
                min-height: auto;
                margin: 0;
                padding: 16mm;
                box-shadow: none;
              }
            }
          </style>
        </head>
        <body>
          <main class="sheet">
            <section class="topbar">
              <div class="brand">
                <div class="brand-badge">eRx</div>
                <div class="brand-copy">
                  <small>Electronic Prescription</small>
                  <h1>MediFlow Care</h1>
                </div>
              </div>
              <div class="rx-chip">Prescription #${prescription.id ?? "N/A"}</div>
            </section>

            <section class="meta-grid">
              <article class="meta-card">
                <span>Patient</span>
                <strong>${patientName}</strong>
              </article>
              <article class="meta-card">
                <span>Age / Gender</span>
                <strong>${patientAge} / ${patientGender}</strong>
              </article>
              <article class="meta-card">
                <span>Doctor</span>
                <strong>${doctorName}</strong>
              </article>
              <article class="meta-card">
                <span>Specialization</span>
                <strong>${doctorSpecialization}</strong>
              </article>
              <article class="meta-card">
                <span>Date</span>
                <strong>${formatPrescriptionDate(prescription.prescriptionDate)}</strong>
              </article>
            </section>

            <section class="section">
              <span>Symptoms</span>
              <p>${symptoms}</p>
            </section>

            <section class="section">
              <span>Diagnosis</span>
              <p>${diagnosis}</p>
            </section>

            <section class="section">
              <span>Medicines</span>
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  ${medicineRows || '<tr><td colspan="5">No medicines listed.</td></tr>'}
                </tbody>
              </table>
            </section>

            <section class="section">
              <span>Notes</span>
              <p>${notes}</p>
            </section>

            <section class="signature-row">
              <div>
                <strong>Generated from the ePrescription portal</strong>
                <div class="footer-note">Use your browser's Save as PDF option in the print dialog.</div>
              </div>
              <div class="signature-block">
                <strong>${doctorName}</strong>
                <div>${doctorSpecialization}</div>
              </div>
            </section>
          </main>
        </body>
      </html>
    `);
    doc.close();
    printWindow.focus();
    printWindow.print();
  }

  function renderLanding() {
    return (
      <main className="marketing-shell">
        <section className="marketing-panel">
          <header className="marketing-topbar">
            <div className="brand-mark">
              <span className="brand-icon" aria-hidden="true">
                eRx
              </span>
              <div className="brand-copy">
                <span className="brand-eyebrow">Electronic</span>
                <strong>Prescription</strong>
              </div>
            </div>
          </header>

          <div className="marketing-intro-band">
            <div className="marketing-copy">
              <p className="kicker">Hospital ePrescription Suite</p>
              <h1>Electronic prescription access for doctors and patients in one clear workspace.</h1>
              <p className="lead">
                Consultations, prescriptions, and care access are organized in a simple digital
                flow so users can understand where to start and move between each portal easily.
              </p>
              <div className={`notice ${message.type}`}>{message.text}</div>
            </div>

            <aside className="hero-visual-card compact-hero-card">
              <div className="hero-visual-copy">
                <p className="panel-label">Care Preview</p>
                <h3>{landingVisuals.hero.title}</h3>
                <span>{landingVisuals.hero.description}</span>
              </div>
              <div className="hero-media-frame">
                <img
                  src={landingVisuals.hero.media}
                  alt="Animated hospital dashboard preview"
                  className="hero-media"
                />
                <div className="media-caption">
                  <strong>MediFlow Care</strong>
                  <span>Digital consultations, prescribing, and follow-up access</span>
                </div>
              </div>
            </aside>
          </div>

          <div className="portal-card-grid portal-card-grid-top">
            {["doctor", "patient"].map((role) => (
              <article className="portal-card aligned-portal-card" key={role}>
                <div className="portal-card-header">
                  <span className="portal-chip">{portalMeta[role].accent}</span>
                  <h2>{portalMeta[role].title}</h2>
                </div>
                <p>{portalMeta[role].subtitle}</p>
                <div className="portal-demo">
                  <span>Demo access</span>
                  <strong>{portalMeta[role].demoEmail}</strong>
                  <small>Password: password</small>
                </div>
                <button className="primary-button" onClick={() => openPortal(role)}>
                  Enter {portalMeta[role].title}
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>
    );
  }

  function renderAuthPortal() {
    const copy = portalMeta[portal];
    return (
      <main className="portal-shell">
        <aside className="auth-sidebar">
          <button className="text-button" onClick={leavePortal}>Back to access selection</button>
          <p className="kicker">{copy.title}</p>
          <h1>{copy.subtitle}</h1>
          <div className="auth-media-stack">
            <div className="sidebar-gif-card primary-media-card">
              <img src={copy.gif} alt={`${copy.title} animated healthcare illustration`} className="sidebar-gif" />
            </div>
            <div className="auth-media-note">
              <strong>{landingVisuals.auth.title}</strong>
              <span>{landingVisuals.auth.description}</span>
            </div>
          </div>
        </aside>
        <section className="auth-panel">
          <div className="auth-header">
            <div>
              <p className="panel-label">{copy.title}</p>
              <h2>{authMode === "signin" ? "Secure sign in" : "Create account"}</h2>
            </div>
            <div className="auth-switch">
              <button type="button" className={authMode === "signin" ? "active" : ""} onClick={() => setAuthMode("signin")}>Sign in</button>
              <button type="button" className={authMode === "signup" ? "active" : ""} onClick={() => setAuthMode("signup")}>Sign up</button>
            </div>
          </div>

          {authMode === "signin" ? (
            <form className="form-layout" onSubmit={handleSignin}>
              <label>Email<input type="email" value={signinForm.email} onChange={(e) => setSigninForm({ ...signinForm, email: e.target.value })} required /></label>
              <label>Password<input type="password" value={signinForm.password} onChange={(e) => setSigninForm({ ...signinForm, password: e.target.value })} required /></label>
              <button className="primary-button" disabled={loading}>{loading ? "Signing in..." : `Sign in to ${copy.title}`}</button>
            </form>
          ) : portal === "patient" ? (
            <form className="form-layout" onSubmit={handlePatientSignup}>
              <div className="field-grid">
                <label>Full name<input value={patientForm.name} onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })} required /></label>
                <label>Email<input type="email" value={patientForm.email} onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })} required /></label>
              </div>
              <div className="field-grid">
                <label>Password<input type="password" value={patientForm.password} onChange={(e) => setPatientForm({ ...patientForm, password: e.target.value })} required /></label>
                <label>Phone<input value={patientForm.phone} onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })} required /></label>
              </div>
              <div className="field-grid">
                <label>Age<input type="number" min="1" value={patientForm.age} onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })} required /></label>
                <label>Gender<select value={patientForm.gender} onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></label>
              </div>
              <button className="primary-button" disabled={loading}>{loading ? "Creating..." : "Create patient account"}</button>
            </form>
          ) : (
            <form className="form-layout" onSubmit={handleDoctorSignup}>
              <div className="field-grid">
                <label>Full name<input value={doctorForm.name} onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })} required /></label>
                <label>Email<input type="email" value={doctorForm.email} onChange={(e) => setDoctorForm({ ...doctorForm, email: e.target.value })} required /></label>
              </div>
              <div className="field-grid">
                <label>Password<input type="password" value={doctorForm.password} onChange={(e) => setDoctorForm({ ...doctorForm, password: e.target.value })} required /></label>
                <label>Phone<input value={doctorForm.phone} onChange={(e) => setDoctorForm({ ...doctorForm, phone: e.target.value })} required /></label>
              </div>
              <label>Specialization<input value={doctorForm.specialization} onChange={(e) => setDoctorForm({ ...doctorForm, specialization: e.target.value })} required /></label>
              <div className="field-grid">
                <label>Experience<input type="number" min="0" value={doctorForm.experience} onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })} required /></label>
                <label>Consultation fee<input type="number" min="0" value={doctorForm.consultationFee} onChange={(e) => setDoctorForm({ ...doctorForm, consultationFee: e.target.value })} required /></label>
              </div>
              <button className="primary-button" disabled={loading}>{loading ? "Creating..." : "Create doctor account"}</button>
            </form>
          )}

          <div className={`notice ${message.type}`}>{message.text}</div>
        </section>
      </main>
    );
  }

  function renderPatientDashboard() {
    const selectedDoctor = doctors.find((doctor) => String(doctor.id) === appointmentForm.doctorId);

    return (
      <main className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <div>
            <p className="panel-label">Care Workspace</p>
            <h2>{session.user.name}</h2>
            <span className="sidebar-subtext">{session.user.email}</span>
          </div>
          <nav className="dashboard-nav">
            {["overview", "book", "appointments", "prescriptions"].map((tab) => (
              <button key={tab} className={patientTab === tab ? "active" : ""} onClick={() => setPatientTab(tab)}>
                {tab === "book" ? "Book Consultation" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
          <button className="ghost-button" onClick={logout}>Sign out</button>
        </aside>
        <section className="dashboard-content">
          <header className="dashboard-header">
            <div>
              <p className="panel-label">Patient Workspace</p>
              <h1>{patientTab === "book" ? "Book consultation" : patientTab === "appointments" ? "Your appointments" : patientTab === "prescriptions" ? "Your prescriptions" : "Care overview"}</h1>
            </div>
            <div className="header-actions">
              <button className="text-button" onClick={leavePortal}>Switch access</button>
              <button className="ghost-button" onClick={() => refreshDashboard()} disabled={dashboardLoading}>
                {dashboardLoading ? "Refreshing..." : "Refresh data"}
              </button>
            </div>
          </header>
          <div className={`notice ${message.type}`}>{message.text}</div>

          {patientTab === "overview" ? (
            <section className="content-panel">
              <div className="metric-row">
                <article className="metric-card"><span>Appointments</span><strong>{appointments.length}</strong><small>Your care timeline</small></article>
                <article className="metric-card"><span>Prescriptions</span><strong>{prescriptions.length}</strong><small>Organized treatment history</small></article>
                <article className="metric-card"><span>Doctors</span><strong>{doctors.length}</strong><small>Specialists available for consultation</small></article>
              </div>
              <div className="summary-card">
                <h3>Patient profile</h3>
                <div className="detail-grid">
                  <article><span>Name</span><strong>{session.user.name}</strong></article>
                  <article><span>Phone</span><strong>{session.user.phone}</strong></article>
                  <article><span>Age</span><strong>{session.user.age}</strong></article>
                  <article><span>Gender</span><strong>{session.user.gender}</strong></article>
                </div>
              </div>
              <div className="gif-spotlight">
                <div className="gif-spotlight-copy">
                  <p className="panel-label">Care Summary</p>
                  <h3>Track treatment progress through a cleaner hospital-style dashboard.</h3>
                  <span>Records, appointments, and prescriptions stay visible in one confident workflow.</span>
                </div>
                <img
                  src="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExMGRqNHluMGJvN2R2a3FuNnJybjJzYjB0cXZkOTFob2VlYzQwejlhMyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/3o7TKsQ8UQq0jS6QNO/giphy.gif"
                  alt="Animated health tracking"
                  className="gif-spotlight-media"
                />
              </div>
            </section>
          ) : null}

          {patientTab === "book" ? (
            <section className="content-panel">
              <form className="form-layout" onSubmit={handleBookAppointment}>
                <div className="booking-layout">
                  <div className="booking-form-panel">
                    <label>Select doctor
                      <select value={appointmentForm.doctorId} onChange={(e) => setAppointmentForm({ ...appointmentForm, doctorId: e.target.value })} required>
                        <option value="">Choose your doctor</option>
                        {doctors.map((doctor) => (
                          <option key={doctor.id} value={doctor.id}>{doctor.name} - {doctor.specialization}</option>
                        ))}
                      </select>
                    </label>
                    <div className="field-grid">
                      <label>Appointment date<input type="date" min={today} value={appointmentForm.appointmentDate} onChange={(e) => setAppointmentForm({ ...appointmentForm, appointmentDate: e.target.value })} required /></label>
                      <label>Appointment time<input type="time" value={appointmentForm.appointmentTime} onChange={(e) => setAppointmentForm({ ...appointmentForm, appointmentTime: e.target.value })} required /></label>
                    </div>
                    <button className="primary-button" disabled={loading}>{loading ? "Submitting..." : "Request consultation"}</button>
                  </div>
                  <aside className="booking-preview">
                    <p className="panel-label">Selected doctor</p>
                    {selectedDoctor ? (
                      <>
                        <h3>{selectedDoctor.name}</h3>
                        <span>{selectedDoctor.specialization}</span>
                        <div className="preview-details">
                          <article><span>Experience</span><strong>{selectedDoctor.experience} years</strong></article>
                          <article><span>Fee</span><strong>Rs. {selectedDoctor.consultationFee}</strong></article>
                          <article><span>Phone</span><strong>{selectedDoctor.phone}</strong></article>
                        </div>
                      </>
                    ) : (
                      <p className="placeholder-copy">Choose a specialist to preview consultation details here.</p>
                    )}
                  </aside>
                </div>
              </form>
            </section>
          ) : null}

          {patientTab !== "overview" && patientTab !== "book" ? (
            <section className="content-panel list-panel">
              {(patientTab === "appointments" ? appointments : prescriptions).length === 0 ? (
                <div className="empty-state">No {patientTab} found.</div>
              ) : patientTab === "appointments" ? (
                appointments.map((appointment) => (
                  <article className="record-card" key={appointment.id}>
                    <div><h3>{appointment.doctor?.name}</h3><p>{appointment.doctor?.specialization}</p></div>
                    <div className="record-meta">
                      <span>{appointment.appointmentDate}</span>
                      <span>{appointment.appointmentTime}</span>
                      <strong className={`status-pill ${appointment.status.toLowerCase()}`}>{appointment.status}</strong>
                    </div>
                  </article>
                ))
              ) : (
                prescriptions.map((prescription) => (
                  <article className="record-card" key={prescription.id}>
                    <div className="record-card-main">
                      <div className="record-card-copy">
                        <h3>{prescription.appointment?.doctor?.name}</h3>
                        <p>{prescription.diagnosis}</p>
                        <small className="record-support-text">
                          Issued on {formatPrescriptionDate(prescription.prescriptionDate)}
                        </small>
                      </div>
                      <button
                        className="ghost-button download-button"
                        onClick={() => downloadPrescription(prescription)}
                        type="button"
                      >
                        Download prescription
                      </button>
                    </div>
                    <div className="medicine-list">
                      {prescription.medicines?.map((medicine, index) => (
                        <span key={`${prescription.id}-${index}`}>
                          {medicine.name} - {medicine.dosage || "As advised"} - {medicine.duration || "Duration TBD"}
                        </span>
                      ))}
                    </div>
                  </article>
                ))
              )}
            </section>
          ) : null}
        </section>
      </main>
    );
  }

  function renderDoctorDashboard() {
    return (
      <main className="dashboard-shell">
        <aside className="dashboard-sidebar">
          <div>
            <p className="panel-label">Clinical Workspace</p>
            <h2>{session.user.name}</h2>
            <span className="sidebar-subtext">{session.user.specialization}</span>
          </div>
          <nav className="dashboard-nav">
            {["overview", "appointments", "write", "prescriptions"].map((tab) => (
              <button key={tab} className={doctorTab === tab ? "active" : ""} onClick={() => setDoctorTab(tab)}>
                {tab === "write" ? "Write Prescription" : tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
          <button className="ghost-button" onClick={logout}>Sign out</button>
        </aside>
        <section className="dashboard-content">
          <header className="dashboard-header">
            <div>
              <p className="panel-label">Doctor Workspace</p>
              <h1>{doctorTab === "appointments" ? "Manage appointments" : doctorTab === "write" ? "Write prescription" : doctorTab === "prescriptions" ? "Prescription history" : "Clinical overview"}</h1>
            </div>
            <div className="header-actions">
              <button className="text-button" onClick={leavePortal}>Switch access</button>
              <button className="ghost-button" onClick={() => refreshDashboard()} disabled={dashboardLoading}>
                {dashboardLoading ? "Refreshing..." : "Refresh data"}
              </button>
            </div>
          </header>
          <div className={`notice ${message.type}`}>{message.text}</div>

          {doctorTab === "overview" ? (
            <section className="content-panel">
              <div className="metric-row">
                <article className="metric-card"><span>Appointments</span><strong>{appointments.length}</strong><small>Queued for review</small></article>
                <article className="metric-card"><span>Accepted</span><strong>{acceptedAppointments.length}</strong><small>Ready for consultation</small></article>
                <article className="metric-card"><span>Pending</span><strong>{pendingAppointments.length}</strong><small>Awaiting action</small></article>
                <article className="metric-card"><span>Issued</span><strong>{prescriptions.length}</strong><small>Digital treatments delivered</small></article>
              </div>
              <div className="summary-card">
                <h3>Doctor profile</h3>
                <div className="detail-grid">
                  <article><span>Specialization</span><strong>{session.user.specialization}</strong></article>
                  <article><span>Experience</span><strong>{session.user.experience} years</strong></article>
                  <article><span>Fee</span><strong>Rs. {session.user.consultationFee}</strong></article>
                  <article><span>Email</span><strong>{session.user.email}</strong></article>
                </div>
              </div>
              <div className="gif-spotlight">
                <div className="gif-spotlight-copy">
                  <p className="panel-label">Clinical Flow</p>
                  <h3>Review requests and prescribe through a sharper medical workspace.</h3>
                  <span>Clear statuses and focused actions keep consultation cycles professional and efficient.</span>
                </div>
                <img
                  src="https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExZTFhY2oxbWg5aDRtY2g5N2N3dGE5cjd6dzI2ZjV2M3QyMXg4dXVxcyZlcD12MV9naWZzX3NlYXJjaCZjdD1n/l3vR85PnGsBwu1PFK/giphy.gif"
                  alt="Animated doctor workspace"
                  className="gif-spotlight-media"
                />
              </div>
            </section>
          ) : null}

          {doctorTab === "appointments" ? (
            <section className="content-panel list-panel">
              {appointments.length === 0 ? (
                <div className="empty-state">No appointments found.</div>
              ) : (
                appointments.map((appointment) => (
                  <article className="record-card" key={appointment.id}>
                    <div><h3>{appointment.patient?.name}</h3><p>{appointment.patient?.email}</p></div>
                    <div className="record-meta">
                      <span>{appointment.appointmentDate}</span>
                      <span>{appointment.appointmentTime}</span>
                      <strong className={`status-pill ${appointment.status.toLowerCase()}`}>{appointment.status}</strong>
                    </div>
                    <div className="record-actions">
                      <button className="ghost-button" onClick={() => handleStatusUpdate(appointment.id, "ACCEPTED")} disabled={loading || appointment.status !== "PENDING"}>Accept</button>
                      <button className="ghost-button" onClick={() => handleStatusUpdate(appointment.id, "REJECTED")} disabled={loading || appointment.status !== "PENDING"}>Reject</button>
                      {appointment.status === "ACCEPTED" ? (
                        <button className="primary-button" onClick={() => {
                          setDoctorTab("write");
                          setPrescriptionForm({ ...prescriptionDefaults, appointmentId: String(appointment.id) });
                        }}>
                          Write now
                        </button>
                      ) : null}
                    </div>
                  </article>
                ))
              )}
            </section>
          ) : null}

          {doctorTab === "write" ? (
            <section className="content-panel">
              <form className="form-layout" onSubmit={handleCreatePrescription}>
                <label>Accepted appointment
                  <select value={prescriptionForm.appointmentId} onChange={(e) => setPrescriptionForm({ ...prescriptionForm, appointmentId: e.target.value })} required>
                    <option value="">Choose accepted appointment</option>
                    {writableAppointments.map((appointment) => (
                      <option key={appointment.id} value={appointment.id}>#{appointment.id} - {appointment.patient?.name} - {appointment.appointmentDate}</option>
                    ))}
                  </select>
                </label>
                <div className="field-grid">
                  <label>Symptoms<textarea value={prescriptionForm.symptoms} onChange={(e) => setPrescriptionForm({ ...prescriptionForm, symptoms: e.target.value })} required /></label>
                  <label>Diagnosis<textarea value={prescriptionForm.diagnosis} onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diagnosis: e.target.value })} required /></label>
                </div>
                <label>Notes<textarea value={prescriptionForm.notes} onChange={(e) => setPrescriptionForm({ ...prescriptionForm, notes: e.target.value })} /></label>
                <div className="medicine-editor">
                  <div className="section-topline">
                    <h3>Medicines</h3>
                    <button type="button" className="ghost-button" onClick={addMedicine}>Add medicine</button>
                  </div>
                  {prescriptionForm.medicines.map((medicine, index) => (
                    <div className="medicine-row" key={index}>
                      <input placeholder="Medicine name" value={medicine.name} onChange={(e) => updateMedicine(index, "name", e.target.value)} required />
                      <input placeholder="Dosage" value={medicine.dosage} onChange={(e) => updateMedicine(index, "dosage", e.target.value)} />
                      <input placeholder="Frequency" value={medicine.frequency} onChange={(e) => updateMedicine(index, "frequency", e.target.value)} />
                      <input placeholder="Duration" value={medicine.duration} onChange={(e) => updateMedicine(index, "duration", e.target.value)} />
                      <button type="button" className="ghost-button" onClick={() => removeMedicine(index)}>Remove</button>
                    </div>
                  ))}
                </div>
                <button className="primary-button" disabled={loading}>{loading ? "Saving..." : "Issue prescription"}</button>
              </form>
            </section>
          ) : null}

          {doctorTab === "prescriptions" ? (
            <section className="content-panel list-panel">
              {prescriptions.length === 0 ? (
                <div className="empty-state">No prescriptions found.</div>
              ) : (
                prescriptions.map((prescription) => (
                  <article className="record-card" key={prescription.id}>
                    <div className="record-card-main">
                      <div className="record-card-copy">
                        <h3>{prescription.appointment?.patient?.name}</h3>
                        <p>{prescription.diagnosis}</p>
                        <small className="record-support-text">
                          Issued on {formatPrescriptionDate(prescription.prescriptionDate)}
                        </small>
                      </div>
                    </div>
                    <div className="medicine-list">
                      {prescription.medicines?.map((medicine, index) => (
                        <span key={`${prescription.id}-${index}`}>
                          {medicine.name} - {medicine.dosage || "As advised"} - {medicine.duration || "Duration TBD"}
                        </span>
                      ))}
                    </div>
                  </article>
                ))
              )}
            </section>
          ) : null}
        </section>
      </main>
    );
  }

  if (!portal && !session) return renderLanding();
  if (!session) return renderAuthPortal();
  return session.user.role === "doctor" ? renderDoctorDashboard() : renderPatientDashboard();
}

export default App;
