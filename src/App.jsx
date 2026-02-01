import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Discover from './pages/Discover';
import PlayerProfile from './pages/PlayerProfile';
import Team from './pages/Team';
import Messages from './pages/Messages';
import ChatDetail from './pages/ChatDetail';
import MatchHistory from './pages/MatchHistory';
import TransferMarket from './pages/TransferMarket';
import Notifications from './pages/Notifications';
import Leaderboard from './pages/Leaderboard';
import PlayerDetails from './pages/PlayerDetails';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import ErrorBoundary from './components/ErrorBoundary';

const queryClient = new QueryClient();

function App() {
    return (
        <ErrorBoundary>
            <QueryClientProvider client={queryClient}>
                <AuthProvider>
                    <ThemeProvider>
                        <Toaster position="top-right" richColors closeButton />
                        <Router>
                            <Routes>
                                <Route path="/login" element={<Login />} />

                                {/* Protected Routes */}
                                <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                                    <Route index element={<Navigate to="/discover" replace />} />
                                    <Route path="discover" element={<Discover />} />
                                    <Route path="transfer" element={<TransferMarket />} />
                                    <Route path="messages" element={<Messages />} />
                                    <Route path="profile" element={<PlayerProfile />} />
                                    <Route path="team" element={<Team />} />
                                    <Route path="player/:id" element={<PlayerDetails />} />
                                </Route>

                                {/* Protected Standalone Pages */}
                                <Route path="/messages/:id" element={<ProtectedRoute><ChatDetail /></ProtectedRoute>} />
                                <Route path="/history" element={<ProtectedRoute><MatchHistory /></ProtectedRoute>} />
                                <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                                <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
                            </Routes>
                        </Router>
                    </ThemeProvider>
                </AuthProvider>
            </QueryClientProvider>
        </ErrorBoundary>
    );
}

export default App;
