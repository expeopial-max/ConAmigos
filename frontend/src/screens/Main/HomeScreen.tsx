import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ScrollView,
    TouchableOpacity,
    Image,
    TextInput,
    Dimensions,
    StatusBar,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useEvents } from '../../context/EventsContext';
import EventCard from '../../components/EventCard';

const STATUS_BAR_HEIGHT = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const { width } = Dimensions.get('window');
const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
const DATES = [3, 4, 5, 6, 7, 8, 9];
const ACTIVE_DAY = 4; // Пт — Friday

const HomeScreen: React.FC<{ navigation?: any }> = ({ navigation }) => {
    const [search, setSearch] = useState('');
    const { myEvents, recommendedEvents } = useEvents();

    return (
        <View style={styles.safe}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* ─── Orange top bar ─── */}
            <View style={styles.orangeHeader}>
                <View style={styles.topRow}>
                    <TouchableOpacity style={styles.avatarBtn}>
                        <View style={styles.avatarCircle}>
                            <Ionicons name="person" size={18} color={colors.primary} />
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Головна</Text>
                    <View style={{ width: 36 }} />
                </View>
            </View>

            <ScrollView
                style={styles.container}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* ─── White header area ─── */}
                <View style={styles.header}>

                    {/* ─── Calendar strip ─── */}
                    <View style={styles.calendarRow}>
                        {DAYS.map((day, i) => {
                            const isActive = i === ACTIVE_DAY;
                            return (
                                <TouchableOpacity key={i} style={[styles.dayCell, isActive && styles.dayCellActive]}>
                                    <Text style={[styles.dayLabel, isActive && styles.dayLabelActive]}>{day}</Text>
                                    <Text style={[styles.dateLabel, isActive && styles.dateLabelActive]}>{DATES[i]}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>

                    {/* ─── Search ─── */}
                    <View style={styles.searchWrap}>
                        <Ionicons name="search-outline" size={17} color={colors.mediumGray} style={{ marginRight: 8 }} />
                        <TextInput
                            placeholder="Пошук..."
                            placeholderTextColor={colors.mediumGray}
                            style={styles.searchInput}
                            value={search}
                            onChangeText={setSearch}
                        />
                    </View>
                </View>

                {/* ─── Month ─── */}
                <View style={styles.monthBlock}>
                    <Text style={styles.monthTitle}>Червень, 2026</Text>
                    <Text style={styles.monthSub}>Заплановано заходів: 1</Text>
                </View>

                {/* ─── Мої заходи ─── */}
                <View style={styles.sectionWrap}>
                    <View style={styles.sectionRow}>
                        <Text style={styles.sectionTitle}>Мої заходи</Text>
                        <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Ionicons name="arrow-forward" size={22} color={colors.text} />
                        </TouchableOpacity>
                    </View>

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
                </View>

                {/* ─── Рекомендації ─── */}
                <View style={styles.sectionWrap}>
                    <View style={styles.sectionRow}>
                        <Text style={styles.sectionTitle}>Рекомендації</Text>
                        <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Ionicons name="filter-outline" size={20} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Ad Banner */}
                    <View style={styles.adCard}>
                        <View style={styles.adLeft}>
                            <View style={styles.adLogo}>
                                <Text style={styles.adLogoM}>M</Text>
                            </View>
                        </View>
                        <Image
                            source={{
                                uri: 'https://picsum.photos/id/488/600/300',
                            }}
                            style={styles.adImage}
                        />
                    </View>
                    <Text style={styles.adCaption}>
                        Скинь прошивок рекламу, разом о <Text style={{ color: colors.primary, fontWeight: '600' }}>ConAmigos Pro</Text>
                    </Text>

                    {/* Event Cards */}
                    {recommendedEvents.map((event: any) => (
                        <EventCard
                            key={event.id}
                            event={event}
                            variant="vertical"
                            onPress={() => navigation?.navigate('EventJoin', { event })}
                        />
                    ))}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#F8F7F5' },
    container: { flex: 1 },
    scrollContent: { paddingBottom: 90 },

    /* ── Orange Header ── */
    orangeHeader: {
        backgroundColor: colors.primary,
        paddingTop: STATUS_BAR_HEIGHT + 10,
        paddingBottom: 16,
        paddingHorizontal: 20,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    avatarBtn: {},
    avatarCircle: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#FFFFFF',
        borderWidth: 2,
        borderColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.white,
        fontFamily: 'Montserrat_700Bold',
    },

    /* ── White Header Content ── */
    header: {
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 16,
    },

    /* ── Calendar ── */
    calendarRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    dayCell: {
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 14,
    },
    dayCellActive: {
        backgroundColor: colors.primary,
    },
    dayLabel: {
        fontSize: 12,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
        marginBottom: 2,
    },
    dayLabelActive: { color: colors.white, fontWeight: '600' },
    dateLabel: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
    },
    dateLabelActive: { color: colors.white },

    /* ── Search ── */
    searchWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F4F2',
        borderRadius: 24,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: colors.text,
        fontFamily: 'Roboto_400Regular',
        padding: 0,
    },

    /* ── Month ── */
    monthBlock: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 6,
    },
    monthTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
        marginBottom: 2,
    },
    monthSub: {
        fontSize: 13,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
    },

    /* ── Sections ── */
    sectionWrap: { marginTop: 20 },
    sectionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 14,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
    },

    /* ── Ad ── */
    adCard: {
        marginHorizontal: 20,
        borderRadius: 16,
        overflow: 'hidden',
        flexDirection: 'row',
        height: 90,
        backgroundColor: colors.white,
        marginBottom: 6,
    },
    adLeft: {
        width: 56,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.white,
    },
    adLogo: {
        width: 34,
        height: 34,
        borderRadius: 8,
        backgroundColor: '#DA291C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    adLogoM: {
        color: '#FFD700',
        fontWeight: '900',
        fontSize: 18,
    },
    adImage: {
        flex: 1,
        height: '100%',
        borderTopRightRadius: 16,
        borderBottomRightRadius: 16,
    },
    adCaption: {
        fontSize: 11,
        color: colors.textSecondary,
        textAlign: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
        marginTop: 4,
        fontFamily: 'Roboto_400Regular',
    },
});

export default HomeScreen;
