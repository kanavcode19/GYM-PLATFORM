
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import "../styles/OwnerDashboard.css";

function OwnerDashboard() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeSection, setActiveSection] = useState("requests");

  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMemberships: 0,
    pendingRequests: 0,
    expiredMemberships: 0,
  });

  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(false);
  const [error, setError] = useState("");
  const [membersError, setMembersError] = useState("");
  const [message, setMessage] = useState("");

  // Membership history popup states
  const [showHistory, setShowHistory] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [membershipHistory, setMembershipHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Fetch membership requests and owner stats
  const fetchRequests = async () => {
    try {
      setError("");

      const response = await api.get("/memberships/pending-payments");
      setRequests(response.data.data || []);

      const statsResponse = await api.get("/memberships/owner-stats");
      setStats(statsResponse.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load requests. Please check your owner login."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch all registered members
  const fetchMembers = async () => {
    try {
      setMembersLoading(true);
      setMembersError("");

      const response = await api.get("/users/all-members");
      setMembers(response.data.data || []);
    } catch (err) {
      setMembersError(
        err.response?.data?.message ||
          "Unable to load registered members."
      );
    } finally {
      setMembersLoading(false);
    }
  };

  // Fetch selected member's membership history
  const handleViewHistory = async (member) => {
    setSelectedMember(member);
    setShowHistory(true);
    setHistoryLoading(true);
    setHistoryError("");
    setMembershipHistory([]);

    try {
      const response = await api.get("/memberships/history", {
        params: { userId: member._id },
      });

      console.log("Membership History:", response.data);

      const history = response.data.data;

      if (!Array.isArray(history)) {
        throw new Error("Unexpected membership history response.");
      }

      setMembershipHistory(history);
    } catch (err) {
      console.error("History API Error:", err);

      setHistoryError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load membership history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  // Close membership history popup
  const closeHistory = () => {
    setShowHistory(false);
    setSelectedMember(null);
    setMembershipHistory([]);
    setHistoryError("");
  };

  // Owner authentication
  useEffect(() => {
    if (!user || user.role !== "owner") {
      navigate("/login");
      return;
    }

    fetchRequests();
  }, []);

  // Approve membership payment
  const handleApprove = async (membershipId, paymentMethod) => {
    const confirmed = window.confirm(
      `Have you verified the ${paymentMethod} payment?`
    );

    if (!confirmed) return;

    try {
      setMessage("");

      await api.patch(`/memberships/${membershipId}/payment`);

      setMessage("Payment approved and membership activated!");

      await fetchRequests();
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Unable to approve this request."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Show all members
  const showMembers = () => {
    setActiveSection("members");
    fetchMembers();
  };

  return (
    <main className="owner-dashboard">
      <header className="owner-header">
        <Link to="/" className="owner-brand">
          BALAJI<span>.</span>
        </Link>

        <div className="owner-header-actions">
          <span>OWNER PANEL</span>

          <button
            className="owner-visit-btn"
            onClick={() => navigate("/")}
          >
            Visit Website
          </button>

          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <section className="owner-content">
        <p className="owner-eyebrow">GYM MANAGEMENT</p>
        <h1>Owner Dashboard</h1>
        <p>Manage members and verify membership payments.</p>

        {/* Dashboard statistics */}
        <div className="owner-stats">
          <article>
            <span>Total Members</span>
            <h2>{stats.totalMembers}</h2>
          </article>

          <article>
            <span>Active Memberships</span>
            <h2>{stats.activeMemberships}</h2>
          </article>

          <article>
            <span>Pending Requests</span>
            <h2>{stats.pendingRequests}</h2>
          </article>

          <article>
            <span>Expired Memberships</span>
            <h2>{stats.expiredMemberships}</h2>
          </article>
        </div>

        {/* Dashboard tabs */}
        <div className="owner-section-tabs">
          <button
            className={activeSection === "requests" ? "active" : ""}
            onClick={() => setActiveSection("requests")}
          >
            Membership Requests
          </button>

          <button
            className={activeSection === "members" ? "active" : ""}
            onClick={showMembers}
          >
            All Members
          </button>
        </div>

        {/* Membership Requests */}
        {activeSection === "requests" && (
          <section className="owner-requests">
            <div className="owner-requests-heading">
              <h2>Membership Requests</h2>
              <button onClick={fetchRequests}>Refresh</button>
            </div>

            {message && <p className="owner-message">{message}</p>}
            {error && <p className="owner-error">{error}</p>}
            {loading && <p>Loading requests...</p>}

            {!loading && !error && requests.length === 0 && (
              <p>No pending membership requests right now.</p>
            )}

            {requests.map((request) => (
              <article className="owner-request-card" key={request._id}>
                <div>
                  <h3>
                    {request.user?.fullname ||
                      request.user?.username ||
                      "Member"}
                  </h3>

                  <p>Email: {request.user?.email || "Not available"}</p>
                  <p>
                    Phone: {request.user?.phoneNumber || "Not available"}
                  </p>
                  <p>Plan: {request.plan?.name || "Unknown plan"}</p>
                  <p>Price: ₹{request.plan?.price ?? "N/A"}</p>

                  <p>
                    Payment method:{" "}
                    {request.paymentMethod === "online"
                      ? "Online / UPI"
                      : "Cash"}
                  </p>

                  <span className="owner-pending">PENDING</span>
                </div>

                <button
                  className="owner-approve-button"
                  onClick={() =>
                    handleApprove(request._id, request.paymentMethod)
                  }
                >
                  Verify & Approve
                </button>
              </article>
            ))}
          </section>
        )}

        {/* All Registered Members */}
        {activeSection === "members" && (
          <section className="owner-requests">
            <div className="owner-requests-heading">
              <h2>All Registered Members</h2>
              <button onClick={fetchMembers}>Refresh</button>
            </div>

            {membersError && (
              <p className="owner-error">{membersError}</p>
            )}

            {membersLoading && <p>Loading members...</p>}

            {!membersLoading &&
              !membersError &&
              members.length === 0 && (
                <p>No registered members found.</p>
              )}

            {!membersLoading && members.length > 0 && (
              <div className="owner-members-table-wrapper">
                <table className="owner-members-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Plan</th>
                      <th>Purchase Date</th>
                      <th>Expiry Date</th>
                      <th>Membership Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {members.map((member) => (
                      <tr key={member._id}>
                        <td>
                          {member.fullname ||
                            member.username ||
                            "Member"}
                        </td>

                        <td>{member.email || "—"}</td>

                        <td>{member.phoneNumber || "—"}</td>

                        <td>
                          {member.membership?.plan?.name || "No plan"}
                        </td>

                        <td>
                          {member.membership?.startDate
                            ? new Date(
                                member.membership.startDate
                              ).toLocaleDateString()
                            : "—"}
                        </td>

                        <td>
                          {member.membership?.endDate
                            ? new Date(
                                member.membership.endDate
                              ).toLocaleDateString()
                            : "—"}
                        </td>

                        <td>
                          <span
                            className={`membership-status ${
                              (member.membershipStatus || "No plan yet")
                                .toLowerCase()
                                .replace(/\s+/g, "-")
                            }`}
                          >
                            {member.membershipStatus || "No plan yet"}
                          </span>
                        </td>

                        <td>
                          <button
                            className="history-btn"
                            onClick={() => handleViewHistory(member)}
                          >
                            View History
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </section>

      {/* Membership History Popup */}
      {showHistory && (
        <div
          className="history-modal-overlay"
          onClick={closeHistory}
        >
          <div
            className="history-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="history-close-btn"
              onClick={closeHistory}
              aria-label="Close history"
            >
              &times;
            </button>

            <h2>Membership History</h2>

            <p className="history-member-name">
              Member:{" "}
              {selectedMember?.fullname ||
                selectedMember?.username ||
                "Member"}
            </p>

            {historyLoading && <p>Loading history...</p>}

            {historyError && (
              <p className="owner-error">{historyError}</p>
            )}

            {!historyLoading &&
              !historyError &&
              membershipHistory.length === 0 && (
                <p>No membership history found.</p>
              )}

            {!historyLoading &&
              membershipHistory.map((item) => (
                <div className="history-card" key={item._id}>
                  <h3>{item.plan?.name || "Gym Plan"}</h3>

                  <p>
                    Purchase Date:{" "}
                    {item.startDate
                      ? new Date(item.startDate).toLocaleDateString()
                      : "—"}
                  </p>

                  <p>
                    Expiry Date:{" "}
                    {item.endDate
                      ? new Date(item.endDate).toLocaleDateString()
                      : "—"}
                  </p>

                  <p>
                    Payment: {item.paymentStatus || "Unknown"}
                  </p>

                  <p>
                    Status: {item.status || "Unknown"}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}
    </main>
  );
}

export default OwnerDashboard;
