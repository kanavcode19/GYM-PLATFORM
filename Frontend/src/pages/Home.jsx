
import { Link } from "react-router-dom";
import "../styles/Home.css";

function Home() {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const gymLocation =
    "https://www.google.com/maps/place/Balaji+fitness+health+club+kathua/@32.3880913,75.5144476,17z/";

  return (
    <main className="home">
      {/* Hero section */}
      <section className="hero-section" id="home">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src="/videos/gym3.mp4" type="video/mp4" />
        </video>

        <div className="video-overlay" />

        <nav className="navbar">
          <Link to="/" className="logo">
            BALAJI.
          </Link>

          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/plans">Plans</Link>
            <a href="#about">About</a>
          </div>

          <div className="nav-actions">
            <a
              href={gymLocation}
              target="_blank"
              rel="noopener noreferrer"
              className="location-btn"
              aria-label="View gym location on Google Maps"
              title="Find our gym"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <span>Location</span>
            </a>

            {user?.role === "owner" ? (
              <Link to="/owner-dashboard" className="login-btn">
                Owner Dashboard
              </Link>
            ) : user ? (
              <Link to="/dashboard" className="login-btn">
                My Dashboard
              </Link>
            ) : (
              <Link to="/login" className="login-btn">
                Login
              </Link>
            )}
          </div>
        </nav>

        <div className="hero">
          <p className="hero-label">YOUR FITNESS. YOUR RULES.</p>
          <h1>
            BUILT BY <span>STRENGTH.</span>
            <br />
            DEFINED BY YOU.
          </h1>
          <p className="hero-description">
            Train harder. Get stronger. Become your best self.
          </p>

          <Link to="/plans">
            <button className="explore-btn">
              Explore Memberships →
            </button>
          </Link>
        </div>
      </section>

      {/* Second video section */}
      <section className="second-video-section">
        <video className="second-video" autoPlay muted loop playsInline>
          <source src="/videos/gym2.mp4" type="video/mp4" />
        </video>

        <div className="second-video-overlay" />

        <div className="second-video-content">
          <p className="hero-label">NO EXCUSES. JUST RESULTS.</p>
          <h2>
            PUSH YOUR <span>LIMITS.</span>
          </h2>
          <p>Every rep takes you closer to your best self.</p>
        </div>
      </section>

      {/* About section */}
          
      {/* About Balaji Fitness Health Club */}
      <section className="about-section" id="about">
        <p className="hero-label">GET TO KNOW US</p>

        <h2>
          ABOUT <span>BALAJI FITNESS.</span>
        </h2>

          <p className="about-description">
            Established in 2012, Balaji Fitness Health Club is a place
            dedicated to fitness, strength, and a healthier lifestyle.
            With two floors, trainer support, and facilities designed
            for your fitness journey, we help you stay committed to
            your goals.
          </p>

          {/* Gym statistics */}
          <div className="gym-stats">
            <article className="gym-stat">
              <h3>2012</h3>
              <p>Established</p>
            </article>

            <article className="gym-stat">
              <h3>2</h3>
              <p>Trainers</p>
            </article>

            <article className="gym-stat">
              <h3>2</h3>
              <p>Floors</p>
            </article>

            <article className="gym-stat">
              <h3>6 Days</h3>
              <p>Open Every Week</p>
            </article>
          </div>

          {/* Facilities */}
          <div className="gym-facilities">
            <p className="hero-label">OUR FACILITIES</p>
            <h2>MADE FOR YOUR <span>COMFORT.</span></h2>

            <div className="about-highlights">
              <article className="about-card">
                <h3>❄️ Partially AC</h3>
                <p>Air-conditioned facilities in selected areas of the gym.</p>
              </article>

              <article className="about-card">
                <h3>💧 Drinking Water</h3>
                <p>Drinking water facility available for members.</p>
              </article>

              <article className="about-card">
                <h3>🧖 Spa & Steam Rooms</h3>
                <p>Relax and refresh with our spa and steam room facilities.</p>
              </article>

              <article className="about-card">
                <h3>🚿 Changing Rooms & Bathrooms</h3>
                <p>Dedicated spaces to change and freshen up before or after training.</p>
              </article>

              <article className="about-card">
                <h3>📸 Posing Corner</h3>
                <p>A dedicated spot to capture your fitness progress.</p>
              </article>

              <article className="about-card">
                <h3>💪 Two-Floor Gym</h3>
                <p>Two floors dedicated to your fitness experience.</p>
              </article>
            </div>
          </div>

          {/* Timings and contact */}
          <div className="gym-contact">
            <p className="hero-label">PLAN YOUR VISIT</p>
            <h2>COME <span>TRAIN WITH US.</span></h2>

            <div className="contact-details">
              <div className="contact-item">
                <h3>🕒 Opening Hours</h3>
                <p>Morning: 6:00 AM – 10:30 AM</p>
                <p>Evening: 4:00 PM – 10:00 PM</p>
                <p className="closed-day">Sunday: Closed</p>
              </div>

              <div className="contact-item">
                <h3>📞 Contact Us</h3>
                <p>Balaji Fitness Health Club</p>
                <a href="tel:7006319446">7006319446</a>
              </div>

              <div className="contact-item">
                <h3>📍 Our Location</h3>
                <p>
                  Patel Nagar Lane, College Road, opposite DC Office,
                  Patel Nagar Area, Kathua, Jammu and Kashmir – 184104
                </p>

                <a
                  className="about-location-link"
                  href="https://www.google.com/maps/place/Balaji+fitness+health+club+kathua/@32.3880913,75.5144476,17z/data=!3m1!4b1!4m6!3m5!1s0x391c7071ec5dad87:0xe25699be2a28b4d7!8m2!3d32.3880868!4d75.5170225!16s%2Fg%2F11g9f1ds3x?entry=ttu&g_ep=EgoyMDI2MTAxOC4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Get Directions →
                </a>
              </div>
            </div>
          </div>
        </section>


      {/* Footer */}
      <footer className="site-footer">
        <h2 className="logo">BALAJI.</h2>
        <p>Built with passion in India 🇮🇳</p>
        <p>Strength. Discipline. Progress.</p>

        <p className="copyright">
          © 2026 BALAJI. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

export default Home;
