import { createContext, useState, useContext, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('user');
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (e) {
            return null;
        }
    });
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));

    const _normalizeUser = (rawUser) => {
        if (!rawUser) return null;
        return {
            ...rawUser,
            // Normalize both 'name' and 'username' to always be present
            name: rawUser.name || rawUser.username || '',
            username: rawUser.username || rawUser.name || '',
            // Ensure id is consistent
            id: rawUser.id || rawUser._id,
            _id: rawUser._id || rawUser.id,
            role: rawUser.role || 'user',
        };
    };

    const fetchUser = async () => {
        try {
            const { data } = await api.get('/user/me');
            // Handle { success: true, user: {...} } or plain user object
            const rawUser = data.success ? data.user : data;
            const normalized = _normalizeUser(rawUser);
            setUser(normalized);
            localStorage.setItem('user', JSON.stringify(normalized));
        } catch (error) {
            // Only force logout on a definitive 401 (invalid/expired token)
            // NOT on network errors or 5xx so we don't kick the user out on server restarts
            if (error.response?.status === 401) {
                console.warn('Token invalid/expired — logging out.');
                logout();
            } else {
                console.warn('fetchUser failed (non-auth error):', error.message);
                // Keep user from localStorage so the session survives temporary outages
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            api.defaults.headers.Authorization = `Bearer ${token}`;
            fetchUser();
        } else {
            setLoading(false);
        }
    }, [token]);

    const _saveSession = (data) => {
        const rawUser = data.user || {
            _id: data._id,
            id: data.id || data._id,
            username: data.username,
            name: data.name || data.username,
            email: data.email,
            role: data.role,
        };
        const normalized = _normalizeUser(rawUser);
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(normalized));
        api.defaults.headers.Authorization = `Bearer ${data.token}`;
        setToken(data.token);
        setUser(normalized);
        setLoading(false);
    };

    const register = async (username, email, password, role = 'user', otp = '') => {
        try {
            const { data } = await api.post('/auth/register', { username, email, password, role, otp });
            if (data.token) _saveSession(data);
            return data;
        } catch (error) {
            // Bubble up a clean error message for the UI
            const msg = error.response?.data?.message || 'Registration failed. Please try again.';
            throw new Error(msg);
        }
    };

    const login = async (identifier, password) => {
        try {
            const { data } = await api.post('/auth/login', { identifier, password });
            if (data.token) _saveSession(data);
            return data;
        } catch (error) {
            // Bubble up a clean error message for the UI
            const msg = error.response?.data?.message || 'Login failed. Please try again.';
            throw new Error(msg);
        }
    };

    const loginAsUser = async (targetUserId) => {
        try {
            const { data } = await api.post(`/admin/users/${targetUserId}/impersonate`);
            if (data.token) _saveSession(data);
            return data;
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        api.defaults.headers.Authorization = null;
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, register, login, loginAsUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
};