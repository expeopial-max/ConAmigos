import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    StatusBar,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

interface EventJoinScreenProps {
    navigation: any;
    route: any;
}

const EventJoinScreen: React.FC<EventJoinScreenProps> = ({ navigation, route }) => {
    const { event } = route.params;

    const maxParticipants = (event.attendees || 4) + 2;
    const spotsLeft = maxParticipants - (event.attendees || 0);

    const handleJoin = () => {
        navigation.navigate('JoinSuccess', { event });
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Orange Header */}
            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Долучитись до події</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Cover Image */}
                <View style={styles.coverWrap}>
                    <Image
                        source={{ uri: event.image || 'https://picsum.photos/id/305/800/400' }}
                        style={styles.coverImg}
                    />
                </View>

                <View style={styles.form}>
                    {/* Title + VIP */}
                    <View style={styles.fieldRow}>
                        <Text style={styles.fieldLabel}>Назва</Text>
                        <View style={styles.vipBadge}>
                            <Text style={styles.vipText}>VIP</Text>
                        </View>
                    </View>
                    <Text style={styles.titleText}>{event.title}</Text>
                    <View style={styles.divider} />

                    {/* Date */}
                    <Text style={styles.fieldLabel}>Дата</Text>
                    <Text style={styles.valueText}>{event.dateStr || 'Чер 20, 2026'}</Text>
                    <View style={styles.divider} />

                    {/* Time */}
                    <View style={styles.timeRow}>
                        <View style={styles.timeCol}>
                            <Text style={styles.fieldLabel}>Початок</Text>
                            <Text style={styles.valueText}>{event.startTime || event.date || '17:00'}</Text>
                        </View>
                        <View style={styles.timeCol}>
                            <Text style={styles.fieldLabel}>Кінець</Text>
                            <Text style={styles.valueText}>{event.endTime || '19:00'}</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />

                    {/* Description */}
                    <Text style={styles.fieldLabel}>Опис</Text>
                    <Text style={styles.descriptionText}>
                        {event.description || 'Опис відсутній.'}
                    </Text>
                    <View style={styles.divider} />

                    {/* Category */}
                    <Text style={styles.fieldLabel}>Категорії</Text>
                    <View style={styles.categoryChip}>
                        <Text style={styles.categoryChipText}>{event.category}</Text>
                    </View>
                    <View style={styles.divider} />

                    {/* Participants */}
                    <View style={styles.participantsRow}>
                        <Text style={styles.fieldLabel}>Учасники</Text>
                        <View style={styles.participantsRight}>
                            <View style={styles.avatarsRow}>
                                {['#FFD54F', '#F48FB1', '#4DD0E1', '#CE93D8'].slice(0, event.attendees || 4).map((c, i) => (
                                    <View key={i} style={[styles.miniAvatar, { backgroundColor: c, marginLeft: i > 0 ? -6 : 0 }]} />
                                ))}
                            </View>
                            <Text style={styles.spotsText}>Залишилось місць: {spotsLeft}</Text>
                        </View>
                    </View>
                    <View style={styles.divider} />

                    {/* Age */}
                    <View style={styles.ageRow}>
                        <Text style={styles.fieldLabel}>Вік</Text>
                        <Text style={styles.ageValue}>
                            {event.ageRestriction && event.ageRestriction > 0 ? `+${event.ageRestriction}` : 'Без обмежень'}
                        </Text>
                    </View>
                    <View style={styles.divider} />

                    {/* Location */}
                    <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
                        <Text style={styles.locationText}>{event.location}</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Join Button */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity style={styles.joinBtn} onPress={handleJoin} activeOpacity={0.85}>
                    <Text style={styles.joinBtnText}>Долучитись</Text>
                </TouchableOpacity>
            </View>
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
    fieldRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    fieldLabel: {
        fontSize: 12,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
        marginBottom: 4,
    },
    vipBadge: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 3,
    },
    vipText: { color: '#fff', fontSize: 10, fontWeight: '700', fontFamily: 'Roboto_700Bold' },
    titleText: {
        fontSize: 22,
        fontWeight: '700',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
        marginBottom: 4,
    },
    divider: { height: 1, backgroundColor: '#EEEDED', marginVertical: 16 },
    valueText: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
        marginTop: 2,
    },
    timeRow: { flexDirection: 'row', gap: 40 },
    timeCol: { flex: 1 },
    descriptionText: {
        fontSize: 15,
        color: colors.text,
        fontFamily: 'Roboto_400Regular',
        lineHeight: 24,
        marginTop: 4,
    },
    categoryChip: {
        backgroundColor: colors.text,
        borderRadius: 20,
        paddingHorizontal: 18,
        paddingVertical: 8,
        alignSelf: 'flex-start',
        marginTop: 6,
    },
    categoryChipText: { color: '#fff', fontSize: 13, fontWeight: '600', fontFamily: 'Roboto_500Medium' },
    participantsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    participantsRight: { alignItems: 'flex-end' },
    avatarsRow: { flexDirection: 'row', marginBottom: 4 },
    miniAvatar: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 2,
        borderColor: '#fff',
    },
    spotsText: {
        fontSize: 12,
        color: colors.primary,
        fontFamily: 'Roboto_400Regular',
    },
    ageRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    ageValue: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        fontFamily: 'Montserrat_600SemiBold',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    locationText: {
        fontSize: 14,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
    },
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
    joinBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default EventJoinScreen;
