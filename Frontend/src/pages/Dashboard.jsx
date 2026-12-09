
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("Overview");
  const [membership, setMembership] = useState(null);
  const [membershipHistory, setMembershipHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  {user ? (
      <Link to="/dashboard">My Dashboard</Link>
    ) : (
      <Link to="/login">Login</Link>
    )}

  const menuItems = [
    "Overview",
    "My Membership",
    "Membership History",
    "My Profile",
    "Payments",
  ];

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, []);

 const handleLogout = () => {
  localStorage.removeItem("user");
  navigate("/");
  window.location.reload();
};

  // Normalize API response data
  const extractMembership = (responseData) => {
    let data = responseData?.data ?? responseData;

    if (data?.membership) data = data.membership;
    else if (data?.currentMembership) data = data.currentMembership;
    else if (data?.data) data = data.data;

    if (Array.isArray(data)) return data[0] || null;

    return data || null;
  };

  const fetchMembership = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/memberships/my-membership");
      const currentMembership = extractMembership(response.data);

      setMembership(currentMembership);
    } catch (err) {
      console.error("Membership error:", err);
      setMembership(null);
      setError(
        err.response?.data?.message || "Unable to load membership details."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchMembershipHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/memberships/history");

      let data = response.data?.data ?? response.data;

      if (data?.memberships) data = data.memberships;
      else if (data?.history) data = data.history;
      else if (data?.data) data = data.data;

      setMembershipHistory(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("History error:", err);
      setMembershipHistory([]);
      setError(
        err.response?.data?.message || "Unable to load membership history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "My Membership") {
      fetchMembership();
    }

    if (
      activeTab === "Membership History" ||
      activeTab === "Payments"
    ) {
      fetchMembershipHistory();
    }
  }, [activeTab]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getRemainingDays = (endDate) => {
    if (!endDate) return 0;

    const difference = new Date(endDate).getTime() - Date.now();

    return Math.max(0, Math.ceil(difference / (1000 * 60 * 60 * 24)));
  };

  const isApproved = (item) =>
    item?.paymentStatus === "paid" && item?.status === "active";

  const getPaymentLabel = (item) => {
    if (item?.paymentStatus === "paid") return "Payment Completed";
    if (item?.paymentStatus === "failed") return "Payment Failed";
    return "Pending Approval";
  };

  const getStatusLabel = (item) => {
    if (!item) return "No Membership";

    if (item.paymentStatus === "failed") return "Payment Failed";

    if (item.paymentStatus !== "paid") {
      return "Pending Approval";
    }

    if (item.status === "cancelled") return "Cancelled";

    if (
      item.status === "expired" ||
      (item.endDate && new Date(item.endDate) < new Date())
    ) {
      return "Expired";
    }

    if (item.status === "active") return "Active";

    return item.status || "Pending";
  };

  const getPaymentMethod = (item) => {
    if (item?.paymentMethod === "cash") return "Cash";
    if (item?.paymentMethod === "online") return "Online";
    return "Not specified";
  };

  const paidHistory = membershipHistory.filter(
    (item) => item.paymentStatus === "paid"
  );

  const paidPayments = membershipHistory.filter(
    (item) => item.paymentStatus === "paid"
  );

  const renderMembershipDetails = () => {
    if (loading) return <p className="dashboard-message">Loading membership...</p>;

    if (error) return <p className="dashboard-error">{error}</p>;

    if (!membership) {
      return (
        <div className="dashboard-info-card">
          <h3>No Membership Found</h3>
          <p>You haven't purchased a membership yet.</p>
          <Link to="/plans" className="dashboard-primary-btn">
            Explore Memberships
          </Link>
        </div>
      );
    }

    const approved = isApproved(membership);
    const remainingDays = approved
      ? getRemainingDays(membership.endDate)
      : null;

    return (
      <div className="dashboard-info-card">
        <div className="membership-card-header">
          <div>
            <p className="dashboard-small-label">YOUR MEMBERSHIP</p>
            <h2>{membership.plan?.name || "Gym Membership"}</h2>
          </div>

          <span
            className={`status-badge ${
              approved ? "status-active" : "status-pending"
            }`}
          >
            {getStatusLabel(membership)}
          </span>
        </div>

        <div className="membership-details-grid">
          <div>
            <span>Member Name</span>
            <strong>{user?.fullname || "Member"}</strong>
          </div>

          <div>
            <span>Phone Number</span>
            <strong>{user?.phoneNumber || "Not available"}</strong>
          </div>

          <div>
            <span>Payment Method</span>
            <strong>{getPaymentMethod(membership)}</strong>
          </div>

          <div>
            <span>Payment Status</span>
            <strong>{getPaymentLabel(membership)}</strong>
          </div>

          <div>
            <span>Start Date</span>
            <strong>
              {approved ? formatDate(membership.startDate) : "Not started"}
            </strong>
          </div>

          <div>
            <span>Expiry Date</span>
            <strong>
              {approved ? formatDate(membership.endDate) : "Not started"}
            </strong>
          </div>
        </div>

        <div className="membership-expiry">
          {approved ? (
            <>
              <h3>
                {remainingDays === 0
                  ? "Membership Expired"
                  : `Expires in ${remainingDays} days`}
              </h3>
              <p>Your membership validity started after owner approval.</p>
            </>
          ) : (
            <>
              <h3>Waiting for Owner Approval</h3>
              <p>
                Your membership request has been submitted. The validity
                period will begin once the gym owner verifies your payment.
              </p>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          BALAJI <span>GYM</span>
        </Link>

        <p className="sidebar-label">MENU</p>

        <nav className="dashboard-nav">
          {menuItems.map((item) => (
            <button
              key={item}
              className={activeTab === item ? "active" : ""}
              onClick={() => {
                setError("");
                setActiveTab(item);
              }}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="dashboard-main">
        {activeTab === "Overview" && (
          <>
            <div className="dashboard-welcome">
              <div className="welcome-content">
                <p className="dashboard-small-label">MEMBER DASHBOARD</p>
                <h1>Welcome Back!</h1>
                <p>
                  Stay consistent, stay strong. Your fitness journey continues
                  here.
                </p>

                <div className="welcome-actions">
                  <Link to="/plans" className="dashboard-primary-btn">
                    Explore Memberships
                  </Link>

                  <button
                      type="button"
                      className="dashboard-secondary-btn"
                      onClick={() => navigate("/")}
                    >
                      Visit Website
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "My Membership" && (
          <section className="dashboard-section">
            <p className="dashboard-small-label">MEMBERSHIP</p>
            <h1>My Membership</h1>
            <p className="dashboard-subtitle">
              View your current membership and its validity.
            </p>

            {renderMembershipDetails()}
          </section>
        )}

        {activeTab === "Membership History" && (
          <section className="dashboard-section">
            <p className="dashboard-small-label">YOUR RECORDS</p>
            <h1>Membership History</h1>
            <p className="dashboard-subtitle">
              Your previously approved memberships.
            </p>

            {loading ? (
              <p className="dashboard-message">Loading history...</p>
            ) : error ? (
              <p className="dashboard-error">{error}</p>
            ) : paidHistory.length === 0 ? (
              <div className="dashboard-info-card">
                <h3>No Membership History</h3>
                <p>Your completed memberships will appear here.</p>
              </div>
            ) : (
              <div className="dashboard-list">
                {paidHistory.map((item) => (
                  <div className="history-item" key={item._id}>
                    <div>
                      <h3>{item.plan?.name || "Gym Membership"}</h3>
                      <p>
                        {formatDate(item.startDate)} — {formatDate(item.endDate)}
                      </p>
                      <p>Payment Method: {getPaymentMethod(item)}</p>
                    </div>

                    <span className="status-badge status-active">
                      {getStatusLabel(item)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "Payments" && (
          <section className="dashboard-section">
            <p className="dashboard-small-label">TRANSACTIONS</p>
            <h1>Payments</h1>
            <p className="dashboard-subtitle">
              Track your payment requests and completed payments.
            </p>

            {loading ? (
              <p className="dashboard-message">Loading payments...</p>
            ) : error ? (
              <p className="dashboard-error">{error}</p>
            ) : (
              <>
                {membershipHistory
                  .filter((item) => item.paymentStatus !== "paid")
                  .map((item) => (
                    <div className="payment-item" key={item._id}>
                      <div>
                        <h3>{item.plan?.name || "Gym Membership"}</h3>
                        <p>
                          Amount: ₹{item.plan?.price ?? "Not available"}
                        </p>
                        <p>Method: {getPaymentMethod(item)}</p>
                        <p>Request Date: {formatDate(item.createdAt)}</p>
                      </div>

                      <span
                        className={`status-badge ${
                          item.paymentStatus === "failed"
                            ? "status-failed"
                            : "status-pending"
                        }`}
                      >
                        {getPaymentLabel(item)}
                      </span>

                      {item.paymentStatus === "pending" && (
                        <p className="payment-note">
                          Your request has been sent to the gym owner for
                          payment verification. Your membership will become
                          active after approval.
                        </p>
                      )}
                    </div>
                  ))}

                {paidPayments.map((item) => (
                  <div className="payment-item" key={item._id}>
                    <div>
                      <h3>{item.plan?.name || "Gym Membership"}</h3>
                      <p>
                        Amount: ₹{item.plan?.price ?? "Not available"}
                      </p>
                      <p>Method: {getPaymentMethod(item)}</p>
                      <p>Approved Date: {formatDate(item.startDate)}</p>
                    </div>

                    <span className="status-badge status-active">
                      Payment Completed
                    </span>
                  </div>
                ))}

                {membershipHistory.length === 0 && (
                  <div className="dashboard-info-card">
                    <h3>No Payment Records</h3>
                    <p>Your payment details will appear here.</p>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {activeTab === "My Profile" && (
          <section className="dashboard-section">
            <p className="dashboard-small-label">ACCOUNT</p>
            <h1>My Profile</h1>
            <p className="dashboard-subtitle">
              Your personal account information.
            </p>

            <div className="dashboard-info-card profile-card">
              <div className="profile-detail">
                <span>Full Name</span>
                <strong>{user?.fullname || "Not available"}</strong>
              </div>

              <div className="profile-detail">
                <span>Username</span>
                <strong>{user?.username || "Not available"}</strong>
              </div>

              <div className="profile-detail">
                <span>Email Address</span>
                <strong>{user?.email || "Not available"}</strong>
              </div>

              <div className="profile-detail">
                <span>Phone Number</span>
                <strong>{user?.phoneNumber || "Not available"}</strong>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
