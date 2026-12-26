
import { useEffect, useState } from "react";
import API from "../services/api";

function CaretakerDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  const [complaints, setComplaints] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [assignments, setAssignments] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  // Fetch hostel complaints
  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const response = await API.get(
        "/complaints/hostel",
        config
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

  // Fetch active workers
  const fetchWorkers = async () => {
    try {
      const response = await API.get(
        "/complaints/workers",
        config
      );

      setWorkers(response.data.workers || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load workers."
      );
    }
  };

  useEffect(() => {
    fetchComplaints();
    fetchWorkers();
  }, []);

  // Assign worker to complaint
  const handleAssign = async (complaintId) => {
    const workerId = assignments[complaintId];

    if (!workerId) {
      setError("Please select a worker first.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      await API.patch(
        `/complaints/${complaintId}/assign`,
        { workerId },
        config
      );

      setSuccess("Worker assigned successfully!");

      setAssignments((prev) => ({
        ...prev,
        [complaintId]: ""
      }));

      await fetchComplaints();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to assign worker."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  // Dashboard statistics
  const pending = complaints.filter(
    (item) =>
      item.status === "submitted" ||
      item.status === "under_review"
  ).length;

  const assigned = complaints.filter(
    (item) => item.status === "assigned"
  ).length;

  const resolved = complaints.filter(
    (item) => item.status === "resolved"
  ).length;

  return (
    <div className="student-dashboard">

      <aside className="sidebar">
        <h2 className="brand">HostelFix</h2>

        <div className="sidebar-menu">
          <a href="#overview" className="active">Overview</a>
          <a href="#complaints">Complaints</a>
        </div>

        <button className="logout-button" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">

        <header className="topbar">
          <div>
            <h2>Caretaker Dashboard</h2>
            <p>Review and manage hostel maintenance requests.</p>
          </div>

          <div className="profile-info">
            <div className="profile-avatar">
              {user.name?.charAt(0)?.toUpperCase() || "C"}
            </div>
            <span>{user.name || "Caretaker"}</span>
          </div>
        </header>

        <section id="overview" className="welcome-section">
          <h1>Welcome, {user.name || "Caretaker"}!</h1>
          <p>Manage complaints and assign maintenance workers.</p>
        </section>

        <section className="stats-grid">

          <div className="stat-card">
            <span>Total Complaints</span>
            <h2>{complaints.length}</h2>
          </div>

          <div className="stat-card">
            <span>Awaiting Review</span>
            <h2>{pending}</h2>
          </div>

          <div className="stat-card">
            <span>Assigned</span>
            <h2>{assigned}</h2>
          </div>

          <div className="stat-card">
            <span>Resolved</span>
            <h2>{resolved}</h2>
          </div>

        </section>

        {error && (
          <div className="alert error-alert">{error}</div>
        )}

        {success && (
          <div className="alert success-alert">{success}</div>
        )}

        <section id="complaints" className="content-card">

          <div className="section-heading">
            <h2>Hostel Complaints</h2>
            <p>Review requests and assign available workers.</p>
          </div>

          {loading ? (
            <p>Loading complaints...</p>
          ) : complaints.length === 0 ? (
            <div className="empty-state">
              <h3>No complaints found</h3>
              <p>New hostel complaints will appear here.</p>
            </div>
          ) : (

            complaints.map((complaint) => (

              <div className="complaint-item" key={complaint._id}>

                <div className="complaint-title-row">
                  <h3>{complaint.title}</h3>

                  <span
                    className={`status-badge ${complaint.status?.replaceAll("_", "-")}`}
                  >
                    {complaint.status?.replaceAll("_", " ")}
                  </span>
                </div>

                <p>{complaint.description}</p>

                <div className="complaint-meta">
                  <span>Category: {complaint.category}</span>
                  <span>Room: {complaint.roomNumber}</span>
                  <span>Priority: {complaint.priority}</span>
                </div>

                {(complaint.status === "submitted" ||
                  complaint.status === "under_review") && (

                  <div className="complaint-actions">

                    <select
                      value={assignments[complaint._id] || ""}
                      onChange={(e) =>
                        setAssignments((prev) => ({
                          ...prev,
                          [complaint._id]: e.target.value
                        }))
                      }
                    >
                      <option value="">Select Worker</option>

                      {workers.map((worker) => (
                        <option key={worker._id} value={worker._id}>
                          {worker.name}
                        </option>
                      ))}
                    </select>

                    <button
                      className="primary-button"
                      onClick={() => handleAssign(complaint._id)}
                    >
                      Assign Worker
                    </button>

                  </div>
                )}

              </div>

            ))

          )}

        </section>

      </main>
    </div>
  );
}

export default CaretakerDashboard;
