import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    StatusBar,
    Platform,
    Alert,
    Modal,
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useEvents } from '../../context/EventsContext';
import { apiCreateEvent } from '../../services/api';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const CATEGORIES = [
    'Hangout',
    'Active Recreation',
    'Concert',
    'Nature',
    'Party',
    'Cultural Event',
];

const MONTHS_UA = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface CreateEventScreenProps {
    navigation: any;
    route: any;
}

/* ══════════════════════════════════════════════ */
/*  CalendarPicker                                */
/* ══════════════════════════════════════════════ */
const CalendarPicker: React.FC<{
    visible: boolean;
    current: Date;
    onSelect: (d: Date) => void;
    onClose: () => void;
}> = ({ visible, current, onSelect, onClose }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [viewYear, setViewYear] = useState(current.getFullYear());
    const [viewMonth, setViewMonth] = useState(current.getMonth());

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstDayOfWeek = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

    // Prevent going to past months
    const isPastMonth = viewYear < today.getFullYear() ||
        (viewYear === today.getFullYear() && viewMonth <= today.getMonth());

    const prevMonth = () => {
        if (isPastMonth) return; // block going back to past months
        if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
        else setViewMonth(viewMonth - 1);
    };
    const nextMonth = () => {
        if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
        else setViewMonth(viewMonth + 1);
    };

    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={calS.overlay}>
                <View style={calS.card}>
                    <View style={calS.headerRow}>
                        <Text style={calS.headerDate}>
                            {current.getDate().toString().padStart(2, '0')}/{(current.getMonth() + 1).toString().padStart(2, '0')}/{current.getFullYear()}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <View style={calS.checkCircle}>
                                <Ionicons name="checkmark" size={16} color="#fff" />
                            </View>
                        </TouchableOpacity>
                    </View>
                    <View style={calS.monthNav}>
                        <TouchableOpacity onPress={prevMonth} style={{ opacity: isPastMonth ? 0.25 : 1 }}>
                            <Ionicons name="chevron-back" size={22} color={colors.text} />
                        </TouchableOpacity>
                        <Text style={calS.monthLabel}>{MONTHS_UA[viewMonth]} {viewYear}</Text>
                        <TouchableOpacity onPress={nextMonth}>
                            <Ionicons name="chevron-forward" size={22} color={colors.text} />
                        </TouchableOpacity>
                    </View>
                    <View style={calS.weekRow}>
                        {WEEK_DAYS.map((d) => (<Text key={d} style={calS.weekDay}>{d}</Text>))}
                    </View>
                    <View style={calS.daysGrid}>
                        {cells.map((day, i) => {
                            const thisDate = day ? new Date(viewYear, viewMonth, day) : null;
                            const isPast = thisDate ? thisDate < today : false;
                            const isSelected = day === current.getDate() && viewMonth === current.getMonth() && viewYear === current.getFullYear();
                            const isToday = thisDate?.getTime() === today.getTime();
                            return (
                                <TouchableOpacity
                                    key={i}
                                    style={[calS.dayCell, isSelected && calS.dayCellActive, isToday && !isSelected && calS.dayCellToday]}
                                    onPress={() => day && !isPast && onSelect(new Date(viewYear, viewMonth, day))}
                                    disabled={!day || isPast}
                                >
                                    <Text style={[
                                        calS.dayText,
                                        isSelected && calS.dayTextActive,
                                        isPast && calS.dayTextPast,
                                        !day && { opacity: 0 },
                                    ]}>{day || ' '}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const calS = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, width: 320 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    headerDate: { fontSize: 16, color: colors.primary, fontFamily: 'Roboto_400Regular' },
    checkCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
    monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    monthLabel: { fontSize: 16, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold' },
    weekRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 4 },
    weekDay: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', width: 36, textAlign: 'center' },
    daysGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    dayCell: { width: `${100 / 7}%`, paddingVertical: 8, alignItems: 'center' },
    dayCellActive: { backgroundColor: colors.primary, borderRadius: 20 },
    dayCellToday: { borderWidth: 1.5, borderColor: colors.primary, borderRadius: 20 },
    dayText: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular' },
    dayTextActive: { color: '#fff', fontWeight: '700' },
    dayTextPast: { color: '#D0D0D0' },
});

/* ══════════════════════════════════════════════ */
/*  TimePicker — fixed: 24h, re-syncs on open     */
/* ══════════════════════════════════════════════ */
const TimePicker: React.FC<{
    visible: boolean;
    current: { h: number; m: number };
    minH?: number; // block hours before this (for today/start-time)
    onSelect: (h: number, m: number) => void;
    onClose: () => void;
}> = ({ visible, current, minH, onSelect, onClose }) => {
    // Re-sync when picker opens with updated current values
    const [h, setH] = useState(current.h);
    const [m, setM] = useState(current.m);

    // Reset local state every time the modal opens
    React.useEffect(() => {
        if (visible) {
            setH(current.h);
            setM(current.m);
        }
    }, [visible]);

    const isHourBlocked = (hour: number) => minH !== undefined && hour < minH;

    const incrementH = () => {
        const next = (h + 1) % 24;
        setH(next);
    };
    const decrementH = () => {
        const next = (h - 1 + 24) % 24;
        if (isHourBlocked(next)) return;
        setH(next);
    };

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={tS.overlay}>
                <View style={tS.card}>
                    <Text style={tS.title}>Select time</Text>
                    <View style={tS.timeRow}>
                        {/* Hours */}
                        <View style={tS.timeBox}>
                            <TouchableOpacity onPress={incrementH}>
                                <Ionicons name="chevron-up" size={22} color={colors.textSecondary} />
                            </TouchableOpacity>
                            <Text style={tS.timeNum}>{h.toString().padStart(2, '0')}</Text>
                            <TouchableOpacity onPress={decrementH} style={{ opacity: isHourBlocked((h - 1 + 24) % 24) ? 0.3 : 1 }}>
                                <Ionicons name="chevron-down" size={22} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                        <Text style={tS.colon}>:</Text>
                        {/* Minutes — step 5 */}
                        <View style={tS.timeBox}>
                            <TouchableOpacity onPress={() => setM((m + 5) % 60)}>
                                <Ionicons name="chevron-up" size={22} color={colors.textSecondary} />
                            </TouchableOpacity>
                            <Text style={tS.timeNum}>{m.toString().padStart(2, '0')}</Text>
                            <TouchableOpacity onPress={() => setM((m - 5 + 60) % 60)}>
                                <Ionicons name="chevron-down" size={22} color={colors.textSecondary} />
                            </TouchableOpacity>
                        </View>
                    </View>
                    {minH !== undefined && (
                        <Text style={tS.hint}>Minimum {minH.toString().padStart(2, '0')}:00</Text>
                    )}
                    <View style={tS.actions}>
                        <TouchableOpacity onPress={onClose} style={tS.actionBtn}>
                            <Text style={tS.cancelText}>CANCEL</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => { onSelect(h, m); onClose(); }} style={tS.actionBtn}>
                            <Text style={tS.okText}>OK</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const tS = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    card: { backgroundColor: '#fff', borderRadius: 20, padding: 24, width: 300 },
    title: { fontSize: 16, fontWeight: '600', color: colors.text, fontFamily: 'Montserrat_600SemiBold', marginBottom: 20 },
    timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
    timeBox: { alignItems: 'center', backgroundColor: '#F5F4F2', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 6 },
    timeNum: { fontSize: 36, fontWeight: '700', color: colors.primary, fontFamily: 'Montserrat_700Bold', marginVertical: 2 },
    colon: { fontSize: 36, fontWeight: '700', color: colors.text, marginHorizontal: 8, fontFamily: 'Montserrat_700Bold' },
    hint: { fontSize: 12, color: colors.textSecondary, textAlign: 'center', marginBottom: 16, fontFamily: 'Roboto_400Regular' },
    actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 20 },
    actionBtn: { paddingVertical: 8 },
    cancelText: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_500Medium', letterSpacing: 0.5 },
    okText: { fontSize: 14, color: colors.primary, fontWeight: '700', fontFamily: 'Roboto_700Bold' },
});

