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

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const LANGUAGES = [
    { label: 'Українська', labelEn: 'Ukrainian', flag: '🇺🇦', value: 'uk' },
    { label: 'Англійська', labelEn: 'English', flag: '🇬🇧', value: 'en' },
];

interface ChooseLanguageScreenProps {
    navigation: any;
}

const ChooseLanguageScreen: React.FC<ChooseLanguageScreenProps> = ({ navigation }) => {
    const [selected, setSelected] = useState<'uk' | 'en'>('uk');

    const isUk = selected === 'uk';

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
                <Text style={styles.title}>{isUk ? 'Оберіть мову' : 'Choose the language'}</Text>
                <Text style={styles.subtitle}>
                    {isUk
                        ? 'Оберіть зручну для вас мову відображення інтерфейсу.'
                        : 'Choose the language of communication that is convenient for you.'}
                </Text>

                {/* Language options */}
                <View style={styles.options}>
                    {LANGUAGES.map((lang) => (
                        <TouchableOpacity
                            key={lang.value}
                            style={[styles.option, selected === lang.value && styles.optionActive]}
                            onPress={() => setSelected(lang.value as 'uk' | 'en')}
                            activeOpacity={0.7}
                        >
                            <View style={styles.optionLeft}>
                                <Text style={styles.flag}>{lang.flag}</Text>
                                <Text style={styles.optionLabel}>
                                    {isUk ? lang.label : lang.labelEn}
                                </Text>
                            </View>
                            <View style={[styles.radio, selected === lang.value && styles.radioActive]}>
                                {selected === lang.value && (
                                    <Ionicons name="checkmark" size={14} color="#fff" />
                                )}
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Next Button */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity
                    style={styles.nextBtn}
                    onPress={() => navigation.navigate('ChoosePlan', { language: selected })}
                    activeOpacity={0.85}
                >
                    <Text style={styles.nextBtnText}>{isUk ? 'Далі' : 'Next'}</Text>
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
        marginBottom: 30,
    },
    options: { gap: 10 },
    option: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: 14,
        paddingVertical: 16,
        paddingHorizontal: 18,
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    optionActive: {
        borderColor: 'rgba(255,255,255,0.4)',
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    optionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    flag: { fontSize: 22 },
    optionLabel: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '600',
        fontFamily: 'Montserrat_600SemiBold',
    },
    radio: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioActive: {
        backgroundColor: '#fff',
        borderColor: '#fff',
    },
    bottomWrap: {
        paddingHorizontal: 28,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    nextBtn: {
        backgroundColor: '#000',
        borderRadius: 30,
        paddingVertical: 18,
        alignItems: 'center',
    },
    nextBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default ChooseLanguageScreen;
