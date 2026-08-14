import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import './JobListings.css';

export default function JobListings() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();

    const companyId = searchParams.get('company');
    const companyName = searchParams.get('company_name');

    useEffect(() => {
        const url = companyId
            ? `${API_BASE_URL}/api/trends/postings/?company=${companyId}`
            : `${API_BASE_URL}/api/trends/postings/`;

        fetch(url)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch job postings');
                return res.json();
            })
            .then(data => {
                // Handle both paginated { results: [...] } and unpaginated [...] responses
                setJobs(data.results || data);
                setLoading(false);
            })
            .catch(err => {
                setError(err.message);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="page-container loading">Loading jobs...</div>;
    if (error) return <div className="page-container error">{error}</div>;

    return (
        <div className="page-container">
            <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>Browse Jobs</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: 0, marginBottom: '2.5rem' }}>
                Live listings refreshed weekly from across India's tech job market.
            </p>

            {companyId && (
                <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)', padding: '1rem', borderRadius: '8px', border: '1px solid var(--primary)' }}>
                    <h3 style={{ margin: 0, color: 'var(--text-main)' }}>Showing jobs at {companyName || 'selected company'}</h3>
                    <Link to="/jobs" className="btn-secondary" style={{ textDecoration: 'none' }}>Clear filter</Link>
                </div>
            )}

            <div className="jobs-list">
                {jobs.map(job => (
                    <div className="job-card" key={job.id}>
                        <div className="job-header">
                            <div>
                                <h2>{job.title}</h2>
                                <h3 className="company-name">{job.company_name}</h3>
                            </div>
                            {job.apply_link ? (
                                <a href={job.apply_link} target="_blank" rel="noopener noreferrer" className="btn-primary apply-btn">
                                    Apply
                                </a>
                            ) : (
                                <button className="btn-primary apply-btn" disabled title="Link unavailable">Apply</button>
                            )}
                        </div>

                        <div className="job-details">
                            <span className="job-location">📍 {job.location || `${job.city || ''} ${job.state || ''}`.trim() || 'Location unknown'}</span>
                            <span className="job-date">📅 {new Date(job.posted_date).toLocaleDateString()}</span>
                        </div>

                        <div className="job-badges">
                            {job.employment_type && <span className="badge badge-emp">{job.employment_type}</span>}
                            {job.is_remote && <span className="badge badge-remote">Remote</span>}
                        </div>

                        {job.skills && job.skills.length > 0 && (
                            <div className="job-skills">
                                <strong>Skills:</strong> {job.skills.join(', ')}
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {jobs.length === 0 && <p style={{ textAlign: 'center' }}>No jobs found.</p>}
        </div>
    );
}