/* ══════════════════════════════════════════════ */
/*  Age Picker                                     */
/* ══════════════════════════════════════════════ */
const AgePicker: React.FC<{
    visible: boolean;
    current: number;
    onSelect: (age: number) => void;
    onClose: () => void;
}> = ({ visible, current, onSelect, onClose }) => {
    const options = [0, 16, 18, 21, 25];
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={ageS.overlay}>
                <View style={ageS.card}>
                    <Text style={ageS.title}>Age Restriction</Text>
                    {options.map((age) => (
                        <TouchableOpacity
                            key={age}
                            style={[ageS.option, current === age && ageS.optionActive]}
                            onPress={() => { onSelect(age); onClose(); }}
                        >
                            <Text style={[ageS.optionText, current === age && ageS.optionTextActive]}>
                                {age === 0 ? 'No restriction' : `+${age}`}
                            </Text>
                            {current === age && <Ionicons name="checkmark" size={20} color={colors.primary} />}
                        </TouchableOpacity>
                    ))}
                    <TouchableOpacity onPress={onClose} style={ageS.cancelBtn}>
                        <Text style={ageS.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const ageS = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    card: { backgroundColor: '#fff', borderRadius: 20, padding: 20, width: 280 },
    title: { fontSize: 16, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold', marginBottom: 16, textAlign: 'center' },
    option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, marginBottom: 4 },
    optionActive: { backgroundColor: '#FFF5F0' },
    optionText: { fontSize: 15, color: colors.text, fontFamily: 'Roboto_400Regular' },
    optionTextActive: { color: colors.primary, fontWeight: '600' },
    cancelBtn: { marginTop: 8, alignItems: 'center', paddingVertical: 10 },
    cancelText: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },
});

