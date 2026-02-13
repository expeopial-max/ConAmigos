import React, { useState } from 'react';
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
    Share,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useEvents } from '../../context/EventsContext';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const MONTHS_UA = ['Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень', 'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень'];
const WEEK_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const REMINDER_OPTIONS = [
    { label: 'Нагадати за 15 хв до початку заходу', value: '15хв' },
    { label: 'Нагадати за 30 хв до початку заходу', value: '30хв' },
    { label: 'Нагадати за 1 год до початку заходу', value: '1 год' },
    { label: 'Нагадати за 1 день до початку заходу', value: '1 день' },
];

const CATEGORIES = [
    'Посиденьки', 'Активний відпочинок', 'Концерт',
    'На природі', 'Вечірка', 'Культурний відпочинок',
];

const AGE_OPTIONS = [0, 16, 18, 21, 25];

interface EventDetailScreenProps {
    navigation: any;
    route: any;
}

/* ══════ CalendarPicker ══════ */
const CalendarPicker: React.FC<{
    visible: boolean; current: Date;
    onSelect: (d: Date) => void; onClose: () => void;
}> = ({ visible, current, onSelect, onClose }) => {
    const [vY, setVY] = useState(current.getFullYear());
    const [vM, setVM] = useState(current.getMonth());
    const dim = new Date(vY, vM + 1, 0).getDate();
    const fd = (new Date(vY, vM, 1).getDay() + 6) % 7;
    const prev = () => { if (vM === 0) { setVM(11); setVY(vY - 1); } else setVM(vM - 1); };
    const next = () => { if (vM === 11) { setVM(0); setVY(vY + 1); } else setVM(vM + 1); };
    const cells: (number | null)[] = [];
    for (let i = 0; i < fd; i++) cells.push(null);
    for (let d = 1; d <= dim; d++) cells.push(d);

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={calS.overlay}>
                <View style={calS.card}>
                    <View style={calS.headerRow}>
                        <Text style={calS.headerDate}>{current.getDate().toString().padStart(2, '0')}/{(current.getMonth() + 1).toString().padStart(2, '0')}/{current.getFullYear()}</Text>
                        <TouchableOpacity onPress={onClose}><View style={calS.checkCircle}><Ionicons name="checkmark" size={16} color="#fff" /></View></TouchableOpacity>
                    </View>
                    <View style={calS.monthNav}>
                        <TouchableOpacity onPress={prev}><Ionicons name="chevron-back" size={22} color={colors.text} /></TouchableOpacity>
                        <Text style={calS.monthLabel}>{MONTHS_UA[vM]}</Text>
                        <TouchableOpacity onPress={next}><Ionicons name="chevron-forward" size={22} color={colors.text} /></TouchableOpacity>
                    </View>
                    <View style={calS.weekRow}>{WEEK_DAYS.map((d) => <Text key={d} style={calS.weekDay}>{d}</Text>)}</View>
                    <View style={calS.daysGrid}>
                        {cells.map((day, i) => {
                            const sel = day === current.getDate() && vM === current.getMonth() && vY === current.getFullYear();
                            return (<TouchableOpacity key={i} style={[calS.dayCell, sel && calS.dayCellActive]} onPress={() => day && onSelect(new Date(vY, vM, day))} disabled={!day}>
                                <Text style={[calS.dayText, sel && calS.dayTextActive, !day && { opacity: 0 }]}>{day || ' '}</Text>
                            </TouchableOpacity>);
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

/* ══════ TimePicker ══════ */
const TimePicker: React.FC<{
    visible: boolean; current: { h: number; m: number };
    onSelect: (h: number, m: number) => void; onClose: () => void;
}> = ({ visible, current, onSelect, onClose }) => {
    const [h, setH] = useState(current.h);
    const [m, setM] = useState(current.m);
    const [isAM, setIsAM] = useState(current.h < 12);
    const d12 = h % 12 || 12;
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={tpS.overlay}>
                <View style={tpS.card}>
                    <Text style={tpS.title}>Оберіть час</Text>
                    <View style={tpS.timeRow}>
                        <View style={tpS.timeBox}>
                            <TouchableOpacity onPress={() => setH((h + 1) % 24)}><Ionicons name="chevron-up" size={22} color={colors.textSecondary} /></TouchableOpacity>
                            <Text style={tpS.timeNum}>{d12.toString().padStart(2, '0')}</Text>
                            <TouchableOpacity onPress={() => setH((h - 1 + 24) % 24)}><Ionicons name="chevron-down" size={22} color={colors.textSecondary} /></TouchableOpacity>
                        </View>
                        <Text style={tpS.colon}>:</Text>
                        <View style={tpS.timeBox}>
                            <TouchableOpacity onPress={() => setM((m + 5) % 60)}><Ionicons name="chevron-up" size={22} color={colors.textSecondary} /></TouchableOpacity>
                            <Text style={tpS.timeNum}>{m.toString().padStart(2, '0')}</Text>
                            <TouchableOpacity onPress={() => setM((m - 5 + 60) % 60)}><Ionicons name="chevron-down" size={22} color={colors.textSecondary} /></TouchableOpacity>
                        </View>
                        <View style={tpS.ampmCol}>
                            <TouchableOpacity style={[tpS.ampmBtn, !isAM && tpS.ampmActive]} onPress={() => { setIsAM(false); if (h < 12) setH(h + 12); }}><Text style={[tpS.ampmText, !isAM && tpS.ampmTextActive]}>PM</Text></TouchableOpacity>
                            <TouchableOpacity style={[tpS.ampmBtn, isAM && tpS.ampmActive]} onPress={() => { setIsAM(true); if (h >= 12) setH(h - 12); }}><Text style={[tpS.ampmText, isAM && tpS.ampmTextActive]}>AM</Text></TouchableOpacity>
                        </View>
                    </View>
                    <View style={tpS.actions}>
                        <TouchableOpacity onPress={onClose}><Text style={tpS.cancelText}>СКАСУВАТИ</Text></TouchableOpacity>
                        <TouchableOpacity onPress={() => { onSelect(h, m); onClose(); }}><Text style={tpS.okText}>OK</Text></TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};
const tpS = StyleSheet.create({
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
    cancelText: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_500Medium' },
    okText: { fontSize: 14, color: colors.primary, fontWeight: '700', fontFamily: 'Roboto_700Bold' },
});

/* ══════════════════════════════════════ */
/*  Main Screen                           */
/* ══════════════════════════════════════ */
const EventDetailScreen: React.FC<EventDetailScreenProps> = ({ navigation, route }) => {
    const { event } = route.params;
    const { updateMyEvent, deleteMyEvent } = useEvents();

    // Parse time from event.startTime (format "HH:MM")
    const parsedH = event.startTime ? parseInt(event.startTime.split(':')[0], 10) : 12;
    const parsedM = event.startTime ? parseInt(event.startTime.split(':')[1], 10) : 0;

    const [title, setTitle] = useState(event.title || '');
    const [description, setDescription] = useState(event.description || '');
    const [date, setDate] = useState(new Date(2026, 5, 20));
    const [timeH, setTimeH] = useState(parsedH);
    const [timeM, setTimeM] = useState(parsedM);
    const [age, setAge] = useState(event.ageRestriction ?? 0);
    const [category, setCategory] = useState(event.category || 'Активний відпочинок');
    const [coverImage, setCoverImage] = useState(event.image || 'https://picsum.photos/id/452/800/400');
    const [reminder, setReminder] = useState(event.reminder || '30хв');

    const [showCalendar, setShowCalendar] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showReminderPicker, setShowReminderPicker] = useState(false);
    const [showAgePicker, setShowAgePicker] = useState(false);
    const [showCategoryPicker, setShowCategoryPicker] = useState(false);

    const dateDisplay = event.dateStr || `${MONTHS_UA[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    const timeDisplay = `${timeH.toString().padStart(2, '0')}:${timeM.toString().padStart(2, '0')} ${timeH < 12 ? 'AM' : 'PM'}`;

    const pickImage = async () => {
        try {
            const ImagePicker = require('expo-image-picker');
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'], allowsEditing: true, aspect: [16, 9], quality: 0.8,
            });
            if (!result.canceled && result.assets[0]) setCoverImage(result.assets[0].uri);
        } catch (e) { }
    };

    const handleSave = () => {
        updateMyEvent(event.id, {
            title, description, category,
            image: coverImage,
            date: timeDisplay,
            ageRestriction: age,
            reminder,
        });
        Alert.alert('Збережено', 'Зміни збережено успішно');
        navigation.goBack();
    };

    const handleDelete = () => {
        setShowMoreMenu(false);
        Alert.alert('Скасувати подію?', 'Ви впевнені?', [
            { text: 'Ні', style: 'cancel' },
            { text: 'Так', style: 'destructive', onPress: () => { deleteMyEvent(event.id); navigation.goBack(); } },
        ]);
    };

    const handleShare = async () => {
        setShowMoreMenu(false);
        try { await Share.share({ message: `${title} — ${dateDisplay}, ${event.location}` }); } catch (e) { }
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Захід</Text>
                <TouchableOpacity onPress={() => setShowMoreMenu(true)} style={styles.moreBtn}>
                    <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Cover */}
                <TouchableOpacity style={styles.coverWrap} onPress={pickImage} activeOpacity={0.85}>
                    <Image source={{ uri: coverImage }} style={styles.coverImg} />
                    <TouchableOpacity style={styles.addPhotoBtn} onPress={pickImage}>
                        <Ionicons name="add" size={22} color="#fff" />
                    </TouchableOpacity>
                </TouchableOpacity>

                <View style={styles.form}>
                    {/* Title */}
                    <View style={styles.titleRow}>
                        <TextInput style={styles.titleInput} value={title} onChangeText={setTitle} placeholder="Назва події" placeholderTextColor={colors.mediumGray} />
                        <TouchableOpacity><Ionicons name="pencil-outline" size={20} color={colors.primary} /></TouchableOpacity>
                    </View>
                    <View style={styles.divider} />

                    {/* Description */}
                    <View style={styles.fieldRow}>
                        <Text style={styles.fieldLabel}>Опис</Text>
                        <TextInput style={styles.fieldValue} value={description} onChangeText={setDescription} multiline />
                    </View>
                    <View style={styles.divider} />

                    {/* Date — tappable */}
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setShowCalendar(true)}>
                        <Text style={styles.fieldLabel}>Дата</Text>
                        <Text style={styles.fieldValueText}>{dateDisplay}</Text>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Time — tappable */}
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setShowTimePicker(true)}>
                        <Text style={styles.fieldLabel}>Час</Text>
                        <Text style={styles.fieldValueText}>{timeDisplay}</Text>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Location */}
                    <TouchableOpacity style={styles.fieldRow} onPress={() => navigation.navigate('LocationPicker')}>
                        <Text style={styles.fieldLabel}>Локація</Text>
                        <Text style={styles.fieldValueText}>{event.location || 'пл. Набережна, Дніпро'}</Text>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Reminder — tappable */}
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setShowReminderPicker(true)}>
                        <Text style={styles.fieldLabel}>Нагадування</Text>
                        <Text style={styles.fieldValueText}>за {reminder}</Text>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Participants */}
                    <View style={styles.fieldRow}>
                        <Text style={styles.fieldLabel}>Учасники</Text>
                        <View style={styles.avatarsRow}>
                            {['#FFD54F', '#F48FB1', '#4DD0E1', '#CE93D8', '#A5D6A7', '#FFAB91'].map((c, i) => (
                                <View key={i} style={[styles.miniAvatar, { backgroundColor: c, marginLeft: i > 0 ? -6 : 0 }]} />
                            ))}
                        </View>
                    </View>
                    <View style={styles.divider} />

                    {/* Age — tappable */}
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setShowAgePicker(true)}>
                        <Text style={styles.fieldLabel}>Вік</Text>
                        <Text style={styles.fieldValueText}>{age === 0 ? 'Без обмежень' : `+${age}`}</Text>
                    </TouchableOpacity>
                    <View style={styles.divider} />

                    {/* Category — tappable */}
                    <TouchableOpacity style={styles.fieldRow} onPress={() => setShowCategoryPicker(true)}>
                        <Text style={styles.fieldLabel}>Категорія</Text>
                        <View style={styles.categoryChip}>
                            <Text style={styles.categoryChipText}>{category}</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Pro banner */}
                    <View style={styles.proBanner}>
                        <Text style={styles.proText}>
                            Активуй функцію <Text style={{ color: colors.primary, fontWeight: '700' }}>Super</Text>, аби входити у ТОП заходів цього тижня разом із{' '}
                            <Text style={{ color: colors.primary, fontWeight: '700' }}>ConAmigos Pro</Text>.
                        </Text>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
                    <Text style={styles.saveBtnText}>Зберегти зміни</Text>
                </TouchableOpacity>
            </View>

            {/* ══ Modals ══ */}
            <CalendarPicker visible={showCalendar} current={date} onSelect={(d) => { setDate(d); setShowCalendar(false); }} onClose={() => setShowCalendar(false)} />
            <TimePicker visible={showTimePicker} current={{ h: timeH, m: timeM }} onSelect={(h, m) => { setTimeH(h); setTimeM(m); }} onClose={() => setShowTimePicker(false)} />

            {/* Age Picker */}
            <Modal visible={showAgePicker} transparent animationType="fade">
                <View style={ageS.overlay}>
                    <View style={ageS.card}>
                        <Text style={ageS.title}>Обмеження за віком</Text>
                        {AGE_OPTIONS.map((a) => (
                            <TouchableOpacity key={a} style={[ageS.option, age === a && ageS.optionActive]} onPress={() => { setAge(a); setShowAgePicker(false); }}>
                                <Text style={[ageS.optionText, age === a && ageS.optionTextActive]}>{a === 0 ? 'Без обмежень' : `+${a}`}</Text>
                                {age === a && <Ionicons name="checkmark" size={20} color={colors.primary} />}
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity onPress={() => setShowAgePicker(false)} style={ageS.cancelBtn}><Text style={ageS.cancelText}>Скасувати</Text></TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* More Menu */}
            <Modal visible={showMoreMenu} transparent animationType="slide">
                <TouchableOpacity style={moreS.overlay} activeOpacity={1} onPress={() => setShowMoreMenu(false)}>
                    <View style={moreS.sheet}>
                        <View style={moreS.header}>
                            <Text style={moreS.sheetTitle}>Більше</Text>
                            <TouchableOpacity onPress={() => setShowMoreMenu(false)}><Ionicons name="close" size={24} color={colors.text} /></TouchableOpacity>
                        </View>
                        <TouchableOpacity style={moreS.option} onPress={handleShare}>
                            <Ionicons name="share-social-outline" size={22} color={colors.text} />
                            <Text style={moreS.optionText}>Поділитись</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={moreS.option} onPress={handleDelete}>
                            <Ionicons name="trash-outline" size={22} color={colors.primary} />
                            <Text style={[moreS.optionText, { color: colors.primary }]}>Скасувати</Text>
                        </TouchableOpacity>
                        <View style={moreS.indicator} />
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Reminder Picker */}
            <Modal visible={showReminderPicker} transparent animationType="slide">
                <TouchableOpacity style={remS.overlay} activeOpacity={1} onPress={() => setShowReminderPicker(false)}>
                    <View style={remS.sheet}>
                        <View style={remS.header}>
                            <TouchableOpacity onPress={() => setShowReminderPicker(false)}><Ionicons name="close" size={24} color={colors.text} /></TouchableOpacity>
                            <TouchableOpacity onPress={() => setShowReminderPicker(false)}><Text style={remS.okText}>OK</Text></TouchableOpacity>
                        </View>
                        {REMINDER_OPTIONS.map((opt) => (
                            <TouchableOpacity key={opt.value} style={remS.option} onPress={() => { setReminder(opt.value); setShowReminderPicker(false); }}>
                                <Text style={remS.optionText}>{opt.label}</Text>
                                <View style={[remS.radio, reminder === opt.value && remS.radioActive]}>
                                    {reminder === opt.value && <Ionicons name="checkmark" size={14} color="#fff" />}
                                </View>
                            </TouchableOpacity>
                        ))}
                        <View style={remS.indicator} />
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Category Picker — full screen modal matching Figma "Інтереси" */}
            <Modal visible={showCategoryPicker} transparent animationType="slide">
                <View style={catS.root}>
                    <StatusBar barStyle="light-content" />
                    <View style={catS.orangeHeader}>
                        <TouchableOpacity onPress={() => setShowCategoryPicker(false)}>
                            <Ionicons name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={catS.headerTitle}>Інтереси</Text>
                        <View style={{ width: 24 }} />
                    </View>

                    <View style={catS.body}>
                        <Text style={catS.subtitle}>Оберіть цікаві вам категорії</Text>
                        <View style={catS.chipsWrap}>
                            {CATEGORIES.map((cat) => (
                                <TouchableOpacity
                                    key={cat}
                                    style={[catS.chip, category === cat && catS.chipActive]}
                                    onPress={() => setCategory(cat)}
                                    activeOpacity={0.7}
                                >
                                    <Text style={[catS.chipText, category === cat && catS.chipTextActive]}>{cat}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={catS.bottomWrap}>
                        <TouchableOpacity style={catS.saveBtn} onPress={() => setShowCategoryPicker(false)} activeOpacity={0.85}>
                            <Text style={catS.saveBtnText}>Зберегти зміни</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

/* ── Main styles ── */
const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F8F7F5' },
    orangeHeader: { backgroundColor: colors.primary, paddingTop: STATUS_BAR_H + 10, paddingBottom: 16, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', fontFamily: 'Montserrat_700Bold' },
    moreBtn: { padding: 4 },
    scroll: { flex: 1 },
    coverWrap: { height: 220, position: 'relative' },
    coverImg: { width: '100%', height: '100%' },
    addPhotoBtn: { position: 'absolute', bottom: 14, right: 14, width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', elevation: 4 },
    form: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: -20, paddingTop: 24, paddingHorizontal: 20, paddingBottom: 30 },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    titleInput: { fontSize: 20, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold', flex: 1, marginRight: 10, paddingVertical: 4 },
    divider: { height: 1, backgroundColor: '#EEEDED', marginVertical: 14 },
    fieldRow: { flexDirection: 'row', alignItems: 'flex-start' },
    fieldLabel: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', width: 100, marginTop: 2 },
    fieldValue: { flex: 1, fontSize: 14, color: colors.primary, fontFamily: 'Roboto_400Regular', paddingVertical: 0 },
    fieldValueText: { flex: 1, fontSize: 14, color: colors.primary, fontFamily: 'Roboto_400Regular' },
    avatarsRow: { flexDirection: 'row' },
    miniAvatar: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: '#fff' },
    categoryChip: { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 },
    categoryChipText: { color: '#fff', fontSize: 12, fontWeight: '600', fontFamily: 'Roboto_500Medium' },
    proBanner: { marginTop: 20, padding: 14, backgroundColor: '#FFF5F0', borderRadius: 12 },
    proText: { fontSize: 12, color: colors.textSecondary, lineHeight: 18, fontFamily: 'Roboto_400Regular' },
    bottomWrap: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 34 : 16, paddingTop: 10, backgroundColor: '#fff' },
    saveBtn: { backgroundColor: colors.text, borderRadius: 30, paddingVertical: 16, alignItems: 'center' },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

/* ── Age Picker ── */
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

/* ── More Menu ── */
const moreS = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20, paddingHorizontal: 24, paddingBottom: Platform.OS === 'ios' ? 34 : 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold' },
    option: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
    optionText: { fontSize: 16, color: colors.text, fontFamily: 'Roboto_400Regular' },
    indicator: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E0E0E0', alignSelf: 'center', marginTop: 12 },
});

/* ── Reminder ── */
const remS = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 20, paddingHorizontal: 24, paddingBottom: Platform.OS === 'ios' ? 34 : 20 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    okText: { fontSize: 16, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold' },
    option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#F5F4F2' },
    optionText: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', flex: 1 },
    radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#E0E0E0', justifyContent: 'center', alignItems: 'center' },
    radioActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    indicator: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E0E0E0', alignSelf: 'center', marginTop: 16 },
});

/* ── Category Picker (Інтереси screen) ── */
const catS = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F8F7F5' },
    orangeHeader: { backgroundColor: colors.primary, paddingTop: STATUS_BAR_H + 10, paddingBottom: 16, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', fontFamily: 'Montserrat_700Bold' },
    body: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, marginTop: 0, paddingTop: 24, paddingHorizontal: 20 },
    subtitle: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', marginBottom: 16 },
    chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    chip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, borderColor: colors.lighterGray, backgroundColor: '#fff' },
    chipActive: { backgroundColor: colors.text, borderColor: colors.text },
    chipText: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', fontWeight: '500' },
    chipTextActive: { color: '#fff' },
    bottomWrap: { paddingHorizontal: 20, paddingBottom: Platform.OS === 'ios' ? 34 : 20, paddingTop: 10, backgroundColor: '#fff' },
    saveBtn: { backgroundColor: colors.text, borderRadius: 30, paddingVertical: 16, alignItems: 'center' },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

export default EventDetailScreen;
