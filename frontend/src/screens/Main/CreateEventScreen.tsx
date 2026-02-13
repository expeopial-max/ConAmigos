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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useEvents } from '../../context/EventsContext';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const CATEGORIES = [
    'Посиденьки',
    'Активний відпочинок',
    'Концерт',
    'На природі',
    'Вечірка',
    'Культурний відпочинок',
];

const MONTHS_UA = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
const MONTHS_SHORT = ['Січ', 'Лют', 'Бер', 'Кві', 'Тра', 'Чер', 'Лип', 'Сер', 'Вер', 'Жов', 'Лис', 'Гру'];
const WEEK_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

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
    const [viewYear, setViewYear] = useState(current.getFullYear());
    const [viewMonth, setViewMonth] = useState(current.getMonth());

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const firstDayOfWeek = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;

    const prevMonth = () => {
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
                        <TouchableOpacity onPress={prevMonth}><Ionicons name="chevron-back" size={22} color={colors.text} /></TouchableOpacity>
                        <Text style={calS.monthLabel}>{MONTHS_UA[viewMonth]}</Text>
                        <TouchableOpacity onPress={nextMonth}><Ionicons name="chevron-forward" size={22} color={colors.text} /></TouchableOpacity>
                    </View>
                    <View style={calS.weekRow}>
                        {WEEK_DAYS.map((d) => (<Text key={d} style={calS.weekDay}>{d}</Text>))}
                    </View>
                    <View style={calS.daysGrid}>
                        {cells.map((day, i) => {
                            const isSelected = day === current.getDate() && viewMonth === current.getMonth() && viewYear === current.getFullYear();
                            return (
                                <TouchableOpacity key={i} style={[calS.dayCell, isSelected && calS.dayCellActive]} onPress={() => day && onSelect(new Date(viewYear, viewMonth, day))} disabled={!day}>
                                    <Text style={[calS.dayText, isSelected && calS.dayTextActive, !day && { opacity: 0 }]}>{day || ' '}</Text>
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
    dayText: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular' },
    dayTextActive: { color: '#fff', fontWeight: '700' },
});

/* ══════════════════════════════════════════════ */
/*  TimePicker                                     */
/* ══════════════════════════════════════════════ */
const TimePicker: React.FC<{
    visible: boolean;
    current: { h: number; m: number };
    onSelect: (h: number, m: number) => void;
    onClose: () => void;
}> = ({ visible, current, onSelect, onClose }) => {
    const [h, setH] = useState(current.h);
    const [m, setM] = useState(current.m);
    const [isAM, setIsAM] = useState(current.h < 12);
    const display12 = h % 12 || 12;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={tS.overlay}>
                <View style={tS.card}>
                    <Text style={tS.title}>Оберіть час</Text>
                    <View style={tS.timeRow}>
                        <View style={tS.timeBox}>
                            <TouchableOpacity onPress={() => setH((h + 1) % 24)}><Ionicons name="chevron-up" size={22} color={colors.textSecondary} /></TouchableOpacity>
                            <Text style={tS.timeNum}>{display12.toString().padStart(2, '0')}</Text>
                            <TouchableOpacity onPress={() => setH((h - 1 + 24) % 24)}><Ionicons name="chevron-down" size={22} color={colors.textSecondary} /></TouchableOpacity>
                        </View>
                        <Text style={tS.colon}>:</Text>
                        <View style={tS.timeBox}>
                            <TouchableOpacity onPress={() => setM((m + 5) % 60)}><Ionicons name="chevron-up" size={22} color={colors.textSecondary} /></TouchableOpacity>
                            <Text style={tS.timeNum}>{m.toString().padStart(2, '0')}</Text>
                            <TouchableOpacity onPress={() => setM((m - 5 + 60) % 60)}><Ionicons name="chevron-down" size={22} color={colors.textSecondary} /></TouchableOpacity>
                        </View>
                        <View style={tS.ampmCol}>
                            <TouchableOpacity style={[tS.ampmBtn, !isAM && tS.ampmActive]} onPress={() => { setIsAM(false); if (h < 12) setH(h + 12); }}>
                                <Text style={[tS.ampmText, !isAM && tS.ampmTextActive]}>PM</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[tS.ampmBtn, isAM && tS.ampmActive]} onPress={() => { setIsAM(true); if (h >= 12) setH(h - 12); }}>
                                <Text style={[tS.ampmText, isAM && tS.ampmTextActive]}>AM</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={tS.actions}>
                        <TouchableOpacity onPress={onClose} style={tS.actionBtn}><Text style={tS.cancelText}>СКАСУВАТИ</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => { onSelect(h, m); onClose(); }} style={tS.actionBtn}><Text style={tS.okText}>OK</Text></TouchableOpacity>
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
    ampmCol: { marginLeft: 12, gap: 4 },
    ampmBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: '#F5F4F2' },
    ampmActive: { backgroundColor: colors.text },
    ampmText: { fontSize: 12, fontWeight: '600', color: colors.text, fontFamily: 'Roboto_500Medium' },
    ampmTextActive: { color: '#fff' },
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
                    <Text style={ageS.title}>Обмеження за віком</Text>
                    {options.map((age) => (
                        <TouchableOpacity
                            key={age}
                            style={[ageS.option, current === age && ageS.optionActive]}
                            onPress={() => { onSelect(age); onClose(); }}
                        >
                            <Text style={[ageS.optionText, current === age && ageS.optionTextActive]}>
                                {age === 0 ? 'Без обмежень' : `+${age}`}
                            </Text>
                            {current === age && <Ionicons name="checkmark" size={20} color={colors.primary} />}
                        </TouchableOpacity>
                    ))}
                    <TouchableOpacity onPress={onClose} style={ageS.cancelBtn}>
                        <Text style={ageS.cancelText}>Скасувати</Text>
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
    const [date, setDate] = useState(new Date(2026, 5, 20));
    const [startH, setStartH] = useState(15);
    const [startM, setStartM] = useState(0);
    const [endH, setEndH] = useState(16);
    const [endM, setEndM] = useState(0);
    const [category, setCategory] = useState('Посиденьки');
    const [coverImage, setCoverImage] = useState<string | null>(null);
    const [location, setLocation] = useState('Набережна, Дніпро');
    const [ageRestriction, setAgeRestriction] = useState(21);

    const [showCalendar, setShowCalendar] = useState(false);
    const [showStartTime, setShowStartTime] = useState(false);
    const [showEndTime, setShowEndTime] = useState(false);
    const [showAgePicker, setShowAgePicker] = useState(false);

    // Listen for location picker result
    useEffect(() => {
        if (route.params?.selectedLocation) {
            setLocation(route.params.selectedLocation);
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
            Alert.alert('Помилка', 'Не вдалось обрати зображення');
        }
    };

    const formatDate = (d: Date) => `${MONTHS_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
    const formatTime = (h: number, m: number) => `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

    const handleCreate = () => {
        if (!title.trim()) {
            Alert.alert('Помилка', 'Введіть назву події');
            return;
        }

        const newEvent = {
            id: Date.now().toString(),
            title,
            description,
            date: formatTime(startH, startM),
            dateStr: formatDate(date),
            startTime: formatTime(startH, startM),
            endTime: formatTime(endH, endM),
            location,
            image: coverImage || 'https://picsum.photos/id/452/800/600',
            price: '',
            category,
            attendees: 1,
            ageRestriction,
        };

        addMyEvent(newEvent);
        navigation.navigate('EventSuccess');
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Створити подію</Text>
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
                    <Text style={styles.label}>Назва</Text>
                    <TextInput style={styles.input} placeholder="Назва завдання" placeholderTextColor={colors.mediumGray} value={title} onChangeText={setTitle} />
                    <View style={styles.divider} />

                    {/* Date */}
                    <Text style={styles.label}>Дата</Text>
                    <TouchableOpacity onPress={() => setShowCalendar(true)}>
                        <Text style={styles.valueText}>{formatDate(date)}</Text>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Time */}
                    <View style={styles.timeRow}>
                        <View style={styles.timeCol}>
                            <Text style={styles.label}>Початок</Text>
                            <TouchableOpacity onPress={() => setShowStartTime(true)}>
                                <Text style={styles.valueText}>{formatTime(startH, startM)}</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.timeCol}>
                            <Text style={styles.label}>Кінець</Text>
                            <TouchableOpacity onPress={() => setShowEndTime(true)}>
                                <Text style={styles.valueText}>{formatTime(endH, endM)}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={styles.divider} />

                    {/* Description */}
                    <Text style={styles.label}>Опис</Text>
                    <TextInput style={[styles.input, { minHeight: 40 }]} placeholder="Опишіть завдання..." placeholderTextColor={colors.mediumGray} value={description} onChangeText={setDescription} multiline />
                    <View style={styles.divider} />

                    {/* Categories */}
                    <Text style={styles.label}>Категорії</Text>
                    <View style={styles.chipsWrap}>
                        {CATEGORIES.map((cat) => (
                            <TouchableOpacity key={cat} style={[styles.chip, category === cat && styles.chipActive]} onPress={() => setCategory(cat)} activeOpacity={0.7}>
                                <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>{cat}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <View style={styles.divider} />

                    {/* Participants */}
                    <View style={styles.participantsRow}>
                        <Text style={styles.label}>Учасники</Text>
                        <View style={styles.avatarsRow}>
                            {['#FFD54F', '#F48FB1', '#4DD0E1', '#CE93D8'].map((c, i) => (
                                <View key={i} style={[styles.miniAvatar, { backgroundColor: c, marginLeft: i > 0 ? -6 : 0 }]} />
                            ))}
                        </View>
                    </View>
                    <View style={styles.divider} />

                    {/* Age — tappable */}
                    <TouchableOpacity style={styles.rowBetween} onPress={() => setShowAgePicker(true)} activeOpacity={0.7}>
                        <Text style={styles.label}>Вік</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Text style={styles.ageText}>{ageRestriction === 0 ? 'Без обмежень' : `+${ageRestriction}`}</Text>
                            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
                        </View>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Location — tappable */}
                    <TouchableOpacity style={styles.locationRow} onPress={() => navigation.navigate('LocationPicker')} activeOpacity={0.7}>
                        <Ionicons name="location-outline" size={18} color={colors.primary} />
                        <Text style={styles.locationText}>{location}</Text>
                        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={{ marginLeft: 'auto' }} />
                    </TouchableOpacity>

                    {/* Pro Banner */}
                    <View style={styles.proBanner}>
                        <Text style={styles.proText}>
                            Активуй функцію <Text style={{ color: colors.primary, fontWeight: '700' }}>Super</Text>, аби входити у ТОП заходів цього тижня разом із{' '}
                            <Text style={{ color: colors.primary, fontWeight: '700' }}>ConAmigos Pro</Text>.
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Button */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity style={styles.createBtn} onPress={handleCreate} activeOpacity={0.85}>
                    <Text style={styles.createBtnText}>Створити подію</Text>
                </TouchableOpacity>
            </View>

            {/* Modals */}
            <CalendarPicker visible={showCalendar} current={date} onSelect={(d) => { setDate(d); setShowCalendar(false); }} onClose={() => setShowCalendar(false)} />
            <TimePicker visible={showStartTime} current={{ h: startH, m: startM }} onSelect={(h, m) => { setStartH(h); setStartM(m); }} onClose={() => setShowStartTime(false)} />
            <TimePicker visible={showEndTime} current={{ h: endH, m: endM }} onSelect={(h, m) => { setEndH(h); setEndM(m); }} onClose={() => setShowEndTime(false)} />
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
    participantsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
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
