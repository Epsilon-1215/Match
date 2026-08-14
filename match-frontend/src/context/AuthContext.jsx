import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import { API_BASE_URL } from '../config';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [token, setToken] = useState(localStorage.getItem('access') || null);
    const [refresh, setRefresh] = useState(localStorage.getItem('refresh') || null);
    const [user, setUser] = useState(null);

    useEffect(() => {
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUser(decoded);
            } catch (err) {
                logout();
            }
        }
    }, [token]);

    useEffect(() => {
        // Silent refresh loop every 4 minutes (assuming 5 min expiration)
        const interval = setInterval(() => {
            if (refresh) {
                refreshToken();
            }
        }, 4 * 60 * 1000);
        return () => clearInterval(interval);
    }, [refresh]);

    const login = async (username, password) => {
        const res = await fetch(`${API_BASE_URL}/api/token/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (!res.ok) throw new Error('Invalid credentials');

        const data = await res.json();
        setToken(data.access);
        setRefresh(data.refresh);
        localStorage.setItem('access', data.access);
        localStorage.setItem('refresh', data.refresh);
    };

    const refreshToken = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/api/token/refresh/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh })
            });
            if (!res.ok) throw new Error('Session expired');

            const data = await res.json();
            setToken(data.access);
            localStorage.setItem('access', data.access);
        } catch (err) {
            logout();
        }
    };

    const logout = () => {
        setToken(null);
        setRefresh(null);
        setUser(null);
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, refreshToken }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
