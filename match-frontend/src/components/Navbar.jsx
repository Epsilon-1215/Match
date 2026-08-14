import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="nav-brand">
                <Link to="/">MATCH</Link>
            </div>
            <div className="nav-links">
                <NavLink to="/trends" className={({ isActive }) => isActive ? 'active nav-item' : 'nav-item'}>Trends</NavLink>
                <NavLink to="/jobs" className={({ isActive }) => isActive ? 'active nav-item' : 'nav-item'}>Browse Jobs</NavLink>
                {user ? (
                    <>
                        <NavLink to="/ats" className={({ isActive }) => isActive ? 'active nav-item' : 'nav-item'}>ATS Scorer</NavLink>
                        <NavLink to="/predictor" className={({ isActive }) => isActive ? 'active nav-item' : 'nav-item'}>Predictor</NavLink>
                        <button onClick={logout} className="btn-logout">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="btn-login-outline">Login</Link>
                        <Link to="/signup" className="btn-login">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
