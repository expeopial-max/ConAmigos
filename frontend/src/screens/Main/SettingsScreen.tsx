import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    Platform,
    Switch,
    Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useProfile } from '../../context/ProfileContext';
import { t, Lang } from '../../i18n/translations';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

interface SettingsScreenProps {
    navigation: any;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
    const { profile, updateProfile } = useProfile();
    const lang = (profile.language as Lang) || 'en';
    const tr = t(lang);

    const [notifications, setNotifications] = useState(profile.notificationsEnabled ?? true);
    const [calendarSync, setCalendarSync] = useState(true);
    const [showLanguagePicker, setShowLanguagePicker] = useState(false);

    const LANGUAGES = [
        { label: tr.ukrainian, value: 'uk' },
        { label: tr.english, value: 'en' },
    ];

    const handleLanguageChange = async (value: 'uk' | 'en') => {
        setShowLanguagePicker(false);
        await updateProfile({ language: value });
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{tr.settings}</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.body}>
                {/* Notifications */}
                <View style={styles.settingRow}>
                    <Text style={styles.settingLabel}>{tr.notifications}</Text>
                    <Switch
                        value={notifications}
                        onValueChange={(v) => { setNotifications(v); updateProfile({ notificationsEnabled: v }); }}
                        trackColor={{ false: '#E0E0E0', true: colors.primary }}
                        thumbColor="#fff"
                    />
                </View>
                <View style={styles.divider} />

                {/* Calendar Sync */}
                <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
                    <Text style={styles.settingLabel}>{tr.calendarSync}</Text>
                    <View style={styles.settingRight}>
                        <Text style={styles.settingValue}>{calendarSync ? tr.enabled : tr.disabled}</Text>
                        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                    </View>
                </TouchableOpacity>
                <View style={styles.divider} />

                {/* Language */}
                <TouchableOpacity style={styles.settingRow} onPress={() => setShowLanguagePicker(true)} activeOpacity={0.7}>
                    <Text style={styles.settingLabel}>{tr.language}</Text>
                    <View style={styles.settingRight}>
                        <Text style={styles.settingValue}>{tr.languageName}</Text>
                        <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                    </View>
                </TouchableOpacity>
                <View style={styles.divider} />

                {/* Change Password */}
                <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
                    <Text style={styles.settingLabel}>{tr.changePassword}</Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
                </TouchableOpacity>
                <View style={styles.divider} />

                {/* Logout */}
                <TouchableOpacity
                    style={styles.settingRow}
                    activeOpacity={0.7}
                    onPress={async () => {
                        const { removeToken } = require('../../services/api');
                        await removeToken();
                        navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });
                    }}
                >
                    <Text style={[styles.settingLabel, { color: colors.primary, fontWeight: '600' }]}>{tr.logOut}</Text>
                    <Ionicons name="log-out-outline" size={20} color={colors.primary} />
                </TouchableOpacity>
                <View style={styles.divider} />
            </View>

            {/* Language Picker Modal */}
            <Modal visible={showLanguagePicker} transparent animationType="slide">
                <TouchableOpacity style={langS.overlay} activeOpacity={1} onPress={() => setShowLanguagePicker(false)}>
                    <View style={langS.sheet}>
                        <View style={langS.header}>
                            <Text style={langS.sheetTitle}>{tr.language}</Text>
                            <TouchableOpacity onPress={() => setShowLanguagePicker(false)}>
                                <Ionicons name="close" size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                        {LANGUAGES.map((item) => (
                            <TouchableOpacity
                                key={item.value}
                                style={langS.option}
                                onPress={() => handleLanguageChange(item.value as 'uk' | 'en')}
                            >
                                <Text style={[langS.optionText, lang === item.value && langS.optionTextActive]}>{item.label}</Text>
                                <View style={[langS.radio, lang === item.value && langS.radioActive]}>
                                    {lang === item.value && <Ionicons name="checkmark" size={14} color="#fff" />}
                                </View>
                            </TouchableOpacity>
                        ))}
                        <View style={langS.indicator} />
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#fff' },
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
    body: { paddingHorizontal: 20, paddingTop: 10 },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
    },
    settingLabel: { fontSize: 15, color: colors.text, fontFamily: 'Roboto_400Regular', flex: 1, marginRight: 12 },
    settingRight: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
    settingValue: { fontSize: 14, fontWeight: '600', color: colors.text, fontFamily: 'Montserrat_600SemiBold' },
    divider: { height: 1, backgroundColor: '#F5F4F2' },
});

const langS = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
    sheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 20,
        paddingHorizontal: 24,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    sheetTitle: { fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold' },
    option: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F4F2',
    },
    optionText: { fontSize: 15, color: colors.text, fontFamily: 'Roboto_400Regular' },
    optionTextActive: { color: colors.primary, fontWeight: '600' },
    radio: {
        width: 26,
        height: 26,
        borderRadius: 13,
        borderWidth: 2,
        borderColor: '#E0E0E0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    indicator: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E0E0E0', alignSelf: 'center', marginTop: 16 },
});

export default SettingsScreen;
