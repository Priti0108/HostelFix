
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function WorkerDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [complaints, setComplaints] = useState([]);
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch worker assignments
  const fetchComplaints = async () => {
    try {
      setError("");

      const response = await API.get("/worker/complaints");

      const assignments = response.data.assignments || [];

      const workerComplaints = assignments
        .filter((assignment) => assignment.complaint)
        .map((assignment) => ({
          ...assignment.complaint,
          assignmentId: assignment._id,
          acceptedAt: assignment.acceptedAt,
          completedAt: assignment.completedAt,
          assignmentRemarks: assignment.remarks,
          isCurrent: assignment.isCurrent,
        }));

      setComplaints(workerComplaints);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load your tasks."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Accept assigned task
  const handleAccept = async (complaintId) => {
    try {
      setError("");
      setSuccess("");

      await API.patch(
        `/worker/complaint/${complaintId}/accept`,
        {}
      );

      setSuccess("Task accepted successfully!");
      await fetchComplaints();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to accept task."
      );
    }
  };

  // Complete task
  const handleComplete = async (complaintId) => {
    const taskRemarks = remarks[complaintId]?.trim();

    if (!taskRemarks) {
      setError("Please enter completion remarks before submitting.");
      return;
    }

    try {
      setError("");
      setSuccess("");

      await API.patch(
        `/worker/complaint/${complaintId}/complete`,
        { remarks: taskRemarks }
      );

      setSuccess("Task completion submitted successfully!");

      setRemarks((prev) => ({
        ...prev,
        [complaintId]: "",
      }));

      await fetchComplaints();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to complete task."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  // Dashboard statistics
  const totalTasks = complaints.length;

  const assignedTasks = complaints.filter(
    (complaint) => complaint.status === "assigned"
  ).length;

  const inProgressTasks = complaints.filter(
    (complaint) => complaint.status === "in_progress"
  ).length;

  const completedTasks = complaints.filter(
    (complaint) =>
      complaint.status === "resolution_submitted" ||
      complaint.status === "resolved"
  ).length;

  // Status display
  const formatStatus = (status) => {
    return status.replaceAll("_", " ");
  };

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>HostelFix</h2>

        <div className="sidebar-user">
          <h3>{user.name || "Maintenance Worker"}</h3>
          <p>Maintenance Worker</p>
        </div>

        <nav>
          <p className="active">My Tasks</p>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        <div className="dashboard-header">
          <div>
            <h1>Worker Dashboard</h1>
            <p>Manage your assigned maintenance tasks.</p>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <p className="error-message">{error}</p>
        )}

        {success && (
          <p className="success-message">{success}</p>
        )}

        {/* Statistics */}
        <div className="stats-container">

          <div className="stat-card">
            <h3>Total Tasks</h3>
            <h2>{totalTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>Assigned</h3>
            <h2>{assignedTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>In Progress</h3>
            <h2>{inProgressTasks}</h2>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <h2>{completedTasks}</h2>
          </div>

        </div>

        {/* Task List */}
        <section className="complaints-section">

          <h2>My Assigned Tasks</h2>

          {loading ? (
            <p>Loading your tasks...</p>
          ) : complaints.length === 0 ? (
            <p>No tasks assigned yet.</p>
          ) : (

            <div className="complaints-list">

              {complaints.map((complaint) => (

                <div
                  className="complaint-card"
                  key={complaint.assignmentId}
                >

                  <div className="complaint-header">
                    <div>
                      <h3>{complaint.title}</h3>
                      <p>{complaint.complaintId}</p>
                    </div>

                    <span
                      className={`status-badge ${complaint.status}`}
                    >
                      {formatStatus(complaint.status)}
                    </span>
                  </div>

                  <div className="complaint-details">

                    <p>
                      <strong>Hostel:</strong>{" "}
                      {complaint.hostel?.name || "N/A"}
                    </p>

                    <p>
                      <strong>Room:</strong>{" "}
                      {complaint.roomNumber}
                    </p>

                    <p>
                      <strong>Category:</strong>{" "}
                      {complaint.category}
                    </p>

                    <p>
                      <strong>Priority:</strong>{" "}
                      {complaint.priority}
                    </p>

                    <p>
                      <strong>Description:</strong>{" "}
                      {complaint.description}
                    </p>

                  </div>

                  {/* Accept Task */}
                  {complaint.status === "assigned" && (
                    <button
                      className="primary-btn"
                      onClick={() => handleAccept(complaint._id)}
                    >
                      Accept Task
                    </button>
                  )}

                  {/* Complete Task */}
                  {complaint.status === "in_progress" && (
                    <div className="completion-section">

                      <label>
                        Completion Remarks
                      </label>

                      <textarea
                        placeholder="Describe the work completed..."
                        value={remarks[complaint._id] || ""}
                        onChange={(e) =>
                          setRemarks((prev) => ({
                            ...prev,
                            [complaint._id]: e.target.value,
                          }))
                        }
                      />

                      <button
                        className="primary-btn"
                        onClick={() =>
                          handleComplete(complaint._id)
                        }
                      >
                        Submit Completion
                      </button>

                    </div>
                  )}

                  {/* Completed Task */}
                  {(complaint.status === "resolution_submitted" ||
                    complaint.status === "resolved") && (
                    <div className="success-message">
                      <p>
                        <strong>Work completed.</strong>
                      </p>

                      {complaint.assignmentRemarks && (
                        <p>{complaint.assignmentRemarks}</p>
                      )}

                      {complaint.status === "resolution_submitted" && (
                        <p>Waiting for student confirmation.</p>
                      )}

                      {complaint.status === "resolved" && (
                        <p>Student has confirmed the resolution.</p>
                      )}
                    </div>
                  )}

                </div>

              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default WorkerDashboard;
