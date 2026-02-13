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

interface ChoosePlanScreenProps {
    navigation: any;
    route: any;
}

const ChoosePlanScreen: React.FC<ChoosePlanScreenProps> = ({ navigation, route }) => {
    const language = route.params?.language || 'uk';
    const isUk = language === 'uk';
    const [selected, setSelected] = useState<'free' | 'pro'>('free');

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
                <Text style={styles.title}>{isUk ? 'Обери свій план' : 'Choose your plan'}</Text>
                <Text style={styles.subtitle}>
                    {isUk
                        ? 'Щоб завершити процес реєстрації, будь ласка, оберіть свій план.'
                        : 'To complete the registration process, please choose your plan.'}
                </Text>

                {/* Plan options */}
                <View style={styles.planCard}>
                    {/* Pro */}
                    <TouchableOpacity
                        style={[styles.planRow, styles.planRowBorder]}
                        onPress={() => setSelected('pro')}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.radio, selected === 'pro' && styles.radioActive]}>
                            {selected === 'pro' && <Ionicons name="checkmark" size={14} color="#fff" />}
                        </View>
                        <View>
                            <Text style={styles.planName}>Pro</Text>
                            <Text style={styles.planPrice}>425 UAH / month</Text>
                        </View>
                    </TouchableOpacity>

                    {/* Free */}
                    <TouchableOpacity
                        style={styles.planRow}
                        onPress={() => setSelected('free')}
                        activeOpacity={0.7}
                    >
                        <View style={[styles.radio, selected === 'free' && styles.radioActive]}>
                            {selected === 'free' && <Ionicons name="checkmark" size={14} color="#fff" />}
                        </View>
                        <Text style={styles.planName}>Free</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Next Button */}
            <View style={styles.bottomWrap}>
                <TouchableOpacity
                    style={styles.nextBtn}
                    onPress={() => navigation.navigate('OnboardingName', { language })}
                    activeOpacity={0.85}
                >
                    <Text style={styles.nextBtnText}>{isUk ? 'Обрати' : 'Choose'}</Text>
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
    planCard: {
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: 16,
        overflow: 'hidden',
    },
    planRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 18,
        gap: 14,
    },
    planRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.15)',
    },
    planName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        fontFamily: 'Montserrat_600SemiBold',
    },
    planPrice: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.6)',
        fontFamily: 'Roboto_400Regular',
        marginTop: 2,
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
        backgroundColor: '#4A90D9',
        borderColor: '#4A90D9',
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

export default ChoosePlanScreen;
