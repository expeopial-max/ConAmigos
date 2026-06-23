import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    StatusBar,
    Platform,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useEvents } from '../../context/EventsContext';
import { EventData, Participant } from '../../components/EventCard';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;
const AVATAR_COLORS = ['#FFD54F', '#F48FB1', '#4DD0E1', '#CE93D8', '#A5D6A7', '#FFAB91'];

interface EventJoinScreenProps {
    navigation: any;
    route: any;
}

const EventJoinScreen: React.FC<EventJoinScreenProps> = ({ navigation, route }) => {
    const { event: routeEvent } = route.params as { event: EventData };
    const { joinEvent, leaveEvent, currentUserId, myEvents, recommendedEvents } = useEvents();
    const [actionLoading, setActionLoading] = useState(false);

    const liveEvent =
        myEvents.find(e => e.id === routeEvent.id) ||
        recommendedEvents.find(e => e.id === routeEvent.id) ||
        routeEvent;

    const organizerId = typeof liveEvent.organizer === 'object'
        ? (liveEvent.organizer as any)?._id
        : liveEvent.organizer;
    const isOrganizer = !!currentUserId && organizerId === currentUserId;
    const isParticipant = !isOrganizer && (liveEvent.participants || []).some(
        (p: Participant) => p._id === currentUserId
    );

    const participants: Participant[] = liveEvent.participants || [];
    const maxParticipants = liveEvent.maxParticipants || 10;
    const spotsLeft = Math.max(0, maxParticipants - participants.length);

    const handleJoin = async () => {
        setActionLoading(true);
        try {
            await joinEvent(liveEvent.id);
            navigation.navigate('JoinSuccess', { event: liveEvent });
        } catch (e: any) {
            Alert.alert('Error', e.message || 'Could not join the event');
        } finally {
            setActionLoading(false);
        }
    };

    const handleLeave = async () => {
        Alert.alert('Leave Event', 'Are you sure you want to leave this event?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Leave',
                style: 'destructive',
                onPress: async () => {
                    setActionLoading(true);
                    try {
                        await leaveEvent(liveEvent.id);
                        navigation.goBack();
                    } catch (e: any) {
                        Alert.alert('Error', e.message || 'Could not leave the event');
                    } finally {
                        setActionLoading(false);
                    }
                },
            },
        ]);
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {isOrganizer ? 'Your Event' : 'Join Event'}
                </Text>
                {isOrganizer ? (
                    <TouchableOpacity
                        style={styles.editHeaderBtn}
                        onPress={() => navigation.navigate('EventDetail', { event: liveEvent })}
                    >
                        <Ionicons name="create-outline" size={22} color="#fff" />
                    </TouchableOpacity>
                ) : (
                    <View style={{ width: 24 }} />
                )}
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                <View style={styles.coverWrap}>
                    <Image
                        source={{ uri: liveEvent.image || 'https://picsum.photos/id/305/800/400' }}
                        style={styles.coverImg}
                    />
                </View>

                <View style={styles.form}>
                    <View style={styles.fieldRow}>
                        <Text style={styles.fieldLabel}>Title</Text>
                        <View style={styles.categoryChip}>
                            <Text style={styles.categoryChipText}>{liveEvent.category}</Text>
                        </View>
                    </View>
                    <Text style={styles.titleText}>{liveEvent.title}</Text>
                    <View style={styles.divider} />

                    <Text style={styles.fieldLabel}>Date</Text>
                    <Text style={styles.valueText}>{liveEvent.dateStr || liveEvent.date || 'TBD'}</Text>
                    <View style={styles.divider} />

                    <View style={styles.timeRow}>
                        <View style={styles.timeCol}>
                            <Text style={styles.fieldLabel}>Start</Text>
                            <Text style={styles.valueText}>{liveEvent.startTime || '—'}</Text>
                        </View>
                        <View style={styles.timeCol}>
                            <Text style={styles.fieldLabel}>End</Text>
                            <Text style={styles.valueText}>{liveEvent.endTime || '—'}</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />

                    <Text style={styles.fieldLabel}>Description</Text>
                    <Text style={styles.descriptionText}>{liveEvent.description || 'No description.'}</Text>
                    <View style={styles.divider} />

                    <View style={styles.participantsHeader}>
                        <Text style={styles.fieldLabel}>Participants</Text>
                        <Text style={styles.spotsText}>
                            {participants.length}/{maxParticipants} • {spotsLeft} spot{spotsLeft !== 1 ? 's' : ''} left
                        </Text>
                    </View>

                    {participants.length === 0 ? (
                        <Text style={styles.noParticipantsText}>No participants yet. Be the first!</Text>
                    ) : (
                        <View style={styles.participantsList}>
                            {participants.map((p: Participant, i: number) => (
                                <View key={p._id || i} style={styles.participantRow}>
                                    {p.avatar ? (
                                        <Image source={{ uri: p.avatar }} style={styles.participantAvatar} />
                                    ) : (
                                        <View style={[styles.participantAvatar, { backgroundColor: AVATAR_COLORS[i % AVATAR_COLORS.length] }]}>
                                            <Text style={styles.participantInitial}>
                                                {(p.name || '?').charAt(0).toUpperCase()}
                                            </Text>
                                        </View>
                                    )}
                                    <Text style={styles.participantName}>{p.name || 'Participant'}</Text>
                                    {p._id === currentUserId && (
                                        <View style={styles.youBadge}>
                                            <Text style={styles.youBadgeText}>You</Text>
                                        </View>
                                    )}
                                </View>
                            ))}
                        </View>
                    )}
                    <View style={styles.divider} />

                    <View style={styles.ageRow}>
                        <Text style={styles.fieldLabel}>Age</Text>
                        <Text style={styles.ageValue}>
                            {liveEvent.ageRestriction && liveEvent.ageRestriction > 0
                                ? `+${liveEvent.ageRestriction}`
                                : 'No restriction'}
                        </Text>
                    </View>
                    <View style={styles.divider} />

                    <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
                        <Text style={styles.locationText}>{liveEvent.location || 'Location TBD'}</Text>
                    </View>
                </View>
            </ScrollView>

            {!isOrganizer && (
                <View style={styles.bottomWrap}>
                    {isParticipant ? (
                        <TouchableOpacity
                            style={[styles.joinBtn, styles.leaveBtn]}
                            onPress={handleLeave}
                            activeOpacity={0.85}
                            disabled={actionLoading}
                        >
                            {actionLoading
                                ? <ActivityIndicator color="#fff" />
                                : <Text style={styles.joinBtnText}>Leave Event</Text>
                            }
                        </TouchableOpacity>
                    ) : (
                        <TouchableOpacity
                            style={[styles.joinBtn, spotsLeft === 0 && styles.joinBtnDisabled]}
                            onPress={handleJoin}
                            activeOpacity={0.85}
                            disabled={actionLoading || spotsLeft === 0}
                        >
                            {actionLoading
                                ? <ActivityIndicator color="#fff" />
                                : <Text style={styles.joinBtnText}>{spotsLeft === 0 ? 'Event Full' : 'Join'}</Text>
                            }
                        </TouchableOpacity>
                    )}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F8F7F5' },
    orangeHeader: {
        backgroundColor: colors.primary,
        paddingTop: STATUS_BAR_H + 10,
        paddingBottom: 16,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backBtn: { padding: 4 },
    editHeaderBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', fontFamily: 'Montserrat_700Bold' },
    scroll: { flex: 1 },
    coverWrap: { height: 220 },
    coverImg: { width: '100%', height: '100%' },
    form: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        marginTop: -20,
        paddingTop: 24,
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    fieldRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    fieldLabel: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', marginBottom: 4 },
    titleText: { fontSize: 22, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold', marginBottom: 4 },
    divider: { height: 1, backgroundColor: '#EEEDED', marginVertical: 16 },
    valueText: { fontSize: 20, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold', marginTop: 2 },
    timeRow: { flexDirection: 'row', gap: 40 },
    timeCol: { flex: 1 },
    descriptionText: { fontSize: 15, color: colors.text, fontFamily: 'Roboto_400Regular', lineHeight: 24, marginTop: 4 },
    categoryChip: {
        backgroundColor: colors.text,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 6,
        alignSelf: 'flex-start',
    },
    categoryChipText: { color: '#fff', fontSize: 12, fontWeight: '600', fontFamily: 'Roboto_500Medium' },
    participantsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    spotsText: { fontSize: 12, color: colors.primary, fontFamily: 'Roboto_400Regular' },
    noParticipantsText: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', fontStyle: 'italic' },
    participantsList: { gap: 10 },
    participantRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    participantAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    participantInitial: { color: '#fff', fontWeight: '700', fontSize: 15, fontFamily: 'Montserrat_700Bold' },
    participantName: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', flex: 1 },
    youBadge: { backgroundColor: colors.primary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
    youBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700', fontFamily: 'Roboto_700Bold' },
    ageRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ageValue: { fontSize: 16, fontWeight: '600', color: colors.text, fontFamily: 'Montserrat_600SemiBold' },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
    locationText: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },
    bottomWrap: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 16,
        paddingTop: 10,
        backgroundColor: '#fff',
    },
    joinBtn: {
        backgroundColor: colors.text,
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
    },
    leaveBtn: { backgroundColor: '#E57373' },
    joinBtnDisabled: { backgroundColor: colors.mediumGray },
    joinBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

export default EventJoinScreen;
