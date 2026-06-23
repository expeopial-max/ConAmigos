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
    ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useProfile } from '../../context/ProfileContext';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const CATEGORIES = [
    'Hangout', 'Active Recreation', 'Concert',
    'Nature', 'Party', 'Cultural Event',
];

interface ProfileEditScreenProps {
    navigation: any;
}

const ProfileEditScreen: React.FC<ProfileEditScreenProps> = ({ navigation }) => {
    const { profile, updateProfile, loading } = useProfile();
    const [name, setName] = useState(profile.name);
    const [email, setEmail] = useState(profile.email);
    const [phone, setPhone] = useState(profile.phone);
    const [age, setAge] = useState(profile.age);
    const [city, setCity] = useState(profile.city);
    const [bio, setBio] = useState(profile.bio || '');
    const [interests, setInterests] = useState<string[]>([...profile.interests]);
    const [avatar, setAvatar] = useState(profile.avatar);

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
                setAvatar(result.assets[0].uri);
            }
        } catch (e) {
            Alert.alert('Error', 'Could not select image');
        }
    };
    const [showInterestsPicker, setShowInterestsPicker] = useState(false);

    const toggleInterest = (cat: string) => {
        setInterests(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Error', 'Name cannot be empty');
            return;
        }
        try {
            await updateProfile({ name, email, phone, age, city, bio, interests, avatar });
            Alert.alert('Saved ✓', 'Profile updated');
            navigation.goBack();
        } catch {
            Alert.alert('Error', 'Could not save profile. Check your connection.');
        }
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profile</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
                {/* Avatar */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatarWrap}>
                        <View style={styles.avatarGlow}>
                            <Image source={{ uri: avatar }} style={styles.avatarImg} />
                        </View>
                        <TouchableOpacity style={styles.cameraBtn} onPress={pickAvatar}>
                            <Ionicons name="camera-outline" size={16} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.form}>
                    {/* Name */}
                    <Text style={styles.label}>Name</Text>
                    <View style={styles.inputWrap}>
                        <TextInput style={styles.input} value={name} onChangeText={setName} />
                    </View>

                    {/* Email */}
                    <Text style={styles.label}>Email</Text>
                    <View style={styles.inputWrap}>
                        <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
                    </View>

                    {/* Phone */}
                    <Text style={styles.label}>Phone number</Text>
                    <View style={styles.inputWrap}>
                        <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                    </View>

                    {/* Age */}
                    <Text style={styles.label}>Age</Text>
                    <View style={styles.inputWrap}>
                        <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" />
                    </View>

                    {/* City */}
                    <Text style={styles.label}>City</Text>
                    <View style={styles.inputWrap}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Ionicons name="location" size={16} color={colors.textSecondary} />
                            <TextInput style={[styles.input, { flex: 1 }]} value={city} onChangeText={setCity} />
                        </View>
                    </View>

                    {/* Interests */}
                    <Text style={styles.label}>Interests</Text>
                    <TouchableOpacity style={styles.interestsRow} onPress={() => setShowInterestsPicker(true)} activeOpacity={0.7}>
                        <View style={styles.interestChips}>
                            {interests.map((cat) => (
                                <View key={cat} style={styles.interestChip}>
                                    <Text style={styles.interestChipText}>{cat}</Text>
                                </View>
                            ))}
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                    </TouchableOpacity>

                    {/* Actions */}
                    <View style={styles.actionsRow}>
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.7 }]} onPress={handleSave} activeOpacity={0.85} disabled={loading}>
                            {loading
                                ? <ActivityIndicator color="#fff" />
                                : <Text style={styles.saveBtnText}>Save</Text>
                            }
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Interests Picker Modal */}
            <Modal visible={showInterestsPicker} transparent animationType="slide">
                <View style={intS.root}>
                    <StatusBar barStyle="light-content" />
                    <View style={intS.orangeHeader}>
                        <TouchableOpacity onPress={() => setShowInterestsPicker(false)}>
                            <Ionicons name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={intS.headerTitle}>Interests</Text>
                        <View style={{ width: 24 }} />
                    </View>
                    <View style={intS.body}>
                        <Text style={intS.subtitle}>Choose categories that interest you</Text>
                        <View style={intS.chipsWrap}>
                            {CATEGORIES.map((cat) => (
                                <TouchableOpacity
                                    key={cat}
                                    style={[intS.chip, interests.includes(cat) && intS.chipActive]}
                                    onPress={() => toggleInterest(cat)}
                                    activeOpacity={0.7}
                                >
                                    <Text style={[intS.chipText, interests.includes(cat) && intS.chipTextActive]}>{cat}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                    <View style={intS.bottomWrap}>
                        <TouchableOpacity style={intS.saveBtn} onPress={() => setShowInterestsPicker(false)} activeOpacity={0.85}>
                            <Text style={intS.saveBtnText}>Save Changes</Text>
                        </TouchableOpacity>
                    </View>
                </View>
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
    scroll: { flex: 1 },
    avatarSection: { alignItems: 'center', paddingTop: 24, paddingBottom: 10 },
    avatarWrap: { position: 'relative' },
    avatarGlow: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 3,
        borderColor: colors.primary,
        padding: 3,
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 12,
        elevation: 8,
    },
    avatarImg: { width: '100%', height: '100%', borderRadius: 50 },
    cameraBtn: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    form: { paddingHorizontal: 24, paddingTop: 10 },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        fontFamily: 'Montserrat_600SemiBold',
        marginBottom: 8,
        marginTop: 20,
    },
    inputWrap: {
        borderWidth: 1,
        borderColor: '#E8E8E8',
        borderRadius: 30,
        paddingHorizontal: 18,
        paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    },
    input: {
        fontSize: 15,
        color: colors.text,
        fontFamily: 'Roboto_400Regular',
        padding: 0,
    },
    interestsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 4,
    },
    interestChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, flex: 1 },
    interestChip: {
        backgroundColor: colors.text,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 8,
    },
    interestChipText: { color: '#fff', fontSize: 12, fontWeight: '600', fontFamily: 'Roboto_500Medium' },
    actionsRow: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 30,
        paddingBottom: 20,
    },
    cancelBtn: {
        flex: 1,
        borderWidth: 1.5,
        borderColor: colors.primary,
        borderRadius: 30,
        paddingVertical: 14,
        alignItems: 'center',
    },
    cancelBtnText: { color: colors.primary, fontSize: 15, fontWeight: '600', fontFamily: 'Montserrat_600SemiBold' },
    saveBtn: {
        flex: 1,
        backgroundColor: colors.primary,
        borderRadius: 30,
        paddingVertical: 14,
        alignItems: 'center',
    },
    saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

const intS = StyleSheet.create({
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
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', fontFamily: 'Montserrat_700Bold' },
    body: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 24,
        paddingHorizontal: 20,
    },
    subtitle: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', marginBottom: 16 },
    chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    chip: {
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: colors.lighterGray,
        backgroundColor: '#fff',
    },
    chipActive: { backgroundColor: colors.text, borderColor: colors.text },
    chipText: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', fontWeight: '500' },
    chipTextActive: { color: '#fff' },
    bottomWrap: {
        paddingHorizontal: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        paddingTop: 10,
        backgroundColor: '#fff',
    },
    saveBtn: { backgroundColor: colors.text, borderRadius: 30, paddingVertical: 16, alignItems: 'center' },
    saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

export default ProfileEditScreen;
