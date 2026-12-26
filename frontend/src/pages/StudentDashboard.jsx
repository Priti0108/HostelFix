
import { useEffect, useState } from "react";
import API from "../services/api";

function StudentDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    category: "plumbing",
    title: "",
    description: ""
  });

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await API.get(
        "/complaints/my",
        authConfig
      );
      setComplaints(response.data.complaints || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      await API.post("/complaints", formData, authConfig);

      setSuccess("Complaint submitted successfully!");
      setFormData({
        category: "plumbing",
        title: "",
        description: ""
      });

      await fetchComplaints();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateComplaint = async (id, action) => {
    setError("");
    setSuccess("");

    try {
      await API.patch(
        `/complaints/${id}/${action}`,
        {},
        authConfig
      );

      setSuccess(
        action === "confirm"
          ? "Complaint marked as resolved."
          : "Complaint reopened successfully."
      );

      await fetchComplaints();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update complaint."
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replaceAll("_", "-");
  };

  const totalComplaints = complaints.length;
  const resolvedComplaints = complaints.filter(
    (item) => item.status === "resolved"
  ).length;
  const pendingComplaints = complaints.filter(
    (item) => item.status !== "resolved"
  ).length;

  return (
    <div className="student-dashboard">
      <aside className="sidebar">
        <h2 className="brand">HostelFix</h2>

        <div className="sidebar-menu">
          <a href="#overview" className="active">Overview</a>
          <a href="#submit">Submit Complaint</a>
          <a href="#complaints">My Complaints</a>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <h2>Student Dashboard</h2>
            <p>Hostel maintenance at your fingertips.</p>
          </div>
          <div className="profile-info">
            <div className="profile-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "S"}
            </div>
            <span>{user.name || "Student"}</span>
          </div>
        </header>

        <section id="overview" className="welcome-section">
          <h1>Welcome, {user.name || "Student"}!</h1>
          <p>
            {user.hostel ? `Hostel: ${user.hostel}` : "Manage your hostel maintenance complaints here."}
            {user.roomNumber ? ` | Room: ${user.roomNumber}` : ""}
          </p>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Complaints</span>
            <h2>{totalComplaints}</h2>
          </div>

          <div className="stat-card">
            <span>Pending Complaints</span>
            <h2>{pendingComplaints}</h2>
          </div>

          <div className="stat-card">
            <span>Resolved Complaints</span>
            <h2>{resolvedComplaints}</h2>
          </div>
        </section>

        {error && <div className="alert error-alert">{error}</div>}
        {success && <div className="alert success-alert">{success}</div>}

        <section id="submit" className="content-card">
          <div className="section-heading">
            <h2>Submit a Complaint</h2>
            <p>Describe the maintenance issue in your hostel.</p>
          </div>

          <form onSubmit={handleSubmit} className="complaint-form">
            <div className="form-group">
              <label>Complaint Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="plumbing">Plumbing</option>
                <option value="electrical">Electrical</option>
                <option value="washroom">Washroom</option>
                <option value="furniture">Furniture</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Complaint Title</label>
              <input
                type="text"
                name="title"
                placeholder="Example: Water leakage in bathroom"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Explain the maintenance problem..."
                value={formData.description}
                onChange={handleChange}
                rows="4"
                required
              />
            </div>

            <button type="submit" className="primary-button" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Complaint"}
            </button>
          </form>
        </section>

        <section id="complaints" className="content-card">
          <div className="section-heading">
            <h2>My Complaints</h2>
            <p>Track the progress of your submitted complaints.</p>
          </div>

          {loading ? (
            <p>Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <div className="empty-state">
              <h3>No complaints yet</h3>
              <p>Your submitted complaints will appear here.</p>
            </div>
          ) : (
            <div className="complaint-list">
              {complaints.map((complaint) => (
                <div className="complaint-item" key={complaint._id}>
                  <div className="complaint-details">
                    <div className="complaint-title-row">
                      <h3>{complaint.title}</h3>
                      <span className={`status-badge ${getStatusClass(complaint.status)}`}>
                        {complaint.status?.replaceAll("_", " ")}
                      </span>
                    </div>

                    <p>{complaint.description}</p>

                    <div className="complaint-meta">
                      <span>{complaint.category}</span>
                      <span>
                        {complaint.createdAt
                          ? new Date(complaint.createdAt).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                  </div>

                  <div className="complaint-actions">
                    {complaint.status === "resolution_submitted" && (
                      <button
                        className="primary-button"
                        onClick={() => updateComplaint(complaint._id, "confirm")}
                      >
                        Confirm Resolution
                      </button>
                    )}

                    {complaint.status === "resolved" && (
                      <button
                        className="secondary-button"
                        onClick={() => updateComplaint(complaint._id, "reopen")}
                      >
                        Reopen Complaint
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default StudentDashboard;