/* ══════════════════════════════════════════════ */
/*  Main Screen                                    */
/* ══════════════════════════════════════════════ */
const CreateEventScreen: React.FC<CreateEventScreenProps> = ({ navigation, route }) => {
    const { addMyEvent } = useEvents();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    // Default to tomorrow to avoid past-time edge cases on first open
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    const [date, setDate] = useState(tomorrow);
    const [startH, setStartH] = useState(15);
    const [startM, setStartM] = useState(0);
    const [endH, setEndH] = useState(16);
    const [endM, setEndM] = useState(0);
    const [category, setCategory] = useState('Hangout');
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [location, setLocation] = useState<{ address: string; lat: number; lng: number }>({
        address: 'Embankment, Dnipro',
        lat: 48.4647,
        lng: 35.0462,
    });
    const [ageRestriction, setAgeRestriction] = useState(21);
    const [maxParticipants, setMaxParticipants] = useState(10);
    const [loading, setLoading] = useState(false);

    const [showCalendar, setShowCalendar] = useState(false);
    const [showStartTime, setShowStartTime] = useState(false);
    const [showEndTime, setShowEndTime] = useState(false);
    const [showAgePicker, setShowAgePicker] = useState(false);

    // Listen for location picker result
    useEffect(() => {
        if (route.params?.selectedLocation) {
            // LocationPicker returns { address, lat, lng } or just a string — normalise
            const loc = route.params.selectedLocation;
            if (typeof loc === 'string') {
                setLocation({ address: loc, lat: 0, lng: 0 });
            } else {
                setLocation(loc);
            }
        }
    }, [route.params?.selectedLocation]);

    const pickImage = async () => {
        try {
            const ImagePicker = require('expo-image-picker');
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [16, 9],
                quality: 0.8,
            });
            if (!result.canceled && result.assets[0]) {
                setCoverImage(result.assets[0].uri);
            }
        } catch (e) {
            Alert.alert('Error', 'Could not select image');
        }
    };

    const formatDate = (d: Date) => `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    const formatTime = (h: number, m: number) => `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

    const handleCreate = async () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Enter event title');
            return;
        }
        if (!location.address.trim()) {
            Alert.alert('Error', 'Enter event location');
            return;
        }

        // Validate: end time must be after start time
        const startMinutes = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;
        if (endMinutes <= startMinutes) {
            Alert.alert('Invalid time', 'End time must be after start time');
            return;
        }

        // Validate: if today selected, start time can't be in the past
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        if (isToday && startH < now.getHours()) {
            Alert.alert('Invalid time', 'Start time cannot be in the past');
            return;
        }

        // Build proper ISO date from date picker + start time
        const eventDate = new Date(date);
        eventDate.setHours(startH, startM, 0, 0);

        const payload = {
            title: title.trim(),
            description: description.trim(),
            date: eventDate.toISOString(),
            startTime: formatTime(startH, startM),
            endTime: formatTime(endH, endM),
            location,
            category,
            coverImage: coverImage || '',
            maxParticipants,
            ageRestriction,
        };

        setLoading(true);
        try {
            const createdEvent = await apiCreateEvent(payload);
            addMyEvent({
                id: createdEvent._id,
                title: createdEvent.title,
                description: createdEvent.description,
                date: formatTime(startH, startM),
                dateStr: formatDate(date),
                startTime: formatTime(startH, startM),
                endTime: formatTime(endH, endM),
                location: createdEvent.location.address,
                image: createdEvent.coverImage || 'https://picsum.photos/id/452/800/600',
                price: '',
                category: createdEvent.category,
                attendees: 1,
                ageRestriction: createdEvent.ageRestriction,
            });
        } catch (err: any) {
            console.warn('Backend unavailable, saving locally:', err.message);
            addMyEvent({
                id: Date.now().toString(),
                title,
                description,
                date: formatTime(startH, startM),
                dateStr: formatDate(date),
                startTime: formatTime(startH, startM),
                endTime: formatTime(endH, endM),
                location: location.address,
                image: coverImage || 'https://picsum.photos/id/452/800/600',
                price: '',
                category,
                attendees: 1,
                ageRestriction,
            });
        } finally {
            setLoading(false);
            navigation.navigate('EventSuccess');
        }
    };

    // minH for start time picker: if today is selected, block past hours
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const startMinH = isToday ? now.getHours() + 1 : 0;

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Create Event</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Cover */}
                <TouchableOpacity style={styles.coverWrap} onPress={pickImage} activeOpacity={0.85}>
                    {coverImage ? (
                        <Image source={{ uri: coverImage }} style={styles.coverImg} />
                    ) : (
                        <Image source={{ uri: 'https://picsum.photos/id/370/800/400' }} style={styles.coverImg} />
                    )}
                    <TouchableOpacity style={styles.addPhotoBtn} onPress={pickImage}>
                        <Ionicons name="add" size={22} color="#fff" />
                    </TouchableOpacity>
                </TouchableOpacity>

                <View style={styles.form}>
                    {/* Title */}
                    <Text style={styles.label}>Title</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Event title"
                        placeholderTextColor={colors.mediumGray}
                        value={title}
                        onChangeText={setTitle}
                        maxLength={60}
                    />
                    {title.length > 40 && (
                        <Text style={styles.charCount}>{title.length}/60</Text>
                    )}
                    <View style={styles.divider} />

                    {/* Date */}
                    <Text style={styles.label}>Date</Text>
                    <TouchableOpacity onPress={() => setShowCalendar(true)}>
                        <Text style={styles.valueText}>{formatDate(date)}</Text>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Time */}
                    <View style={styles.timeRow}>
                        <View style={styles.timeCol}>
                            <Text style={styles.label}>Start</Text>
                            <TouchableOpacity onPress={() => setShowStartTime(true)}>
                                <Text style={styles.valueText}>{formatTime(startH, startM)}</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.timeCol}>
                            <Text style={styles.label}>End</Text>
                            <TouchableOpacity onPress={() => setShowEndTime(true)}>
                                <Text style={styles.valueText}>{formatTime(endH, endM)}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={styles.divider} />

                    {/* Description */}
                    <Text style={styles.label}>Description</Text>
                    <TextInput style={[styles.input, { minHeight: 40 }]} placeholder="Describe the event..." placeholderTextColor={colors.mediumGray} value={description} onChangeText={setDescription} multiline />
                    <View style={styles.divider} />

                    {/* Categories */}
                    <Text style={styles.label}>Categories</Text>
                    <View style={styles.chipsWrap}>
                        {CATEGORIES.map((cat) => (
                            <TouchableOpacity key={cat} style={[styles.chip, category === cat && styles.chipActive]} onPress={() => setCategory(cat)} activeOpacity={0.7}>
                                <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <View style={styles.divider} />

                    {/* Participants */}
                    {/* Max Participants */}
                    <View style={styles.participantsRow}>
                        <Text style={styles.label}>Max participants</Text>
                        <TextInput
                            style={styles.participantsInput}
                            keyboardType="numeric"
                            value={maxParticipants.toString()}
                            onChangeText={(t) => {
                                const n = parseInt(t, 10);
                                if (!isNaN(n) && n >= 2 && n <= 500) setMaxParticipants(n);
                                else if (t === '') setMaxParticipants(2);
                            }}
                            maxLength={3}
                            selectTextOnFocus
                        />
                    </View>
                    <View style={styles.divider} />

                    {/* Age — tappable */}
                    <TouchableOpacity style={styles.rowBetween} onPress={() => setShowAgePicker(true)} activeOpacity={0.7}>
                        <Text style={styles.label}>Age</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.ageText}>{ageRestriction === 0 ? 'No restriction' : `+${ageRestriction}`}</Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                        </View>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Location — tappable */}
                    <TouchableOpacity style={styles.locationRow} onPress={() => navigation.navigate('LocationPicker')} activeOpacity={0.7}>
                        <Ionicons name="location-outline" size={18} color={colors.primary} />
                        <Text style={styles.locationText}>{location.address}</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={{ marginLeft: 'auto' }} />
                    </TouchableOpacity>

                    {/* Pro Banner */}
                    <View style={styles.proBanner}>
                        <Text style={styles.proText}>
                            Activate the <Text style={{ color: colors.primary, fontWeight: '700' }}>Super</Text> feature to be featured in the TOP events this week with{' '}
                            <Text style={{ color: colors.primary, fontWeight: '700' }}>ConAmigos Pro</Text>.
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Button */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity style={styles.createBtn} onPress={handleCreate} activeOpacity={0.85} disabled={loading}>
                    {loading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.createBtnText}>Create event</Text>
                    }
                </TouchableOpacity>
            </View>

            {/* Modals */}
            <CalendarPicker visible={showCalendar} current={date} onSelect={(d) => { setDate(d); setShowCalendar(false); }} onClose={() => setShowCalendar(false)} />
            {/* Pass minH to block past hours when today is selected */}
            <TimePicker
                visible={showStartTime}
                current={{ h: startH, m: startM }}
                minH={startMinH}
                onSelect={(h, m) => {
                    setStartH(h);
                    setStartM(m);
                    // Auto-advance end time to start + 1 hour if currently <= start
                    const newEnd = h + 1;
                    if (newEnd * 60 + 0 <= endH * 60 + endM || endH <= h) {
                        setEndH(newEnd < 24 ? newEnd : 23);
                        setEndM(newEnd < 24 ? 0 : 59);
                    }
                }}
                onClose={() => setShowStartTime(false)}
            />
            <TimePicker
                visible={showEndTime}
                current={{ h: endH, m: endM }}
                minH={startH + 1}
                onSelect={(h, m) => { setEndH(h); setEndM(m); }}
                onClose={() => setShowEndTime(false)}
            />
            <AgePicker visible={showAgePicker} current={ageRestriction} onSelect={setAgeRestriction} onClose={() => setShowAgePicker(false)} />
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F8F7F5' },
    orangeHeader: { backgroundColor: colors.primary, paddingTop: STATUS_BAR_H + 10, paddingBottom: 16, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', fontFamily: 'Montserrat_700Bold' },
    scroll: { flex: 1 },
    coverWrap: { height: 200, position: 'relative' },
    coverImg: { width: '100%', height: '100%' },
    addPhotoBtn: { position: 'absolute', bottom: 14, right: 14, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 4 },
    form: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, paddingTop: 24, paddingHorizontal: 20, paddingBottom: 30 },
    label: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', marginBottom: 4 },
    input: { fontSize: 16, color: colors.text, fontFamily: 'Roboto_400Regular', paddingVertical: 6 },
    valueText: { fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold', paddingVertical: 4 },
    divider: { height: 1, backgroundColor: '#EEEDED', marginVertical: 14 },
    timeRow: { flexDirection: 'row', gap: 40 },
    timeCol: { flex: 1 },
    chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: colors.lighterGray, backgroundColor: '#fff' },
    chipActive: { backgroundColor: colors.text, borderColor: colors.text },
    chipText: { fontSize: 13, color: colors.text, fontFamily: 'Roboto_400Regular', fontWeight: '500' },
    chipTextActive: { color: '#fff' },
    charCount: { fontSize: 11, color: colors.textSecondary, textAlign: 'right', marginTop: 2, fontFamily: 'Roboto_400Regular' },
    participantsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    participantsInput: {
        fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold',
        textAlign: 'right', minWidth: 48, borderBottomWidth: 1.5,
        borderBottomColor: colors.primary, paddingVertical: 2, paddingHorizontal: 4,
    },
    stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    stepperBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: colors.primary, justifyContent: 'center', alignItems: 'center' },
    stepperValue: { fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold', minWidth: 32, textAlign: 'center' },
    avatarsRow: { flexDirection: 'row' },
    miniAvatar: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: '#fff' },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    ageText: { fontSize: 16, fontWeight: '600', color: colors.text, fontFamily: 'Montserrat_600SemiBold' },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 10 },
    locationText: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', flex: 1 },
    proBanner: { marginTop: 12, padding: 14, backgroundColor: '#FFF5F0', borderRadius: 12 },
    proText: { fontSize: 12, color: colors.textSecondary, lineHeight: 18, fontFamily: 'Roboto_400Regular' },
    bottomWrap: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 34 : 16, paddingTop: 10, backgroundColor: '#fff' },
    createBtn: { backgroundColor: colors.primary, borderRadius: 30, paddingVertical: 16, alignItems: 'center' },
    createBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

export default CreateEventScreen;
