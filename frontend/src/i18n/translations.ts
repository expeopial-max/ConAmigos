const translations = {
    en: {
        // Settings
        settings: 'Settings',
        notifications: 'Notifications',
        calendarSync: 'Calendar Sync',
        enabled: 'Enabled',
        disabled: 'Disabled',
        language: 'Language',
        languageName: 'English',
        changePassword: 'Change Password',
        logOut: 'Log Out',
        ukrainian: 'Ukrainian',
        english: 'English',

        // Home
        home: 'Home',
        searchEvents: 'Search events...',
        myEvents: 'My Events',
        recommendations: 'Recommendations',
        noEventsYet: 'No events yet',
        createEvent: 'Create event',
        eventsPlanned: (n: number) => `Events planned: ${n}`,
        noEventsPlanned: 'No events planned',

        // Profile
        profile: 'Profile',
        subscriptionPlans: 'Subscription Plans',
        privacyPolicy: 'Privacy Policy',
        helpSupport: 'Help & Support',
        logOutConfirmTitle: 'Log Out',
        logOutConfirmMsg: 'Are you sure you want to log out?',
        no: 'No',
        yes: 'Yes',
        adminPanel: 'Admin Panel',

        // Create Event
        createEventTitle: 'Create Event',
        title: 'Title',
        date: 'Date',
        start: 'Start',
        end: 'End',
        description: 'Description',
        categories: 'Categories',
        maxParticipants: 'Max participants',
        age: 'Age',
        eventTitlePlaceholder: 'Event title',
        descriptionPlaceholder: 'Describe the event...',
        createEventBtn: 'Create event',
        noRestriction: 'No restriction',

        // Profile Edit
        name: 'Name',
        interests: 'Interests',
        city: 'City',
        cancel: 'Cancel',
        save: 'Save',
        saveChanges: 'Save Changes',
        profileUpdated: 'Profile updated',
        chooseInterests: 'Choose categories that interest you',

        // Days
        days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],

        // Categories
        categories_list: ['Hangout', 'Active Recreation', 'Concert', 'Nature', 'Party', 'Cultural Event'],

        // Auth
        logOutAlertTitle: 'Log Out',
        logOutAlertMsg: 'Are you sure you want to log out?',
    },
    uk: {
        // Settings
        settings: 'Налаштування',
        notifications: 'Сповіщення',
        calendarSync: 'Синхронізація',
        enabled: 'Увімкнено',
        disabled: 'Вимкнено',
        language: 'Мова',
        languageName: 'Українська',
        changePassword: 'Змінити пароль',
        logOut: 'Вийти',
        ukrainian: 'Українська',
        english: 'English',

        // Home
        home: 'Головна',
        searchEvents: 'Пошук подій...',
        myEvents: 'Мої заходи',
        recommendations: 'Рекомендації',
        noEventsYet: 'Заходів ще немає',
        createEvent: 'Створити захід',
        eventsPlanned: (n: number) => `Заходів заплановано: ${n}`,
        noEventsPlanned: 'Жодного заходу не заплановано',

        // Profile
        profile: 'Профіль',
        subscriptionPlans: 'Плани підписки',
        privacyPolicy: 'Політика конфіденційності',
        helpSupport: 'Допомога',
        logOutConfirmTitle: 'Вийти',
        logOutConfirmMsg: 'Ви впевнені, що хочете вийти?',
        no: 'Ні',
        yes: 'Так',
        adminPanel: 'Адмін панель',

        // Create Event
        createEventTitle: 'Створити захід',
        title: 'Назва',
        date: 'Дата',
        start: 'Початок',
        end: 'Кінець',
        description: 'Опис',
        categories: 'Категорії',
        maxParticipants: 'Макс. учасників',
        age: 'Вік',
        eventTitlePlaceholder: 'Назва події',
        descriptionPlaceholder: 'Опишіть захід...',
        createEventBtn: 'Створити захід',
        noRestriction: 'Без обмежень',

        // Profile Edit
        name: "Ім'я",
        interests: 'Інтереси',
        city: 'Місто',
        cancel: 'Скасувати',
        save: 'Зберегти',
        saveChanges: 'Зберегти зміни',
        profileUpdated: 'Профіль оновлено',
        chooseInterests: 'Оберіть категорії, які вас цікавлять',

        // Days
        days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'],

        // Categories
        categories_list: ['Посиденьки', 'Активний відпочинок', 'Концерт', 'На природі', 'Вечірка', 'Культурний відпочинок'],

        // Auth
        logOutAlertTitle: 'Вийти',
        logOutAlertMsg: 'Ви впевнені, що хочете вийти?',
    },
} as const;

export type Lang = 'en' | 'uk';
export type Translations = typeof translations.en;

export const t = (lang: Lang): Translations => translations[lang] ?? translations.en;

export default translations;
