"use client";

import {
    createContext,
    useState,
    useEffect,
    useContext,
    useCallback,
    useMemo,
    useRef,
} from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL, clearApiCache } from '@/services/api';
import { normalizeAuthUser, isTrainerRole } from '@/utils/authRoles';
import { resetPortalDataStore } from '@/stores/usePortalDataStore';
import { clearPortalDataBundle } from '@/utils/portalDataPrefetch';

const AuthContext = createContext(null);
const PORTAL_SESSION_COOKIE = 'portal_session';
const PORTAL_ROLE_COOKIE = 'portal_role';
const COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

const buildCookieOptions = () => {
    const options = [`Path=/`, `Max-Age=${COOKIE_MAX_AGE}`, `SameSite=Lax`];
    if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
        options.push('Secure');
    }
    return options.join('; ');
};

const persistPortalSessionCookies = (userData) => {
    if (typeof document === 'undefined' || !userData) return;

    const normalizedUser = normalizeAuthUser(userData);
    const cookieOptions = buildCookieOptions();
    document.cookie = `${PORTAL_SESSION_COOKIE}=1; ${cookieOptions}`;
    document.cookie = `${PORTAL_ROLE_COOKIE}=${encodeURIComponent(normalizedUser?.role || '')}; ${cookieOptions}`;
};

const clearPortalSessionCookies = () => {
    if (typeof document === 'undefined') return;

    const cookieOptions = 'Path=/; Max-Age=0; SameSite=Lax';
    document.cookie = `${PORTAL_SESSION_COOKIE}=; ${cookieOptions}`;
    document.cookie = `${PORTAL_ROLE_COOKIE}=; ${cookieOptions}`;
};

