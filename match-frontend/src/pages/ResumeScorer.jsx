import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';
import './ResumeScorer.css';

export default function ResumeScorer() {
    const { token, logout } = useAuth();
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        const saved = localStorage.getItem('lastAtsResult');
        if (saved) {
            try {
                setResults(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to parse previous ats result", e);
            }
        }
    }, []);

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile.type === 'application/pdf') {
                setFile(droppedFile);
                setError('');
            } else {
                setError('Please upload a valid PDF file.');
            }
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (selectedFile.type === 'application/pdf') {
                setFile(selectedFile);
                setError('');
            } else {
                setError('Please upload a valid PDF file.');
            }
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setError('Please select a file to upload.');
            return;
        }

        setLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(`${API_BASE_URL}/api/ats/analyze/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData,
            });

            if (res.status === 401) {
                logout();
                throw new Error('Session expired. Please log in again.');
            }

            if (!res.ok) {
                throw new Error('Upload failed. Please try again.');
            }

            const data = await res.json();
            setResults(data);
            localStorage.setItem('lastAtsResult', JSON.stringify(data));
        } catch (err) {
            setError(err.message || 'An error occurred during upload.');
        } finally {
            setLoading(false);
        }
    };

    const renderCheckItem = (label, passed, details, whyItMatters) => (
        <div className={`check-item ${passed ? 'passed' : 'failed'}`}>
            <div className="check-icon">{passed ? '✓' : '✗'}</div>
            <div className="check-content">
                <h4>{label}</h4>
                <div className="check-details">{details}</div>
                {whyItMatters && <p className="why-it-matters">{whyItMatters}</p>}
            </div>
        </div>
    );

    const getScoreSummary = (score) => {
        if (score >= 80) return "Strong ATS compatibility";
        if (score >= 50) return "Needs improvement";
        return "Significant gaps found";
    };

    return (
        <div className="page-container">
            <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>ATS Resume Scorer</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: 0, marginBottom: '2.5rem' }}>
                Get an instant score on how well your resume will perform against automated screening systems.
            </p>

            {!results && (
                <div className="upload-section">
                    <div
                        className="drop-zone"
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current.click()}
                    >
                        <div className="drop-icon">📄</div>
                        <h3>{file ? file.name : 'Drag & Drop your resume here'}</h3>
                        <p>or click to browse files (PDF only)</p>
                        <input
                            type="file"
                            accept=".pdf"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleFileChange}
                        />
                    </div>

                    {error && <div className="error-msg">{error}</div>}

                    <button
                        className="btn-primary upload-btn"
                        onClick={handleUpload}
                        disabled={!file || loading}
                    >
                        {loading ? 'Analyzing...' : 'Analyze Resume'}
                    </button>
                </div>
            )}

            {results && (
                <div className="results-section">
                    <button className="btn-secondary" onClick={() => {
                        setResults(null);
                        setFile(null);
                        localStorage.removeItem('lastAtsResult');
                    }}>
                        ← Analyze Another
                    </button>

                    <div className="score-banner">
                        <div className="score-gauge">
                            <svg viewBox="0 0 36 36" className="circular-chart">
                                <path className="circle-bg"
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path className="circle"
                                    strokeDasharray={`${results.ats_score}, 100`}
                                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <text x="18" y="20.35" className="percentage">{Math.round(results.ats_score)}%</text>
                            </svg>
                        </div>
                        <div className="score-banner-text">
                            <h2>Overall ATS Match Score</h2>
                            <p className="score-summary">{getScoreSummary(results.ats_score)}</p>
                        </div>
                    </div>

                    <h3 className="checklist-heading">Diagnostic Breakdown</h3>
                    <div className="checklist-grid">
                        {renderCheckItem(
                            'Text Extraction',
                            results.ats_feedback.extraction === 'ok',
                            results.ats_feedback.extraction === 'ok' ? 'Text successfully extracted' : 'Extraction issues detected',
                            'Recruiters cannot parse empty or image-based PDFs.'
                        )}

                        {renderCheckItem(
                            'Contact Information',
                            results.ats_feedback.contact_info.passed,
                            <div className="chips-container">
                                Email: <span className={`chip ${results.ats_feedback.contact_info.email_found ? 'chip-success' : 'chip-warning'}`}>{results.ats_feedback.contact_info.email_found ? 'Found' : 'Missing'}</span>
                                Phone: <span className={`chip ${results.ats_feedback.contact_info.phone_found ? 'chip-success' : 'chip-warning'}`}>{results.ats_feedback.contact_info.phone_found ? 'Found' : 'Missing'}</span>
                            </div>,
                            'Recruiters and ATS parsers need to find your email and phone number instantly — missing info means instant rejection in automated screens.'
                        )}

                        {renderCheckItem(
                            'Standard Sections',
                            results.ats_feedback.sections.passed,
                            <div className="chips-container multi-line-chips">
                                {Object.entries(results.ats_feedback.sections.sections_found).map(([k, v]) => (
                                    <span key={k} className={`chip ${v ? 'chip-success' : 'chip-warning'}`}>
                                        {k}: {v ? 'Found' : 'Missing'}
                                    </span>
                                ))}
                            </div>,
                            'ATS systems look for standard headers like Education and Experience to parse your history.'
                        )}

                        {renderCheckItem(
                            'Keyword Density',
                            results.ats_feedback.keyword_density.passed,
                            <div>
                                <div style={{ marginBottom: '0.5rem' }}>Action verbs found: {results.ats_feedback.keyword_density.action_verb_count}</div>
                                <div className="progress-bar-bg">
                                    <div
                                        className="progress-bar-fill"
                                        style={{ width: `${Math.min(100, (results.ats_feedback.keyword_density.action_verb_count / 3) * 100)}%` }}
                                    ></div>
                                </div>
                            </div>,
                            'Action verbs indicate strong impact and leadership in your roles.'
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}