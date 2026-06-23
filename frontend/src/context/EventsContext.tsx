import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { EventData, Participant } from '../components/EventCard';
import {
    apiGetMyEvents,
    apiGetEvents,
    apiJoinEvent,
    apiLeaveEvent,
    apiGetMe,
    getToken,
} from '../services/api';

interface EventsContextType {
    myEvents: EventData[];
    recommendedEvents: EventData[];
    currentUserId: string;
    loading: boolean;
    addMyEvent: (event: EventData) => void;
    updateMyEvent: (id: string, updates: Partial<EventData>) => void;
    deleteMyEvent: (id: string) => void;
    joinEvent: (eventId: string) => Promise<void>;
    leaveEvent: (eventId: string) => Promise<void>;
    refreshEvents: () => Promise<void>;
}

const EventsContext = createContext<EventsContextType>({
    myEvents: [],
    recommendedEvents: [],
    currentUserId: '',
    loading: false,
    addMyEvent: () => {},
    updateMyEvent: () => {},
    deleteMyEvent: () => {},
    joinEvent: async () => {},
    leaveEvent: async () => {},
    refreshEvents: async () => {},
});

const mapEvent = (e: any): EventData => ({
    id: e._id || e.id,
    title: e.title,
    date: e.startTime || '',
    dateStr: e.date
        ? new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : '',
    startTime: e.startTime || '',
    endTime: e.endTime || '',
    location: e.location?.address || e.location || '',
    image: e.coverImage || e.image || 'https://picsum.photos/id/452/800/600',
    price: '',
    category: e.category || '',
    attendees: e.participantsCount ?? (e.participants?.length || 0),
    ageRestriction: e.ageRestriction || 0,
    description: e.description || '',
    organizer: e.organizer,
    participants: e.participants || [],
    maxParticipants: e.maxParticipants || 10,
});

export const EventsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [myEvents, setMyEvents] = useState<EventData[]>([]);
    const [recommendedEvents, setRecommendedEvents] = useState<EventData[]>([]);
    const [currentUserId, setCurrentUserId] = useState('');
    const [loading, setLoading] = useState(false);

    const refreshEvents = useCallback(async () => {
        if (!getToken()) return;
        setLoading(true);
        try {
            const [meData, myData, allData] = await Promise.all([
                apiGetMe().catch(() => null),
                apiGetMyEvents().catch(() => []),
                apiGetEvents().catch(() => ({ events: [] })),
            ]);

            const userId = meData?._id || meData?.id || '';
            setCurrentUserId(userId);

            const mine: EventData[] = (Array.isArray(myData) ? myData : []).map(mapEvent);
            setMyEvents(mine);

            const allEvents: EventData[] = (allData?.events || []).map(mapEvent);
            const myIds = new Set(mine.map(e => e.id));
            setRecommendedEvents(allEvents.filter(e => !myIds.has(e.id)));
        } catch (_) {
        } finally {
            setLoading(false);
        }
    }, []);

    const addMyEvent = (event: EventData) => setMyEvents(prev => [event, ...prev]);

    const updateMyEvent = (id: string, updates: Partial<EventData>) =>
        setMyEvents(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));

    const deleteMyEvent = (id: string) => setMyEvents(prev => prev.filter(e => e.id !== id));

    const joinEvent = async (eventId: string) => {
        const updated = await apiJoinEvent(eventId);
        const mappedUpdated = mapEvent(updated);

        setRecommendedEvents(prev => prev.map(e => e.id === eventId ? mappedUpdated : e));

        const alreadyInMine = myEvents.some(e => e.id === eventId);
        if (!alreadyInMine) setMyEvents(prev => [...prev, mappedUpdated]);
    };

    const leaveEvent = async (eventId: string) => {
        await apiLeaveEvent(eventId);

        setMyEvents(prev => {
            const event = prev.find(e => e.id === eventId);
            if (!event) return prev;
            const organizerId = typeof event.organizer === 'object'
                ? (event.organizer as any)?._id
                : event.organizer;
            if (organizerId === currentUserId) return prev;
            return prev.filter(e => e.id !== eventId);
        });

        setRecommendedEvents(prev =>
            prev.map(e => {
                if (e.id !== eventId) return e;
                return {
                    ...e,
                    participants: (e.participants || []).filter((p: Participant) => p._id !== currentUserId),
                    attendees: Math.max(0, (e.attendees || 0) - 1),
                };
            })
        );
    };

    return (
        <EventsContext.Provider value={{
            myEvents,
            recommendedEvents,
            currentUserId,
            loading,
            addMyEvent,
            updateMyEvent,
            deleteMyEvent,
            joinEvent,
            leaveEvent,
            refreshEvents,
        }}>
            {children}
        </EventsContext.Provider>
    );
};

export const useEvents = () => useContext(EventsContext);
