import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    StatusBar,
    Platform,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiGetPlans } from '../../services/api';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

interface Plan {
    id: string;
    name: string;
    nameEn: string;
    price: number;
    durationDays: number;
    features: string[];
    isFeatured: boolean;
}

interface ChoosePlanScreenProps {
    navigation: any;
    route: any;
}

const ChoosePlanScreen: React.FC<ChoosePlanScreenProps> = ({ navigation, route }) => {
    const language = route.params?.language || 'en';
    const isUk = language === 'uk';

    const [plans, setPlans] = useState<Plan[]>([]);
    const [selected, setSelected] = useState<string>('free');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        apiGetPlans()
            .then(setPlans)
            .catch(() => {
                setPlans([
                    { id: 'pro_monthly', name: 'Pro (місяць)', nameEn: 'Pro Monthly', price: 425, durationDays: 30, features: [], isFeatured: true },
                    { id: 'free', name: 'Безкоштовний', nameEn: 'Free', price: 0, durationDays: 0, features: [], isFeatured: false },
                ]);
            })
            .finally(() => setLoading(false));
    }, []);

    const handleChoose = async () => {
        // Зберігаємо вибраний план — він буде активований після реєстрації (LogoSplash)
        await AsyncStorage.setItem('pending_plan_id', selected);
        navigation.navigate('OnboardingName', { language });
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <LinearGradient
                colors={['#1A0A00', '#3D1800', '#8B3A00', '#D4621A', '#FF7A2E', '#FF8C42']}
                locations={[0, 0.15, 0.35, 0.55, 0.75, 1]}
                style={StyleSheet.absoluteFill}
            />

            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                <Ionicons name="chevron-back" size={26} color="#fff" />
            </TouchableOpacity>

            <View style={styles.content}>
                <Text style={styles.title}>{isUk ? 'Обери свій план' : 'Choose your plan'}</Text>
                <Text style={styles.subtitle}>
                    {isUk
                        ? 'Щоб завершити процес реєстрації, будь ласка, оберіть свій план.'
                        : 'To complete the registration process, please choose your plan.'}
                </Text>

                {loading ? (
                    <View style={styles.loaderWrap}>
                        <ActivityIndicator color="#fff" />
                    </View>
                ) : (
                    <View style={styles.planCard}>
                        {plans.map((plan, idx) => (
                            <TouchableOpacity
                                key={plan.id}
                                style={[styles.planRow, idx < plans.length - 1 && styles.planRowBorder]}
                                onPress={() => setSelected(plan.id)}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.radio, selected === plan.id && styles.radioActive]}>
                                    {selected === plan.id && <Ionicons name="checkmark" size={14} color="#fff" />}
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.planName}>
                                        {isUk ? plan.name : (plan.nameEn || plan.name)}
                                    </Text>
                                    {plan.price > 0 && (
                                        <Text style={styles.planPrice}>
                                            {plan.price} UAH / {plan.durationDays} {isUk ? 'днів' : 'days'}
                                        </Text>
                                    )}
                                </View>
                                {plan.isFeatured && (
                                    <View style={styles.featuredPill}>
                                        <Text style={styles.featuredPillText}>
                                            {isUk ? 'Популярний' : 'Popular'}
                                        </Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.bottomWrap}>
                <TouchableOpacity
                    style={styles.nextBtn}
                    onPress={handleChoose}
                    activeOpacity={0.85}
                    disabled={loading}
                >
                    <Text style={styles.nextBtnText}>{isUk ? 'Обрати' : 'Choose'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1 },
    backBtn: { position: 'absolute', top: STATUS_BAR_H + 10, left: 16, zIndex: 10, padding: 4 },
    content: { flex: 1, paddingHorizontal: 28, paddingTop: STATUS_BAR_H + 60 },
    title: { fontSize: 28, fontWeight: '800', color: '#fff', fontFamily: 'Montserrat_800ExtraBold', marginBottom: 12 },
    subtitle: { fontSize: 15, color: 'rgba(255,255,255,0.7)', fontFamily: 'Roboto_400Regular', lineHeight: 22, marginBottom: 30 },
    loaderWrap: { height: 80, justifyContent: 'center', alignItems: 'center' },
    planCard: { backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16, overflow: 'hidden' },
    planRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18, gap: 14 },
    planRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.15)' },
    planName: { fontSize: 16, fontWeight: '600', color: '#fff', fontFamily: 'Montserrat_600SemiBold' },
    planPrice: { fontSize: 13, color: 'rgba(255,255,255,0.6)', fontFamily: 'Roboto_400Regular', marginTop: 2 },
    radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)', justifyContent: 'center', alignItems: 'center' },
    radioActive: { backgroundColor: '#4A90D9', borderColor: '#4A90D9' },
    featuredPill: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
    featuredPillText: { color: '#fff', fontSize: 11, fontWeight: '600', fontFamily: 'Montserrat_600SemiBold' },
    bottomWrap: { paddingHorizontal: 28, paddingBottom: Platform.OS === 'ios' ? 40 : 24 },
    nextBtn: { backgroundColor: '#000', borderRadius: 30, paddingVertical: 18, alignItems: 'center' },
    nextBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

export default ChoosePlanScreen;
