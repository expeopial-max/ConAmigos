import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

let API_HOST = '192.168.0.104';
if (__DEV__) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
        API_HOST = hostUri.split(':')[0];
    }
}
const BASE_URL = `http://${API_HOST}:5000/api`;

let _token: string | null = null;

export const getToken = (): string | null => _token;

export const initAuth = async (): Promise<void> => {
    try {
        const storedToken = await AsyncStorage.getItem('auth_token');
        if (storedToken) _token = storedToken;
    } catch (_) {}
};

export const saveToken = async (token: string): Promise<void> => {
    _token = token;
    try {
        await AsyncStorage.setItem('auth_token', token);
    } catch (_) {}
};

export const removeToken = async (): Promise<void> => {
    _token = null;
    try {
        await AsyncStorage.removeItem('auth_token');
    } catch (_) {}
};

const request = async (method: string, path: string, body?: object, requireAuth = false) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (requireAuth && _token) headers['x-auth-token'] = _token;
    const res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || 'Request error');
    return data;
};

export const apiRegister = (name: string, email: string, password: string, age: number) =>
    request('POST', '/auth/register', { name, email, password, age });

export const apiLogin = (email: string, password: string) =>
    request('POST', '/auth/login', { email, password });

export const apiGoogleAuth = (idToken: string) =>
    request('POST', '/auth/google', { idToken });

export const apiGetEvents = (params?: { category?: string; sort?: string; city?: string; q?: string }) => {
    const query = params
        ? '?' + Object.entries(params).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&')
        : '';
    return request('GET', `/events${query}`);
};

export const apiGetMyEvents = () => request('GET', '/events/my', undefined, true);

export const apiGetEvent = (id: string) => request('GET', `/events/${id}`);

export const apiCreateEvent = (data: {
    title: string;
    description?: string;
    date: string;
    startTime?: string;
    endTime?: string;
    location: { address: string; lat?: number; lng?: number };
    category: string;
    coverImage?: string;
    maxParticipants?: number;
    ageRestriction?: number;
}) => request('POST', '/events', data, true);

export const apiUpdateEvent = (id: string, data: object) => request('PUT', `/events/${id}`, data, true);

export const apiDeleteEvent = (id: string) => request('DELETE', `/events/${id}`, undefined, true);

export const apiJoinEvent = (id: string) => request('PUT', `/events/${id}/join`, undefined, true);

export const apiLeaveEvent = (id: string) => request('PUT', `/events/${id}/leave`, undefined, true);

export const apiAddReview = (id: string, rating: number, comment?: string) =>
    request('POST', `/events/${id}/review`, { rating, comment }, true);

export const apiGetMe = () => request('GET', '/users/me', undefined, true);

export const apiUpdateProfile = (data: {
    name?: string;
    city?: string;
    bio?: string;
    phone?: string;
    language?: string;
    interests?: string[];
    avatar?: string;
    notificationsEnabled?: boolean;
    age?: number;
}) => request('PUT', '/users/me', data, true);

export const apiGetPlans = () => request('GET', '/plans');

export const apiGetPlan = (planId: string) => request('GET', `/plans/${planId}`);

export const apiGetMySubscription = () => request('GET', '/subscriptions/my', undefined, true);

export const apiGetSubscriptionHistory = () => request('GET', '/subscriptions/history', undefined, true);

export const apiCreateSubscription = (planId: string) =>
    request('POST', '/subscriptions/create', { planId }, true);

export const apiMockActivateSubscription = (planId: string) =>
    request('POST', '/subscriptions/mock-activate', { planId }, true);

export const apiCancelSubscription = () => request('DELETE', '/subscriptions/cancel', undefined, true);
