import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiGetMe, apiUpdateProfile } from '../services/api';

export interface ProfileData {
    name: string;
    email: string;
    phone: string;
    age: string;
    city: string;
    bio: string;
    interests: string[];
    avatar: string;
    language: string;
    notificationsEnabled: boolean;
    isAdmin: boolean;
}

interface ProfileContextType {
    profile: ProfileData;
    loading: boolean;
    updateProfile: (updates: Partial<ProfileData>) => Promise<void>;
    refreshProfile: () => Promise<void>;
}

const defaultProfile: ProfileData = {
    name: '',
    email: '',
    phone: '',
    age: '',
    city: 'Dnipro',
    bio: '',
    interests: [],
    avatar: '',
    language: 'en',
    notificationsEnabled: true,
    isAdmin: false,
};

const ProfileContext = createContext<ProfileContextType>({
    profile: defaultProfile,
    loading: false,
    updateProfile: async () => {},
    refreshProfile: async () => {},
});

export const useProfile = () => useContext(ProfileContext);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [profile, setProfile] = useState<ProfileData>(defaultProfile);
    const [loading, setLoading] = useState(false);

    const refreshProfile = useCallback(async () => {
        try {
            const data = await apiGetMe();
            setProfile({
                name: data.name || '',
                email: data.email || '',
                phone: data.phone || '',
                age: data.age ? String(data.age) : '',
                city: data.city || 'Dnipro',
                bio: data.bio || '',
                interests: data.interests || [],
                avatar: data.avatar || '',
                language: data.language || 'en',
                notificationsEnabled: data.notificationsEnabled ?? true,
                isAdmin: data.isAdmin ?? false,
            });
        } catch (err) {
            // Backend offline — keep current local state
        }
    }, []);

    // Load profile on mount
    useEffect(() => {
        refreshProfile();
    }, []);

    const updateProfile = async (updates: Partial<ProfileData>) => {
        // Optimistic update
        const merged = { ...profile, ...updates };
        setProfile(merged);

        setLoading(true);
        try {
            const payload: Record<string, any> = { ...updates };
            if (updates.age !== undefined) payload.age = parseInt(updates.age as string, 10) || 0;
            const data = await apiUpdateProfile(payload);
            // Sync with server response
            setProfile(prev => ({
                ...prev,
                name: data.name || prev.name,
                email: data.email || prev.email,
                phone: data.phone || prev.phone,
                age: data.age ? String(data.age) : prev.age,
                city: data.city || prev.city,
                bio: data.bio || prev.bio,
                interests: data.interests || prev.interests,
                avatar: data.avatar || prev.avatar,
                language: data.language || prev.language,
                notificationsEnabled: data.notificationsEnabled ?? prev.notificationsEnabled,
            }));
        } catch (err) {
            // If backend unavailable, local state is already updated (optimistic)
        } finally {
            setLoading(false);
        }
    };

    return (
        <ProfileContext.Provider value={{ profile, loading, updateProfile, refreshProfile }}>
            {children}
        </ProfileContext.Provider>
    );
};
