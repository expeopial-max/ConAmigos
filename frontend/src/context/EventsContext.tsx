import React, { createContext, useContext, useState, ReactNode } from 'react';
import { EventData } from '../components/EventCard';
import { MOCK_MY_EVENTS as INITIAL_MY_EVENTS, MOCK_RECOMMENDED_EVENTS } from '../data/mockEvents';

interface EventsContextType {
    myEvents: EventData[];
    recommendedEvents: EventData[];
    addMyEvent: (event: EventData) => void;
    updateMyEvent: (id: string, updates: Partial<EventData>) => void;
    deleteMyEvent: (id: string) => void;
}

const EventsContext = createContext<EventsContextType>({
    myEvents: INITIAL_MY_EVENTS,
    recommendedEvents: MOCK_RECOMMENDED_EVENTS,
    addMyEvent: () => { },
    updateMyEvent: () => { },
    deleteMyEvent: () => { },
});

export const EventsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [myEvents, setMyEvents] = useState<EventData[]>(INITIAL_MY_EVENTS);
    const recommendedEvents = MOCK_RECOMMENDED_EVENTS;

    const addMyEvent = (event: EventData) => {
        setMyEvents((prev) => [event, ...prev]);
    };

    const updateMyEvent = (id: string, updates: Partial<EventData>) => {
        setMyEvents((prev) =>
            prev.map((e) => (e.id === id ? { ...e, ...updates } : e))
        );
    };

    const deleteMyEvent = (id: string) => {
        setMyEvents((prev) => prev.filter((e) => e.id !== id));
    };

    return (
        <EventsContext.Provider value={{ myEvents, recommendedEvents, addMyEvent, updateMyEvent, deleteMyEvent }}>
            {children}
        </EventsContext.Provider>
    );
};

export const useEvents = () => useContext(EventsContext);
