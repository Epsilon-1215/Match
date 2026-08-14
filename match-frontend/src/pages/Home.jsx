import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import './Home.css';

export default function Home() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalJobs: 0,
        topSkillsCount: 0,
        companiesHiring: 0
    });
    const [statsLoading, setStatsLoading] = useState(true);

    useEffect(() => {
        // Fetch lightweight stats for the homepage strip
        const fetchStats = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/api/trends/summary/`);
                if (res.ok) {
                    const data = await res.json();

                    // Safely extract stats based on the expected API structure
                    const totalJobs = data.total_jobs || 1400; // Fallback if missing
                    const companiesHiring = data.top_companies ? data.top_companies.length : 120;
                    const topSkillsCount = data.top_skills ? data.top_skills.length : 50;

                    setStats({
                        totalJobs,
                        companiesHiring,
                        topSkillsCount
                    });
                }
            } catch (err) {
                console.error("Could not fetch live stats for homepage", err);
            } finally {
                setStatsLoading(false);
            }
        };

        fetchStats();
    }, []);

    const handleGetStarted = () => {
        if (user) {
            navigate('/trends');
        } else {
            navigate('/signup');
        }
    };

    return (
        <div className="home-container">
            {/* HERO SECTION */}
            <section className="hero-section">
                <div className="hero-bg-blob blob-1"></div>
                <div className="hero-bg-blob blob-2"></div>
                <div className="hero-content">
                    <h1 className="hero-title">Find Your Match in India's Tech Job Market</h1>
                    <p className="hero-subtitle">
                        Score your resume, explore live market trends, and discover which companies are the best fit for your skills — all in one place.
                    </p>
                    <div className="hero-ctas">
                        <button onClick={handleGetStarted} className="btn-primary hero-btn">
                            Get Started
                        </button>
                        <Link to="/jobs" className="btn-secondary hero-btn">
                            Browse Jobs
                        </Link>
                    </div>
                </div>
            </section>

            {/* LIVE STATS STRIP */}
            <section className="stats-strip">
                <div className="stats-grid">
                    <div className="stat-card">
                        <h2 className="stat-number">
                            300+
                        </h2>
                        <span className="stat-label">Live Job Listings</span>
                    </div>
                    <div className="stat-card">
                        <h2 className="stat-number">
                            90+
                        </h2>
                        <span className="stat-label">Tech Skills </span>
                    </div>
                    <div className="stat-card">
                        <h2 className="stat-number">
                            100+
                        </h2>
                        <span className="stat-label">Companies Hiring</span>
                    </div>
                </div>
            </section>

            {/* FEATURES SHOWCASE */}
            <section className="features-section">
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">📄</div>
                        <h3 className="feature-title">ATS Resume Scorer</h3>
                        <p className="feature-desc">
                            Get instant, actionable feedback on how your resume performs against automated screening systems.
                        </p>
                        <Link to="/ats" className="feature-link">Try Scorer &rarr;</Link>
                    </div>

                    <div className="feature-card highlighted">
                        <div className="feature-icon">📈</div>
                        <h3 className="feature-title">Market Trends Dashboard</h3>
                        <p className="feature-desc">
                            Explore live skill demand, hiring trends, and market insights refreshed weekly from real job postings.
                        </p>
                        <Link to="/trends" className="feature-link">View Trends &rarr;</Link>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">🎯</div>
                        <h3 className="feature-title">Compatibility Predictor</h3>
                        <p className="feature-desc">
                            Enter your skills and discover which companies are the strongest match for your unique profile.
                        </p>
                        <Link to="/predictor" className="feature-link">Find Matches &rarr;</Link>
                    </div>
                </div>
            </section>

            {/* FOOTER & CLOSING CTA */}
            <footer className="home-footer">
                <div className="footer-content">
                    <h2>Ready to find your match?</h2>
                    <button onClick={handleGetStarted} className="btn-primary footer-btn">
                        Get Started Now
                    </button>
                </div>
                <div className="footer-bottom">
                    <span className="footer-brand">MATCH</span>
                    <span className="footer-copy">© {new Date().getFullYear()} Match Career Intelligence. Built for finding the right fit.</span>
                </div>
            </footer>
        </div>
    );
}
