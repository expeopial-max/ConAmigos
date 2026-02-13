import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useProfile } from '../../context/ProfileContext';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const CATEGORIES = [
    'Посиденьки',
    'Активний відпочинок',
    'Концерт',
    'На природі',
    'Вечірка',
    'Культурний відпочинок',
];

interface OnboardingInterestsScreenProps {
    navigation: any;
    route: any;
}

const OnboardingInterestsScreen: React.FC<OnboardingInterestsScreenProps> = ({ navigation, route }) => {
    const language = route.params?.language || 'uk';
    const isUk = language === 'uk';
    const { updateProfile } = useProfile();
    const [selected, setSelected] = useState<string[]>([]);

    const toggle = (cat: string) => {
        setSelected(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const handleConfirm = () => {
        if (selected.length > 0) {
            updateProfile({ interests: selected });
        }
        navigation.navigate('LogoSplash');
    };

    const handleSkip = () => {
        navigation.navigate('LogoSplash');
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <LinearGradient
                colors={['#1A0A00', '#3D1800', '#8B3A00', '#D4621A', '#FF7A2E', '#FF8C42']}
                locations={[0, 0.15, 0.35, 0.55, 0.75, 1]}
                style={StyleSheet.absoluteFill}
            />

            {/* Back */}
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={26} color="#fff" />
            </TouchableOpacity>

            {/* Content */}
            <View style={styles.content}>
                <Text style={styles.title}>
                    {isUk ? 'Які події вам цікаві' : 'What events interest you'}
                </Text>
                <Text style={styles.subtitle}>
                    {isUk ? 'Оберіть цікаві вам категорії' : 'Choose categories that interest you'}
                </Text>

                <View style={styles.chipsWrap}>
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.chip, selected.includes(cat) && styles.chipActive]}
                            onPress={() => toggle(cat)}
                            activeOpacity={0.7}
                        >
                            <Text style={[styles.chipText, selected.includes(cat) && styles.chipTextActive]}>
                                {cat}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Buttons */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity
                    style={styles.confirmBtn}
                    onPress={handleConfirm}
                    activeOpacity={0.85}
                >
                    <Text style={styles.confirmBtnText}>
                        {isUk ? 'Підтвердити' : 'Confirm'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.skipBtn}
                    onPress={handleSkip}
                    activeOpacity={0.7}
                >
                    <Text style={styles.skipBtnText}>
                        {isUk ? 'Пропустити' : 'Skip'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1 },
    backBtn: {
        position: 'absolute',
        top: STATUS_BAR_H + 10,
        left: 16,
        zIndex: 10,
        padding: 4,
    },
    content: {
        flex: 1,
        paddingHorizontal: 28,
        paddingTop: STATUS_BAR_H + 60,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#fff',
        fontFamily: 'Montserrat_800ExtraBold',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 15,
        color: 'rgba(255,255,255,0.7)',
        fontFamily: 'Roboto_400Regular',
        lineHeight: 22,
        marginBottom: 24,
    },
    chipsWrap: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    chip: {
        paddingHorizontal: 18,
        paddingVertical: 12,
        borderRadius: 22,
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.4)',
        backgroundColor: 'transparent',
    },
    chipActive: {
        backgroundColor: '#fff',
        borderColor: '#fff',
    },
    chipText: {
        fontSize: 14,
        color: '#fff',
        fontWeight: '500',
        fontFamily: 'Roboto_500Medium',
    },
    chipTextActive: {
        color: '#000',
        fontWeight: '700',
    },
    bottomWrap: {
        paddingHorizontal: 28,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        gap: 10,
    },
    confirmBtn: {
        backgroundColor: '#000',
        borderRadius: 30,
        paddingVertical: 18,
        alignItems: 'center',
    },
    confirmBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Montserrat_700Bold',
    },
    skipBtn: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 30,
        paddingVertical: 18,
        alignItems: 'center',
    },
    skipBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'Montserrat_600SemiBold',
    },
});

export default OnboardingInterestsScreen;