export const AuthProvider = ({ children }) => {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const authChannelRef = useRef(null);

    const broadcastAuthEvent = useCallback((type) => {
        if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
            return;
        }

        try {
            if (!authChannelRef.current) {
                authChannelRef.current = new BroadcastChannel('auth_channel');
            }
            authChannelRef.current.postMessage({ type });
        } catch (error) {
            console.warn('Unable to broadcast auth event:', error);
        }
    }, []);

    const primeChatBootstrap = useCallback(async (accessToken) => {
        if (!accessToken || typeof window === 'undefined') return;

        try {
            const response = await fetch(`${API_BASE_URL}/chat/quick-bootstrap`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                credentials: 'include',
            });

            if (!response.ok) return;

            const data = await response.json();
            const cached = JSON.parse(localStorage.getItem('mbk_chat_bootstrap') || '{}');
            localStorage.setItem('mbk_chat_bootstrap', JSON.stringify({ ...cached, ...data }));
            window.dispatchEvent(new CustomEvent('mbk:chat-bootstrap-ready', { detail: data }));
        } catch (err) {
            console.warn('Chat bootstrap prefetch failed:', err);
        }
    }, []);

    useEffect(() => {
        // BroadcastChannel for tab synchronization
        if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined' && !authChannelRef.current) {
            authChannelRef.current = new BroadcastChannel('auth_channel');
        }
        const authChannel = authChannelRef.current;

        if (authChannel) {
            authChannel.onmessage = (event) => {
                if (event.data.type === 'LOGOUT') {
                    setUser(null);
                    localStorage.removeItem('user');
                    localStorage.removeItem('accessToken');
                    clearApiCache();
                    clearPortalDataBundle();
                    resetPortalDataStore();
                    clearPortalSessionCookies();
                    if (window.location.pathname !== '/') {
                        router.replace('/');
                    }
                } else if (event.data.type === 'LOGIN') {
                    const storedUser = localStorage.getItem('user');
                    if (storedUser) {
                        const normalizedUser = normalizeAuthUser(JSON.parse(storedUser));
                        if (localStorage.getItem('accessToken')) {
                            setUser(normalizedUser);
                            persistPortalSessionCookies(normalizedUser);
                        } else {
                            setUser(null);
                            localStorage.removeItem('user');
                            clearPortalSessionCookies();
                        }
                    }
                }
            };
        }

        // Check for stored session
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                const normalizedUser = normalizeAuthUser(parsedUser);
                if (localStorage.getItem('accessToken')) {
                    setUser(normalizedUser);
                    persistPortalSessionCookies(normalizedUser);
                    verifyBackendSession(normalizedUser);
                } else {
                    setUser(null);
                    localStorage.removeItem('user');
                    clearPortalSessionCookies();
                }
            } catch (error) {
                console.error('Failed to parse stored user:', error);
                localStorage.removeItem('user');
                localStorage.removeItem('accessToken');
                clearPortalSessionCookies();
            }
        } else {
            clearPortalSessionCookies();
        }

        setLoading(false);

        return () => {
            if (authChannelRef.current) {
                authChannelRef.current.onmessage = null;
                authChannelRef.current.close();
                authChannelRef.current = null;
            }
        };
    }, [router]);

    const verifyBackendSession = async (user) => {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) {
            // Stale local user entry without token; normalize quietly.
            setUser(null);
            localStorage.removeItem('user');
            clearPortalSessionCookies();
            return;
        }

        // For trainers, use the trainer profile endpoint which is more reliable
        if (isTrainerRole(user?.role, user?.email)) {
            try {
                const trainerResponse = await fetch(`${API_BASE_URL}/trainers/profile/me`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${accessToken}`
                    }
                });
                if (trainerResponse.ok) {
                    const trainerData = await trainerResponse.json();
                    if (trainerData.success && trainerData.data) {
                        const freshUser = normalizeAuthUser({ ...user, ...trainerData.data, trainerProfileId: trainerData.data?.id });
                        
                        // 🚀 OPTIMIZATION: Only update state if data actually changed
                        const currentStr = JSON.stringify({ ...user, accessToken: null });
                        const freshStr = JSON.stringify({ ...freshUser, accessToken: null });
                        
                        if (currentStr !== freshStr) {
                            setUser(freshUser);
                            localStorage.setItem('user', JSON.stringify(freshUser));
                        }
                    }
                } else if (trainerResponse.status === 401 || trainerResponse.status === 403) {
                    console.warn('Trainer session invalid (401/403). Clearing stale data.');
                    setUser(null);
                    localStorage.removeItem('user');
                    localStorage.removeItem('accessToken');
                    clearApiCache();
                    clearPortalDataBundle();
                    resetPortalDataStore();
                    clearPortalSessionCookies();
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
                    'Authorization': `Bearer ${accessToken}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                let freshUser = normalizeAuthUser(data.user || data);

                // Preserve the token, update the user details
                const updatedUser = { ...freshUser, accessToken: localStorage.getItem('accessToken') };
                setUser(updatedUser);
                localStorage.setItem('user', JSON.stringify(updatedUser)); // Update storage with latest status
            } else if (response.status === 404) {
                console.warn("User not found in database. This may indicate stale session data.");
                // Don't clear session automatically - user may still be valid
            } else if (response.status === 401 || response.status === 403) {
                console.warn("Session verification rejected. Status:", response.status);
                // Session is invalid, clear stale data
                setUser(null);
                localStorage.removeItem('user');
                localStorage.removeItem('accessToken');
                clearApiCache();
                clearPortalDataBundle();
                resetPortalDataStore();
                clearPortalSessionCookies();
            }
        } catch (err) {
            console.warn("Session verification check failed", err);
        }
    };

    const login = useCallback(async (email, password, captcha, captchaToken) => {
        try {
            const normalizedCaptcha =
                typeof captcha === 'string'
                    ? captcha
                    : typeof captcha?.value === 'string'
                        ? captcha.value
                        : '';
            const normalizedCaptchaToken =
                typeof captchaToken === 'string' && captchaToken
                    ? captchaToken
                    : typeof captcha?.token === 'string'
                        ? captcha.token
                        : '';

            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                    captcha: normalizedCaptcha,
                    captchaToken: normalizedCaptchaToken,
                }),
                credentials: 'include'
            });

            let data;
            const contentType = response.headers.get("content-type");
            
            if (contentType && contentType.indexOf("application/json") !== -1) {
                data = await response.json();
            } else {
                const text = await response.text();
                throw new Error(text || `Server error: ${response.status}`);
            }

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            const userData = normalizeAuthUser(data.user);

            // Removed accountStatus pending/rejected checks to streamline onboarding
            // and rely on the Dashboard Lock instead.

            setUser(userData);
            clearApiCache();
            clearPortalDataBundle();
            resetPortalDataStore();
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('accessToken', data.accessToken);
            persistPortalSessionCookies(userData);
            void primeChatBootstrap(data.accessToken);

            broadcastAuthEvent('LOGIN');

            return userData;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }, [broadcastAuthEvent, primeChatBootstrap]);

    const signup = useCallback(async (name, email, password) => {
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

            const userData = normalizeAuthUser(data.user);
            setUser(userData);
            clearApiCache();
            clearPortalDataBundle();
            resetPortalDataStore();
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('accessToken', data.accessToken);
            persistPortalSessionCookies(userData);
            void primeChatBootstrap(data.accessToken);

            broadcastAuthEvent('LOGIN');

            return userData;
        } catch (error) {
            console.error('Signup error:', error);
            throw error;
        }
    }, [broadcastAuthEvent, primeChatBootstrap]);

    const logout = useCallback(async () => {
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
            clearApiCache();
            clearPortalDataBundle();
            resetPortalDataStore();
            clearPortalSessionCookies();

            broadcastAuthEvent('LOGOUT');
        }
    }, [broadcastAuthEvent]);

    const setAuthUser = useCallback((userData) => {
        const normalizedUser = normalizeAuthUser(userData);
        setUser(normalizedUser);
        clearApiCache();
        clearPortalDataBundle();
        resetPortalDataStore();
        if (normalizedUser) {
            localStorage.setItem('user', JSON.stringify(normalizedUser));
            const tokenFromUser = normalizedUser.accessToken;
            const tokenFromStorage = localStorage.getItem('accessToken');
            const effectiveToken = tokenFromUser || tokenFromStorage;

            if (tokenFromUser) {
                localStorage.setItem('accessToken', tokenFromUser);
            }

            if (effectiveToken) {
                persistPortalSessionCookies(normalizedUser);
                if (tokenFromUser) {
                    void primeChatBootstrap(tokenFromUser);
                }
            } else {
                // Never keep "logged-in" route cookie without an auth token.
                clearPortalSessionCookies();
            }
        } else {
            localStorage.removeItem('user');
            localStorage.removeItem('accessToken');
            clearPortalSessionCookies();
        }
    }, [primeChatBootstrap]);

    const authContextValue = useMemo(() => ({
        currentUser: user,
        login,
        signup,
        logout,
        loading,
        setAuthUser,
    }), [loading, login, logout, setAuthUser, signup, user]);

    return (
        <AuthContext.Provider value={authContextValue}>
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
