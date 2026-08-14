import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import JobListings from './pages/JobListings';
import ResumeScorer from './pages/ResumeScorer';
import Predictor from './pages/Predictor';
import Home from './pages/Home';

export default function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="app-layout">
                    <Navbar />
                    <main className="main-content">
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/trends" element={<Dashboard />} />
                            <Route path="/jobs" element={<JobListings />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/signup" element={<Signup />} />

                            <Route path="/ats" element={
                                <ProtectedRoute>
                                    <ResumeScorer />
                                </ProtectedRoute>
                            } />

                            <Route path="/predictor" element={
                                <ProtectedRoute>
                                    <Predictor />
                                </ProtectedRoute>
                            } />
                        </Routes>
                    </main>
                </div>
            </Router>
        </AuthProvider>
    );
}
