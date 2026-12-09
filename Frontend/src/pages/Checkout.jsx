
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import "../styles/Checkout.css";

function Checkout() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const plan = state?.selectedPlan;

  const [method, setMethod] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequest = async () => {
    if (!method) {
      setMessage("Please select a payment method.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await api.post("/memberships", {
        planId: plan._id,
        startDate: new Date().toISOString(),
        paymentMethod: method,
      });

      setMessage(
        "Your membership request has been submitted. Please wait for owner approval."
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Unable to submit your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!plan) {
    return (
      <main className="checkout-page">
        <h2>No plan selected</h2>
        <button onClick={() => navigate("/plans")}>
          Explore Plans
        </button>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <header className="checkout-header">
        <Link to="/" className="checkout-brand">
          BALAJI<span>.</span>
        </Link>
        <Link to="/plans" className="checkout-back">
          ← Back to Plans
        </Link>
      </header>

      <section className="checkout-container">
        <div className="checkout-heading">
          <p className="checkout-label">YOUR FITNESS JOURNEY</p>
          <h1>Complete Your Membership</h1>
          <p>One step closer to a stronger you.</p>
        </div>

        <div className="checkout-card">
          <div className="checkout-plan">
            <p className="checkout-label">SELECTED PLAN</p>
            <h2>{plan.name}</h2>
            <p>{plan.description}</p>

            <div className="checkout-detail">
              <span>Duration</span>
              <strong>{plan.durationInMonths} months</strong>
            </div>

            <div className="checkout-detail">
              <span>Total amount</span>
              <strong className="checkout-price">
                ₹{Number(plan.price).toLocaleString("en-IN")}
              </strong>
            </div>

            <ul className="checkout-features">
              {plan.features?.map((feature) => (
                <li key={feature}>✓ {feature}</li>
              ))}
            </ul>
          </div>

          <div className="checkout-payment">
            <p className="checkout-label">PAYMENT METHOD</p>
            <h2>How would you like to pay?</h2>

            <button
              className={`payment-option ${
                method === "online" ? "selected" : ""
              }`}
              onClick={() => {
                setMethod("online");
                setMessage("");
              }}
            >
              <span className="payment-option-icon">▦</span>
              <span>
                <strong>Online Payment</strong>
                <small>Scan the gym's QR code to pay</small>
              </span>
              <span className="payment-radio">
                {method === "online" ? "●" : "○"}
              </span>
            </button>

            <button
              className={`payment-option ${
                method === "cash" ? "selected" : ""
              }`}
              onClick={() => {
                setMethod("cash");
                setMessage("");
              }}
            >
              <span className="payment-option-icon">₹</span>
              <span>
                <strong>Cash Payment</strong>
                <small>Pay directly at the gym</small>
              </span>
              <span className="payment-radio">
                {method === "cash" ? "●" : "○"}
              </span>
            </button>

            {method === "online" && (
              <div className="checkout-qr-section">
                <h3>Scan & Pay</h3>
                <p>Scan using your preferred UPI app.</p>
                <img
                  src="/images/My_QR.jpeg"
                  alt="BALAJI Gym payment QR code"
                  className="checkout-qr"
                />
                <p className="checkout-note">
                  After paying, submit your request and contact the gym owner
                  to confirm your payment.
                </p>
                <button
                  className="checkout-submit"
                  onClick={handleRequest}
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "I've Paid →"}
                </button>
              </div>
            )}

            {method === "cash" && (
              <div className="checkout-cash-section">
                <h3>Pay at the Gym</h3>
                <p>
                  Submit your request and pay at the gym. The owner will
                  confirm your payment before activating your membership.
                </p>
                <button
                  className="checkout-submit"
                  onClick={handleRequest}
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Request Membership →"}
                </button>
              </div>
            )}

            {message && (
              <p className="checkout-message" role="status">
                {message}
              </p>
            )}

            <p className="checkout-security">
              Membership activation requires owner approval.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Checkout;
