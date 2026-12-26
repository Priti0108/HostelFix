
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalComplaints: 0,
    usersByRole: [],
    complaintsByStatus: [],
  });

  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [hostels, setHostels] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "worker",
    hostel: "",
  });

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setError("");

      const [statsRes, usersRes, complaintsRes, hostelsRes] =
        await Promise.all([
          API.get("/admin/stats"),
          API.get("/admin/users"),
          API.get("/admin/complaints"),
          API.get("/hostels"),
        ]);

      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
      setComplaints(complaintsRes.data.complaints || []);
      setHostels(hostelsRes.data.hostels || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create staff account
  const handleCreateStaff = async (e) => {
    e.preventDefault();

    try {
      setError("");
      setSuccess("");

      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      };

      if (formData.role === "caretaker") {
        payload.hostel = formData.hostel;
      }

      await API.post("/admin/users", payload);

      setSuccess("Staff account created successfully!");

      setFormData({
        name: "",
        email: "",
        password: "",
        role: "worker",
        hostel: "",
      });

      setShowForm(false);
      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to create staff account."
      );
    }
  };

  // Activate or deactivate account
  const handleStatusChange = async (userId, currentStatus) => {
    try {
      setError("");
      setSuccess("");

      await API.patch(`/admin/users/${userId}/status`, {
        isActive: !currentStatus,
      });

      setSuccess("User status updated successfully!");
      await fetchDashboardData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to update user status."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const formatStatus = (status) => {
    return status?.replaceAll("_", " ") || "N/A";
  };

  if (loading) {
    return <div className="admin-loading">Loading Admin Dashboard...</div>;
  }

  return (
    <div className="dashboard-container">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>HostelFix</h2>

        <div className="sidebar-user">
          <h3>{user.name || "Administrator"}</h3>
          <p>Administrator</p>
        </div>

        <nav>
          <p className="active">Dashboard</p>
        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        <div className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Manage users, staff and hostel complaints.</p>
          </div>

          <button
            className="primary-btn"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Close Form" : "+ Create Staff"}
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        {/* Create Staff Form */}
        {showForm && (
          <section className="admin-form-card">
            <h2>Create Staff Account</h2>

            <form onSubmit={handleCreateStaff}>
              <div className="admin-form-grid">

                <div>
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter email"
                  />
                </div>

                <div>
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                  />
                </div>

                <div>
                  <label>Staff Role</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="worker">Maintenance Worker</option>
                    <option value="caretaker">Caretaker</option>
                  </select>
                </div>

                {formData.role === "caretaker" && (
                  <div>
                    <label>Assign Hostel</label>
                    <select
                      name="hostel"
                      value={formData.hostel}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Hostel</option>
                      {hostels.map((hostel) => (
                        <option key={hostel._id} value={hostel._id}>
                          {hostel.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

              </div>

              <button type="submit" className="primary-btn">
                Create Account
              </button>
            </form>
          </section>
        )}

        {/* Statistics */}
        <div className="stats-container">

          <div className="stat-card">
            <h3>Total Users</h3>
            <h2>{stats.totalUsers || 0}</h2>
          </div>

          <div className="stat-card">
            <h3>Total Complaints</h3>
            <h2>{stats.totalComplaints || 0}</h2>
          </div>

          <div className="stat-card">
            <h3>Active Users</h3>
            <h2>{users.filter((u) => u.isActive).length}</h2>
          </div>

          <div className="stat-card">
            <h3>Resolved Complaints</h3>
            <h2>
              {stats.complaintsByStatus?.find(
                (item) => item._id === "resolved"
              )?.count || 0}
            </h2>
          </div>

        </div>

        {/* Users by Role */}
        <section className="admin-section">
          <h2>Users Overview</h2>

          <div className="role-overview">
            {stats.usersByRole?.map((item) => (
              <div className="role-card" key={item._id}>
                <span>{formatStatus(item._id)}</span>
                <strong>{item.count}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* All Users */}
        <section className="admin-section">
          <h2>All Users</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Hostel</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map((person) => (
                  <tr key={person._id}>
                    <td>{person.name}</td>
                    <td>{person.email}</td>
                    <td>{person.role}</td>
                    <td>
                      {person.hostel?.name || "—"}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          person.isActive ? "active-status" : "inactive-status"
                        }`}
                      >
                        {person.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      {person.role !== "admin" && (
                        <button
                          className={
                            person.isActive
                              ? "deactivate-btn"
                              : "activate-btn"
                          }
                          onClick={() =>
                            handleStatusChange(
                              person._id,
                              person.isActive
                            )
                          }
                        >
                          {person.isActive ? "Deactivate" : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {users.length === 0 && <p>No users found.</p>}
          </div>
        </section>

        {/* All Complaints */}
        <section className="admin-section">
          <h2>All Complaints</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Title</th>
                  <th>Student</th>
                  <th>Hostel</th>
                  <th>Worker</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map((complaint) => (
                  <tr key={complaint._id}>
                    <td>{complaint.complaintId}</td>
                    <td>{complaint.title}</td>
                    <td>{complaint.student?.name || "—"}</td>
                    <td>{complaint.hostel?.name || "—"}</td>
                    <td>{complaint.assignedWorker?.name || "Not assigned"}</td>
                    <td>
                      <span className={`status-badge ${complaint.status}`}>
                        {formatStatus(complaint.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {complaints.length === 0 && <p>No complaints found.</p>}
          </div>
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
