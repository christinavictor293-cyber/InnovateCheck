
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import api from './services/api'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Ideas from './pages/Ideas'
import Assessments from './pages/Assessments'
import Reports from './pages/Reports'
import Workspace from './pages/Workspace'

// Check user authentication
function ProtectedRoute({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(null)

    useEffect(() => {
        const checkUser = async () => {
            try {
                const response = await api.get('/auth/me')

                if (response.data.success) {
                    setIsAuthenticated(true)
                }
                else {
                    setIsAuthenticated(false)
                }
            }
            catch (error) {
                setIsAuthenticated(false)
            }
        }

        checkUser()
    }, [])

    // Show loading while checking authentication
    if (isAuthenticated === null) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-3">
                    <span className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                    <p className="text-sm text-muted-foreground">Checking authentication...</p>
                </div>
            </div>
        )
    }

    // Redirect if user is not logged in
    if (!isAuthenticated) {
        return <Navigate to="/" replace />
    }

    return children
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/register" element={<Register />} />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/ideas"
                    element={
                        <ProtectedRoute>
                            <Ideas />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/assessments"
                    element={
                        <ProtectedRoute>
                            <Assessments />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute>
                            <Reports />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/workspace"
                    element={
                        <ProtectedRoute>
                            <Workspace />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    )
}

export default App
