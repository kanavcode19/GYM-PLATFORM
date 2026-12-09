
import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import "../styles/Plans.css";

function Plans() {
  const navigate = useNavigate();
  const location = useLocation();

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await api.get("/gym-plans");
        setPlans(response.data.data || []);
      } catch (err) {
        console.error("Error fetching gym plans:", err);
        setError("Unable to load plans. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleChoosePlan = (plan) => {
    const user = localStorage.getItem("user");

    if (!user) {
      navigate("/login", {
        state: { selectedPlan: plan },
      });
      return;
    }

    navigate("/checkout", {
      state: { selectedPlan: plan },
    });
  };

  return (
    <main className="plans-page">
      <video className="plans-bg-video" autoPlay muted loop playsInline>
        <source src="/videos/gym1.mp4" type="video/mp4" />
      </video>

      <div className="plans-bg-overlay"></div>

      <Link to="/" className="plans-brand">
        BALAJI<span>.</span>
      </Link>

      <section className="plans-section">
        <p className="hero-label">INVEST IN YOURSELF</p>
        <h2>CHOOSE YOUR MEMBERSHIP.</h2>
        <p>One goal. One commitment. A stronger you.</p>

        <div className="membership-grid">
          {loading ? (
            <p>Loading plans...</p>
          ) : error ? (
            <p>{error}</p>
          ) : plans.length === 0 ? (
            <p>No plans available right now.</p>
          ) : (
            plans.map((plan) => (
              <article className="membership-card" key={plan._id}>
                <h3>{plan.name}</h3>

                <p className="membership-price">
                  ₹{Number(plan.price).toLocaleString("en-IN")}
                </p>

                <p>{plan.description}</p>
                <p>{plan.durationInMonths} months</p>

                <ul>
                  {(plan.features || []).map((feature, index) => (
                    <li key={`${plan._id}-${index}`}>{feature}</li>
                  ))}
                </ul>

                <button onClick={() => handleChoosePlan(plan)}>
                  Choose Plan →
                </button>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}

export default Plans;
