import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jwtDecode } from 'jwt-decode';

export default function ProtectedRoute({ children }) {
    const { token, logout } = useAuth();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 < Date.now()) {
            logout();
            return <Navigate to="/login" replace />;
        }
    } catch (e) {
        logout();
        return <Navigate to="/login" replace />;
    }

    return children;
}
