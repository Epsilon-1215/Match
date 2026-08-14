import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Predictor.css';
import { API_BASE_URL } from '../config';

export default function Predictor() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const [skills, setSkills] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [empType, setEmpType] = useState('any');
    const [isRemote, setIsRemote] = useState(false);
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('search');

    const fetchHistory = async () => {
        try {
            setHistoryLoading(true);
            const res = await fetch(`${API_BASE_URL}/api/predictor/history/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.status === 401) { logout(); return; }
            if (res.ok) {
                const data = await res.json();
                setHistory(data);
            }
        } catch (e) {
            console.error("Failed to fetch history");
        } finally {
            setHistoryLoading(false);
        }
    };

    const groupHistory = (historyItems) => {
        const groups = {};
        historyItems.forEach(item => {
            const date = new Date(item.created_at);
            date.setSeconds(0, 0);
            const key = date.toISOString();
            if (!groups[key]) {
                groups[key] = { timestamp: date, items: [] };
            }
            groups[key].items.push(item);
        });

        Object.values(groups).forEach(group => {
            group.items.sort((a, b) => b.score - a.score);
        });

        return Object.values(groups).sort((a, b) => b.timestamp - a.timestamp);
    };

    useEffect(() => {
        const saved = localStorage.getItem('lastPredictorState');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.results) {
                    setResults(parsed.results);
                    setSkills(parsed.skills || []);
                    setEmpType(parsed.empType || 'any');
                    setIsRemote(parsed.isRemote || false);
                }
            } catch (e) {
                console.error("Failed to restore predictor state", e);
            }
        }
    }, []);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const val = inputValue.trim().toLowerCase();
            if (val && !skills.includes(val)) {
                setSkills([...skills, val]);
            }
            setInputValue('');
        } else if (e.key === 'Backspace' && inputValue === '' && skills.length > 0) {
            setSkills(skills.slice(0, -1));
        }
    };

    const removeSkill = (indexToRemove) => {
        setSkills(skills.filter((_, index) => index !== indexToRemove));
    };

    const handlePredict = async () => {
        if (skills.length === 0) {
            setError('Please add at least one skill.');
            return;
        }

        setLoading(true);
        setError('');

        const requestBody = { skills };
        if (empType !== 'any') requestBody.employment_type = empType;
        if (isRemote) requestBody.is_remote = true;

        try {
            const res = await fetch(`${API_BASE_URL}/api/predictor/predict/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(requestBody)
            });

            if (res.status === 401) {
                logout();
                throw new Error('Session expired');
            }

            if (!res.ok) {
                throw new Error('Prediction request failed.');
            }

            const data = await res.json();
            setResults(data);
            localStorage.setItem('lastPredictorState', JSON.stringify({
                results: data,
                skills,
                empType,
                isRemote
            }));
        } catch (err) {
            setError(err.message || 'An error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page-container">
            <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>Predictive Compatibility Model</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: 0, marginBottom: '2.5rem' }}>
                Enter your skills to see which companies are the strongest match based on real job market data.
            </p>

            <div className="predictor-tabs">
                <button
                    className={`tab-btn ${activeTab === 'search' ? 'active' : ''}`}
                    onClick={() => setActiveTab('search')}
                >
                    New Search
                </button>
                <button
                    className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                    onClick={() => {
                        setActiveTab('history');
                        fetchHistory();
                    }}
                >
                    History
                </button>
            </div>

            {activeTab === 'search' ? (
                <>
                    <div className="predictor-card">
                        <h3>Enter Your Skills</h3>
                        <p className="subtitle">Type a skill and press Enter to add it to your profile.</p>

                        <div className="tags-input-container">
                            {skills.map((skill, index) => (
                                <div className="tag" key={index}>
                                    <span className="tag-text">{skill}</span>
                                    <span className="tag-close" onClick={() => removeSkill(index)}>×</span>
                                </div>
                            ))}
                            <input
                                type="text"
                                className="tags-input"
                                placeholder={skills.length === 0 ? "e.g. Python, Django, AWS..." : ""}
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                            />
                        </div>

                        <div className="filter-row">
                            <select
                                value={empType}
                                onChange={e => setEmpType(e.target.value)}
                                className="filter-select"
                            >
                                <option value="any">Any Employment Type</option>
                                <option value="Full-time">Full-time</option>
                                <option value="Contractor">Contractor</option>
                                <option value="Internship">Internship</option>
                                <option value="Part-time">Part-time</option>
                            </select>

                            <label className="filter-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={isRemote}
                                    onChange={e => setIsRemote(e.target.checked)}
                                />
                                Remote only
                            </label>
                        </div>

                        {error && <div className="error-msg" style={{ marginTop: '1rem' }}>{error}</div>}

                        <button
                            className="btn-primary"
                            onClick={handlePredict}
                            disabled={loading || skills.length === 0}
                            style={{ marginTop: '1.5rem' }}
                        >
                            {loading ? 'Finding Matches...' : 'Find Matches'}
                        </button>
                    </div>

                    {results && (
                        <div className="results-container">
                            <h2>Top Matches for Your Profile</h2>
                            {results.length === 0 ? (
                                <p>No matches found based on those skills.</p>
                            ) : (
                                <div className="companies-list">
                                    {results.map((match, idx) => (
                                        <div
                                            className="company-card"
                                            key={match.id || idx}
                                            onClick={() => navigate(`/jobs?company=${match.company}&company_name=${encodeURIComponent(match.company_name)}`)}
                                            style={{ cursor: 'pointer' }}
                                            title={`View jobs at ${match.company_name}`}
                                        >
                                            <div className="company-info">
                                                <h4>{match.company_name}</h4>
                                                <span className="company-id">ID: {match.company}</span>
                                            </div>
                                            <div className="score-badge">
                                                <span className="score-value">{match.score.toFixed(1)}%</span> Match
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </>
            ) : (
                <div className="history-container">
                    {historyLoading ? (
                        <p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading history...</p>
                    ) : history.length === 0 ? (
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>You haven't run any predictions yet — try the form above.</p>
                    ) : (
                        <div className="history-groups">
                            {groupHistory(history).map(group => (
                                <div key={group.timestamp.toISOString()} className="history-group">
                                    <h3 className="history-group-title">
                                        {group.timestamp.toLocaleString(undefined, {
                                            month: 'short', day: 'numeric', year: 'numeric',
                                            hour: 'numeric', minute: '2-digit'
                                        })}
                                    </h3>
                                    <div className="companies-list">
                                        {group.items.map(item => (
                                            <div className="company-card" key={item.id} onClick={() => navigate(`/jobs?company=${item.company}&company_name=${encodeURIComponent(item.company_name)}`)} style={{ cursor: 'pointer' }} title={`View jobs at ${item.company_name}`}>
                                                <div className="company-info">
                                                    <h4>{item.company_name}</h4>
                                                    <span className="company-id">ID: {item.company}</span>
                                                </div>
                                                <div className="score-badge">
                                                    <span className="score-value">{item.score.toFixed(1)}%</span> Match
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
