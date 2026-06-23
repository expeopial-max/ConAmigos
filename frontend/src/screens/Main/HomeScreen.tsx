import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ScrollView,
    TouchableOpacity,
    StatusBar,
    Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useEvents } from '../../context/EventsContext';
import { useProfile } from '../../context/ProfileContext';
import { t, Lang } from '../../i18n/translations';
import EventCard from '../../components/EventCard';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const HomeScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
    const [search, setSearch] = useState('');
    const { myEvents, recommendedEvents, refreshEvents } = useEvents();
    const { profile } = useProfile();

    useFocusEffect(useCallback(() => { refreshEvents(); }, [refreshEvents]));
    const tr = t((profile.language as Lang) || 'en');

    const now = new Date();
    const locale = profile.language === 'uk' ? 'uk-UA' : 'en-US';
    const monthName = now.toLocaleString(locale, { month: 'long', year: 'numeric' });
    const monthTitle = monthName.charAt(0).toUpperCase() + monthName.slice(1);

    const today = now.getDay();
    const mondayOffset = today === 0 ? -6 : 1 - today;
    const weekDates = tr.days.map((_, i) => {
        const d = new Date(now);
        d.setDate(now.getDate() + mondayOffset + i);
        return d.getDate();
    });
    const activeDayIdx = today === 0 ? 6 : today - 1;

    return (
        <View style={styles.safe}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Orange top bar */}
            <View style={styles.orangeHeader}>
                <Text style={styles.headerTitle}>{tr.home}</Text>
            </View>

            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* White header area */}
                <View style={styles.header}>
                    {/* Calendar strip */}
                    <View style={styles.calendarRow}>
                        {tr.days.map((day, i) => {
                            const isActive = i === activeDayIdx;
                            return (
                                <View key={i} style={[styles.dayCell, isActive && styles.dayCellActive]}>
                                    <Text style={[styles.dayLabel, isActive && styles.dayLabelActive]}>{day}</Text>
                                    <Text style={[styles.dateLabel, isActive && styles.dateLabelActive]}>{weekDates[i]}</Text>
                                </View>
                            );
                        })}
                    </View>

                    {/* Search */}
                    <TouchableOpacity
                        style={styles.searchWrap}
                        activeOpacity={0.8}
                        onPress={() => navigation?.navigate('Search')}
                    >
                        <Ionicons name="search-outline" size={17} color={colors.mediumGray} style={{ marginRight: 8 }} />
                        <Text style={styles.searchPlaceholder}>{tr.searchEvents}</Text>
                    </TouchableOpacity>
                </View>

                {/* Month */}
                <View style={styles.monthBlock}>
                    <Text style={styles.monthTitle}>{monthTitle}</Text>
                    <Text style={styles.monthSub}>
                        {myEvents.length > 0
                            ? tr.eventsPlanned(myEvents.length)
                            : tr.noEventsPlanned}
                    </Text>
                </View>

                {/* Мої заходи */}
                <View style={styles.sectionWrap}>
                    <View style={styles.sectionRow}>
                        <Text style={styles.sectionTitle}>{tr.myEvents}</Text>
                    </View>

                    {myEvents.length === 0 ? (
                        <View style={styles.emptyWrap}>
                            <Ionicons name="calendar-outline" size={36} color={colors.lighterGray} />
                            <Text style={styles.emptyText}>{tr.noEventsYet}</Text>
                            <TouchableOpacity
                                style={styles.createBtn}
                                onPress={() => navigation?.navigate('CreateEvent')}
                            >
                                <Text style={styles.createBtnText}>{tr.createEvent}</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <FlatList
                            data={myEvents}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => (
                                <EventCard
                                    event={item}
                                    variant="horizontal"
                                    onPress={() => navigation?.navigate('EventDetail', { event: item })}
                                />
                            )}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={{ paddingLeft: 20, paddingRight: 20 }}
                        />
                    )}
                </View>

                {/* Рекомендації */}
                {recommendedEvents.length > 0 && (
                    <View style={styles.sectionWrap}>
                        <View style={styles.sectionRow}>
                            <Text style={styles.sectionTitle}>{tr.recommendations}</Text>
                        </View>
                        {recommendedEvents.map((event: any) => (
                            <EventCard
                                key={event.id}
                                event={event}
                                variant="vertical"
                                onPress={() => navigation?.navigate('EventJoin', { event })}
                            />
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#F8F7F5' },
    container: { flex: 1 },
    scrollContent: { paddingBottom: 90 },

    orangeHeader: {
        backgroundColor: colors.primary,
        paddingTop: STATUS_BAR_HEIGHT + 14,
        paddingBottom: 16,
        paddingHorizontal: 20,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.white,
        fontFamily: 'Montserrat_700Bold',
    },

    header: {
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 16,
    },

    calendarRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    dayCell: {
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 8,
        borderRadius: 14,
    },
    dayCellActive: { backgroundColor: colors.primary },
    dayLabel: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', marginBottom: 2 },
    dayLabelActive: { color: colors.white, fontWeight: '600' },
    dateLabel: { fontSize: 15, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold' },
    dateLabelActive: { color: colors.white },

    searchWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F4F2',
        borderRadius: 24,
        paddingHorizontal: 14,
        paddingVertical: 11,
    },
    searchPlaceholder: {
        fontSize: 14,
        color: colors.mediumGray,
        fontFamily: 'Roboto_400Regular',
    },

    monthBlock: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 6 },
    monthTitle: { fontSize: 24, fontWeight: '800', color: colors.text, fontFamily: 'Montserrat_700Bold', marginBottom: 2 },
    monthSub: { fontSize: 13, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },

    sectionWrap: { marginTop: 20 },
    sectionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 14,
    },
    sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold' },

    emptyWrap: {
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 20,
        gap: 10,
    },
    emptyText: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },
    createBtn: {
        backgroundColor: colors.primary,
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        marginTop: 4,
    },
    createBtnText: { color: '#fff', fontWeight: '600', fontSize: 14, fontFamily: 'Montserrat_600SemiBold' },
});

export default HomeScreen;
