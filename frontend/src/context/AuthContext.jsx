import { createContext, useState, useEffect, useContext } from 'react';
import { API_BASE_URL } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // BroadcastChannel for tab synchronization
        const authChannel = new BroadcastChannel('auth_channel');

        authChannel.onmessage = (event) => {
            if (event.data.type === 'LOGOUT') {
                setUser(null);
                localStorage.removeItem('user');
                localStorage.removeItem('accessToken');
                if (window.location.pathname !== '/login') {
                    window.location.href = '/login';
                }
            } else if (event.data.type === 'LOGIN') {
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    setUser(JSON.parse(storedUser));
                }
            }
        };

        // Check for stored session
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                setUser(parsedUser);
                verifyBackendSession(parsedUser);
            } catch (error) {
                console.error('Failed to parse stored user:', error);
                localStorage.removeItem('user');
            }
        }

        setLoading(false);

        return () => {
            authChannel.close();
        };
    }, []);

    const verifyBackendSession = async (user) => {
        // For trainers, use the trainer profile endpoint which is more reliable
        if (user.role === 'Trainer') {
            try {
                const trainerResponse = await fetch(`${API_BASE_URL}/trainers/profile/me`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                    }
                });
                if (trainerResponse.ok) {
                    const trainerData = await trainerResponse.json();
                    if (trainerData.success && trainerData.data) {
                        const freshUser = { ...user, ...trainerData.data };
                        setUser(freshUser);
                        localStorage.setItem('user', JSON.stringify(freshUser));
                    }
                } else {
                    console.warn('Trainer session verification returned:', trainerResponse.status);
                }
            } catch (err) {
                console.warn('Trainer session verification failed:', err);
            }
            return; // Skip the user endpoint for trainers
        }

        // For non-trainers, use the user endpoint
        const userId = user.id || user._id;
        if (!userId) {
            console.warn("Session check skipped: No user ID found", user);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                let freshUser = data.user || data;

                // Preserve the token, update the user details
                const updatedUser = { ...freshUser, accessToken: localStorage.getItem('accessToken') };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser)); // Update storage with latest status
            } else if (response.status === 404) {
                console.warn("User not found in database. This may indicate stale session data.");
                // Don't clear session automatically - user may still be valid
            } else if (response.status === 401 || response.status === 403) {
                console.error("Session verification failed. Status:", response.status);
                // Session is invalid, but don't force logout here
            }
        } catch (err) {
            console.warn("Session verification check failed", err);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            const userData = data.user;

            if (userData.accountStatus === 'pending') {
                throw new Error('Your account is pending approval. Please contact the administrator.');
            }
            if (userData.accountStatus === 'rejected') {
                throw new Error('Your account has been rejected. Please contact support.');
            }

            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('accessToken', data.accessToken);

            const authChannel = new BroadcastChannel('auth_channel');
            authChannel.postMessage({ type: 'LOGIN' });
            authChannel.close();

            return userData;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    const signup = async (name, email, password) => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, password }),
                credentials: 'include'
            });

            const data = await response.json();

            if (!response.ok) {
                if (data.errors && Array.isArray(data.errors)) {
                    throw new Error(data.errors.map(e => e.msg).join(', '));
                }
                throw new Error(data.message || 'Signup failed');
            }

            const userData = data.user;
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('accessToken', data.accessToken);

            const authChannel = new BroadcastChannel('auth_channel');
            authChannel.postMessage({ type: 'LOGIN' });
            authChannel.close();

            return userData;
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await fetch(`${API_BASE_URL}/auth/logout`, {
                method: 'POST',
                credentials: 'include'
            });
        } catch (error) {
            console.error('Logout API failed:', error);
        } finally {
            setUser(null);
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');

            const authChannel = new BroadcastChannel('auth_channel');
            authChannel.postMessage({ type: 'LOGOUT' });
            authChannel.close();
        }
    };

    const setAuthUser = (userData) => {
        setUser(userData);
        if (userData) {
            localStorage.setItem('user', JSON.stringify(userData));
            if (userData.accessToken) {
                localStorage.setItem('accessToken', userData.accessToken);
            }
        } else {
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
        }
    };

    return (
        <AuthContext.Provider value={{ currentUser: user, login, signup, logout, loading, setAuthUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
