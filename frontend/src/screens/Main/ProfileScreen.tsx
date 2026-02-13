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
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useProfile } from '../../context/ProfileContext';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const MENU_ITEMS = [
    { icon: 'notifications-outline' as const, label: 'Сповіщення', badge: 3, route: 'Notifications' },
    { icon: 'people-outline' as const, label: 'Мої заходи', route: null },
    { icon: 'pricetags-outline' as const, label: 'Плани підписки', route: null },
    { icon: 'settings-outline' as const, label: 'Налаштування', route: 'Settings' },
    { icon: 'shield-checkmark-outline' as const, label: 'Політика конфіденційності', route: null },
    { icon: 'help-circle-outline' as const, label: 'Допомога та підтримка', route: null },
];

interface ProfileScreenProps {
    navigation: any;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ navigation }) => {
    const { profile, updateProfile } = useProfile();

    const pickAvatar = async () => {
        try {
            const ImagePicker = require('expo-image-picker');
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });
            if (!result.canceled && result.assets[0]) {
                updateProfile({ avatar: result.assets[0].uri });
            }
        } catch (e) {
            Alert.alert('Помилка', 'Не вдалось обрати зображення');
        }
    };

    const handleMenuPress = (route: string | null) => {
        if (route) {
            navigation.navigate(route);
        }
    };

    const handleLogout = () => {
        Alert.alert('Вийти', 'Ви впевнені, що хочете вийти?', [
            { text: 'Ні', style: 'cancel' },
            { text: 'Так', style: 'destructive', onPress: () => navigation.navigate('Welcome') },
        ]);
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Профіль</Text>
                <TouchableOpacity onPress={() => navigation.navigate('ProfileEdit')} style={styles.editBtn}>
                    <Ionicons name="create-outline" size={22} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                {/* Avatar */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatarWrap}>
                        <View style={styles.avatarGlow}>
                            <Image source={{ uri: profile.avatar }} style={styles.avatarImg} />
                        </View>
                        <TouchableOpacity style={styles.cameraBtn} onPress={pickAvatar}>
                            <Ionicons name="camera-outline" size={16} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.userName}>{profile.name}</Text>
                </View>

                {/* Menu */}
                <View style={styles.menuSection}>
                    {MENU_ITEMS.map((item, idx) => (
                        <TouchableOpacity
                            key={idx}
                            style={styles.menuItem}
                            onPress={() => handleMenuPress(item.route)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.menuLeft}>
                                <Ionicons name={item.icon} size={22} color={colors.text} />
                                <Text style={styles.menuLabel}>{item.label}</Text>
                            </View>
                            <View style={styles.menuRight}>
                                {item.badge ? (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{item.badge}</Text>
                                    </View>
                                ) : null}
                                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Logout */}
                <View style={styles.logoutSection}>
                    <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
                        <Text style={styles.logoutText}>Вийти</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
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
    editBtn: { padding: 4 },
    scroll: { flex: 1 },
    avatarSection: { alignItems: 'center', paddingTop: 30, paddingBottom: 20 },
    avatarWrap: { position: 'relative', marginBottom: 12 },
    avatarGlow: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: colors.primary,
        padding: 3,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 12,
        elevation: 8,
    },
    avatarImg: { width: '100%', height: '100%', borderRadius: 56 },
    cameraBtn: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    userName: {
        fontSize: 20,
        fontWeight: '700',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
    },
    menuSection: { paddingHorizontal: 20, paddingTop: 10 },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#F5F4F2',
    },
    menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    menuLabel: { fontSize: 15, color: colors.text, fontFamily: 'Roboto_400Regular' },
    menuRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    badge: {
        backgroundColor: colors.primary,
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        paddingHorizontal: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeText: { color: '#fff', fontSize: 11, fontWeight: '700', fontFamily: 'Roboto_700Bold' },
    logoutSection: { paddingHorizontal: 20, paddingTop: 30, paddingBottom: 40 },
    logoutBtn: {
        borderWidth: 1.5,
        borderColor: colors.primary,
        borderRadius: 30,
        paddingVertical: 14,
        alignItems: 'center',
    },
    logoutText: {
        color: colors.primary,
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Montserrat_600SemiBold',
    },
});

export default ProfileScreen;
