import React, { createContext, useContext, useState } from 'react';

interface ProfileData {
    name: string;
    email: string;
    phone: string;
    age: string;
    city: string;
    interests: string[];
    avatar: string;
}

interface ProfileContextType {
    profile: ProfileData;
    updateProfile: (updates: Partial<ProfileData>) => void;
}

const defaultProfile: ProfileData = {
    name: 'Марк',
    email: 'mark24prysyazhnyy@gmail.com',
    phone: '+380 (66) 206 66 00',
    age: '21',
    city: 'Дніпро',
    interests: ['Активний відпочинок', 'На природі'],
    avatar: 'https://picsum.photos/id/64/200/200',
};

const ProfileContext = createContext<ProfileContextType>({
    profile: defaultProfile,
    updateProfile: () => { },
});

export const useProfile = () => useContext(ProfileContext);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [profile, setProfile] = useState<ProfileData>(defaultProfile);

    const updateProfile = (updates: Partial<ProfileData>) => {
        setProfile(prev => ({ ...prev, ...updates }));
    };

    return (
        <ProfileContext.Provider value={{ profile, updateProfile }}>
            {children}
        </ProfileContext.Provider>
    );
};
