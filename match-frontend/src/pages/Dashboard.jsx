import { useEffect, useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    defaults
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import './Dashboard.css';
import { API_BASE_URL } from '../config';

// 8. Custom Plugin for subtle labels instead of relying on hover
const subtleDataLabels = {
    id: 'subtleDataLabels',
    afterDatasetsDraw(chart) {
        const { ctx, data } = chart;
        ctx.save();
        ctx.font = '500 11px Inter, sans-serif';
        ctx.fillStyle = '#94a3b8'; // text-muted
        ctx.textBaseline = 'middle';

        const dataset = data.datasets[0];
        const meta = chart.getDatasetMeta(0);

        meta.data.forEach((datapoint, index) => {
            const value = dataset.data[index];
            if (!value) return;

            if (chart.options.indexAxis === 'y') {
                ctx.textAlign = 'left';
                ctx.fillText(value, datapoint.x + 8, datapoint.y);
            } else {
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText(value, datapoint.x, datapoint.y - 8);
            }
        });
        ctx.restore();
    }
};

ChartJS.register(
    CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend, Filler, subtleDataLabels
);

// ----- TYPOGRAPHY & DEFAULTS -----
defaults.font.family = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
defaults.font.size = 12;
defaults.color = '#94a3b8'; // var(--text-muted)

// ----- TOOLTIPS -----
defaults.plugins.tooltip.backgroundColor = '#1e293b';
defaults.plugins.tooltip.titleColor = '#f8fafc';
defaults.plugins.tooltip.bodyColor = '#f8fafc';
defaults.plugins.tooltip.borderColor = '#334155';
defaults.plugins.tooltip.borderWidth = 1;
defaults.plugins.tooltip.cornerRadius = 8;
defaults.plugins.tooltip.padding = 12;

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${API_BASE_URL}/api/trends/summary/`)
            .then(res => res.json())
            .then(json => {
                setData(json);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    if (loading) return <div className="page-container loading">Loading market trends...</div>;
    if (!data) return <div className="page-container error">Error loading trends data. Is the backend running?</div>;

    // ----- 1. GRADIENT FILLS & PALETTE -----
    const getBarGradient = (context, startColor, endColor, isHorizontal = false) => {
        const chart = context.chart;
        const { ctx, chartArea } = chart;
        if (!chartArea) return startColor; // fallback before chart measures
        let gradient;
        if (isHorizontal) {
            gradient = ctx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
            gradient.addColorStop(0, endColor); // transparent/dark at base
            gradient.addColorStop(1, startColor); // bright at tip
        } else {
            gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, startColor);
            gradient.addColorStop(1, endColor);
        }
        return gradient;
    };

    const gradientPalette = [
        { start: 'rgba(79, 70, 229, 1)', end: 'rgba(79, 70, 229, 0.2)' },   // Primary
        { start: 'rgba(16, 185, 129, 1)', end: 'rgba(16, 185, 129, 0.2)' }, // Success
        { start: 'rgba(6, 182, 212, 1)', end: 'rgba(6, 182, 212, 0.2)' },   // Cyan
        { start: 'rgba(245, 158, 11, 1)', end: 'rgba(245, 158, 11, 0.2)' }, // Warning
        { start: 'rgba(236, 72, 153, 1)', end: 'rgba(236, 72, 153, 0.2)' }, // Pink accent
    ];

    // ----- 2. & 9. BAR CHART OPTIONS -----
    const horizBarOptions = {
        maintainAspectRatio: false,
        indexAxis: 'y',
        layout: { padding: { right: 30 } }, // Room for data labels
        plugins: { legend: { display: false } },
        scales: {
            x: {
                grid: { display: false },
                border: { display: false },
                ticks: { display: false } // Ditch axis labels in favor of inline data labels
            },
            y: {
                grid: { display: false },
                border: { display: false },
                ticks: { font: { weight: 600 } } // 9. Typography Weight for categories
            }
        }
    };

    // ----- 4. & 5. & 7. BAR SPACING & RADII -----
    const barSpacingOpts = {
        borderRadius: 6, // 5. Generous rounding 
        categoryPercentage: 0.8, // 4. Breathing room
        barPercentage: 0.6,
        borderWidth: 0,
    };

    // Skills
    const skillsData = {
        labels: data.top_skills.map(s => s.skill),
        datasets: [{
            label: 'Demand Count',
            data: data.top_skills.map(s => s.count),
            backgroundColor: (context) => {
                const color = gradientPalette[context.dataIndex % gradientPalette.length];
                return getBarGradient(context, color.start, color.end, true);
            },
            hoverBackgroundColor: (context) => {
                const color = gradientPalette[context.dataIndex % gradientPalette.length];
                // Slightly boost base opacity on hover
                return getBarGradient(context, color.start, color.end.replace('0.2)', '0.5)'), true);
            },
            ...barSpacingOpts
        }]
    };

    // Companies - 3. Switched to Horizontal
    const companiesData = {
        labels: data.top_companies.map(c => c.company),
        datasets: [{
            label: 'Posting Count',
            data: data.top_companies.map(c => c.posting_count),
            backgroundColor: (context) => {
                const color = gradientPalette[(context.dataIndex + 1) % gradientPalette.length];
                return getBarGradient(context, color.start, color.end, true);
            },
            hoverBackgroundColor: (context) => {
                const color = gradientPalette[(context.dataIndex + 1) % gradientPalette.length];
                return getBarGradient(context, color.start, color.end.replace('0.2)', '0.5)'), true);
            },
            ...barSpacingOpts
        }]
    };

    // Cities
    const cityData = {
        labels: data.top_cities ? data.top_cities.map(c => c.city || 'Unknown') : [],
        datasets: [{
            label: 'Jobs',
            data: data.top_cities ? data.top_cities.map(c => c.count) : [],
            backgroundColor: (context) => {
                const color = gradientPalette[(context.dataIndex + 2) % gradientPalette.length];
                return getBarGradient(context, color.start, color.end, true);
            },
            hoverBackgroundColor: (context) => {
                const color = gradientPalette[(context.dataIndex + 2) % gradientPalette.length];
                return getBarGradient(context, color.start, color.end.replace('0.2)', '0.5)'), true);
            },
            ...barSpacingOpts
        }]
    };

    // Line Chart
    const datesData = {
        labels: data.postings_over_time.map(d => d.date),
        datasets: [{
            label: 'Job Postings',
            data: data.postings_over_time.map(d => d.count),
            borderColor: '#f59e0b',
            borderWidth: 3,
            backgroundColor: (context) => {
                const chart = context.chart;
                const { ctx, chartArea } = chart;
                if (!chartArea) return 'rgba(245, 158, 11, 0.2)';
                const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                gradient.addColorStop(0, 'rgba(245, 158, 11, 0.6)');
                gradient.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
                return gradient;
            },
            fill: true,
            tension: 0.45,
            pointBackgroundColor: '#f59e0b',
            pointBorderColor: '#1e293b',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8,
        }]
    };

    const lineOptions = {
        maintainAspectRatio: false,
        layout: { padding: { top: 20 } },
        plugins: {
            legend: {
                display: true,
                labels: { usePointStyle: true, boxWidth: 8, font: { weight: 500 } }
            }
        },
        scales: {
            x: {
                grid: { display: false },
                border: { display: false },
                ticks: { font: { weight: 500 } },
                borderDash: [5, 5]
            },
            y: {
                grid: { display: false }, // Removed completely
                border: { display: false },
                ticks: { display: false } // Hide ticks for clean look
            }
        }
    };

    // Doughnut
    const remoteData = {
        labels: ['Remote', 'Onsite'],
        datasets: [{
            data: [data.remote_vs_onsite.remote_percent, data.remote_vs_onsite.onsite_percent],
            backgroundColor: ['rgba(16, 185, 129, 0.9)', 'rgba(79, 70, 229, 0.9)'], // --success, --primary
            hoverBackgroundColor: ['rgba(16, 185, 129, 1)', 'rgba(79, 70, 229, 1)'],
            borderWidth: 0,
            hoverOffset: 6,
            cutout: '70%'
        }]
    };

    const doughnutOptions = {
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { usePointStyle: true, padding: 20, font: { weight: 500 } }
            }
        },
        animation: { animateScale: true, animateRotate: true }
    };

    // 6. Accented cards & 4. Padding inside cards handled via inline styles
    const cardStyle = (accentHex) => ({
        borderTop: `4px solid ${accentHex}`,
        padding: '2rem' // 4. Generous spacing
    });

    return (
        <div className="page-container">
            <h1 className="page-title" style={{ marginBottom: '0.25rem' }}>Job Market Trends</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', marginTop: 0, marginBottom: '2.5rem' }}>
                Live insights from India's tech job market, refreshed weekly.
            </p>

            <div className="charts-grid">
                <div className="chart-card" style={cardStyle('#4F46E5')}>
                    <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', fontWeight: 600, letterSpacing: '0.02em', marginBottom: '0.25rem' }}>Top Skills in Demand</h3>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: 0, marginBottom: '1.5rem' }}>The most frequently requested skills across current listings.</p>
                    <div className="chart-wrapper">
                        <Bar data={skillsData} options={horizBarOptions} />
                    </div>
                </div>

                <div className="chart-card" style={cardStyle('#10b981')}>
                    <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', fontWeight: 600, letterSpacing: '0.02em', marginBottom: '0.25rem' }}>Top Companies Hiring</h3>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: 0, marginBottom: '1.5rem' }}>Employers actively posting the most open roles.</p>
                    <div className="chart-wrapper">
                        <Bar data={companiesData} options={horizBarOptions} />
                    </div>
                </div>

                <div className="chart-card full-width" style={{ ...cardStyle('#f59e0b'), paddingBottom: '3rem' }}>
                    <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', fontWeight: 600, letterSpacing: '0.02em', marginBottom: '0.25rem' }}>Postings Over Time</h3>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: 0, marginBottom: '1.5rem' }}>Volume of tech job postings published recently.</p>
                    <div className="chart-wrapper line-chart">
                        <Line data={datesData} options={lineOptions} />
                    </div>
                </div>

                <div className="chart-card" style={cardStyle('#06b6d4')}>
                    <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', fontWeight: 600, letterSpacing: '0.02em', marginBottom: '0.25rem' }}>Remote vs Onsite</h3>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: 0, marginBottom: '1.5rem' }}>The distribution of flexible work options.</p>
                    <div className="chart-wrapper" style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                        <div style={{ width: '100%', maxWidth: '250px' }}>
                            <Doughnut data={remoteData} options={doughnutOptions} />
                            <div className="doughnut-center-label">
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f8fafc' }}>
                                    {Math.round(data.remote_vs_onsite.remote_percent)}%
                                </span>
                                <br />
                                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Remote</span>
                            </div>
                        </div>
                    </div>
                    <p style={{ textAlign: 'center', fontSize: '0.8rem', color: '#94a3b8', marginTop: '1.5rem' }}>
                        Based on known work mode (excluding {data.remote_vs_onsite.unknown} unknown)
                    </p>
                </div>

                <div className="chart-card" style={cardStyle('#ec4899')}>
                    <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', fontWeight: 600, letterSpacing: '0.02em', marginBottom: '0.25rem' }}>Top Hiring Cities</h3>
                    <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginTop: 0, marginBottom: '1.5rem' }}>Primary locations for open tech positions.</p>
                    <div className="chart-wrapper">
                        <Bar data={cityData} options={horizBarOptions} />
                    </div>
                </div>
            </div>
        </div>
    );
}
