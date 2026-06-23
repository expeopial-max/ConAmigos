import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    StatusBar,
    Platform,
    Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import {
    apiGetPlans,
    apiGetMySubscription,
    apiCreateSubscription,
    apiMockActivateSubscription,
    apiCancelSubscription,
    getToken,
} from '../../services/api';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

interface Plan {
    id: string;
    name: string;
    nameEn: string;
    description: string;
    price: number;
    durationDays: number;
    features: string[];
    isFeatured: boolean;
}

interface Subscription {
    _id: string;
    plan: string;
    status: string;
    isMock: boolean;
    startedAt: string | null;
    expiresAt: string | null;
    amount: number;
}

interface ScreenProps {
    navigation: any;
}

const SubscriptionScreen: React.FC<ScreenProps> = ({ navigation }) => {
    const [plans, setPlans] = useState<Plan[]>([]);
    const [currentSub, setCurrentSub] = useState<Subscription | null>(null);
    const [userPlan, setUserPlan] = useState<{ plan: string; status: string } | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            // Плани завантажуємо завжди (публічний endpoint)
            const plansData = await apiGetPlans();
            setPlans(plansData);
        } catch (_) {}

        // Підписку — тільки якщо є токен
        if (getToken()) {
            try {
                const subData = await apiGetMySubscription();
                setCurrentSub(subData.subscription);
                setUserPlan(subData.userPlan);
                setSelectedPlanId(subData.userPlan?.plan || 'free');
            } catch (_) {}
        }

        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleSubscribe = async (planId: string) => {
        if (!getToken()) {
            Alert.alert(
                'Login Required',
                'Please log in or register to subscribe.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Log in', onPress: () => navigation.navigate('Login') },
                ]
            );
            return;
        }

        const plan = plans.find(p => p.id === planId);
        if (!plan) return;

        if (plan.price === 0) {
            Alert.alert('Free Plan', 'You already have access to the basic plan.');
            return;
        }

        setActionLoading(true);
        setSelectedPlanId(planId);
        try {
            const result = await apiCreateSubscription(planId);

            if (result.isMock) {
                // Mock-режим: активуємо одразу
                await apiMockActivateSubscription(planId);
                Alert.alert('Activated', 'Subscription activated (mock mode)', [
                    { text: 'OK', onPress: load },
                ]);
            } else if (result.paymentUrl) {
                await Linking.openURL(result.paymentUrl);
                Alert.alert(
                    'Payment',
                    'After payment, return to the app and press "Refresh status".',
                    [
                        { text: 'Refresh status', onPress: load },
                        { text: 'Later', style: 'cancel' },
                    ]
                );
            }
        } catch (e: any) {
            Alert.alert('Error', e.message || 'Could not create payment');
        } finally {
            setActionLoading(false);
            setSelectedPlanId(null);
        }
    };

    const handleCancel = () => {
        Alert.alert(
            'Cancel subscription?',
            'Access will remain until the end of the paid period.',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, cancel',
                    style: 'destructive',
                    onPress: async () => {
                        setActionLoading(true);
                        try {
                            await apiCancelSubscription();
                            Alert.alert('Cancelled', 'Subscription cancelled', [{ text: 'OK', onPress: load }]);
                        } catch (e: any) {
                            Alert.alert('Error', e.message);
                        } finally {
                            setActionLoading(false);
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' });
    };

    const isActivePlan = (planId: string) =>
        currentSub?.status === 'active' && currentSub?.plan === planId;

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Subscription Plans</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

                {/* Active subscription banner */}
                {currentSub?.status === 'active' && (
                    <View style={styles.activeBanner}>
                        <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.activePlanName}>
                                Active plan: {plans.find(p => p.id === currentSub.plan)?.nameEn || plans.find(p => p.id === currentSub.plan)?.name || currentSub.plan}
                            </Text>
                            <Text style={styles.activeExpiry}>
                                {currentSub.expiresAt
                                    ? `Valid until ${formatDate(currentSub.expiresAt)}`
                                    : 'Unlimited'}
                                {currentSub.isMock ? '  [DEV/mock]' : ''}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={handleCancel} disabled={actionLoading}>
                            <Text style={styles.cancelLink}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Plans */}
                <Text style={styles.sectionTitle}>Available Plans</Text>

                {plans.map(plan => {
                    const active = isActivePlan(plan.id);
                    const isCurrent = userPlan?.plan === plan.id;
                    return (
                        <View
                            key={plan.id}
                            style={[
                                styles.planCard,
                                plan.isFeatured && styles.planCardFeatured,
                                active && styles.planCardActive,
                            ]}
                        >
                            {plan.isFeatured && (
                                <View style={styles.featuredBadge}>
                                    <Text style={styles.featuredBadgeText}>POPULAR</Text>
                                </View>
                            )}

                            <View style={styles.planHeader}>
                                <View style={styles.planInfo}>
                                    <Text style={styles.planName}>{plan.nameEn || plan.name}</Text>
                                    <Text style={styles.planDesc}>{plan.description}</Text>
                                </View>
                                <View style={styles.priceBlock}>
                                    {plan.price === 0 ? (
                                        <Text style={styles.priceFree}>Free</Text>
                                    ) : (
                                        <>
                                            <Text style={styles.price}>{plan.price}</Text>
                                            <Text style={styles.priceCurrency}>UAH</Text>
                                        </>
                                    )}
                                    {plan.durationDays > 0 && (
                                        <Text style={styles.pricePeriod}>/{plan.durationDays} days</Text>
                                    )}
                                </View>
                            </View>

                            <View style={styles.featuresList}>
                                {plan.features.map((f, i) => (
                                    <View key={i} style={styles.featureRow}>
                                        <Ionicons name="checkmark-circle-outline" size={16} color={colors.primary} />
                                        <Text style={styles.featureText}>{f}</Text>
                                    </View>
                                ))}
                            </View>

                            {active ? (
                                <View style={styles.activePill}>
                                    <Ionicons name="checkmark" size={14} color="#fff" />
                                    <Text style={styles.activePillText}>Active</Text>
                                </View>
                            ) : (
                                <TouchableOpacity
                                    style={[styles.subscribeBtn, plan.price === 0 && styles.subscribeBtnFree]}
                                    onPress={() => handleSubscribe(plan.id)}
                                    disabled={actionLoading || active}
                                    activeOpacity={0.8}
                                >
                                    {actionLoading && selectedPlanId === plan.id ? (
                                        <ActivityIndicator size="small" color="#fff" />
                                    ) : (
                                        <Text style={styles.subscribeBtnText}>
                                            {plan.price === 0 ? 'Basic Plan' : 'Subscribe'}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
                    );
                })}

                {/* Dev note */}
                <View style={styles.devNote}>
                    <Ionicons name="information-circle-outline" size={16} color="#888" />
                    <Text style={styles.devNoteText}>
                        Mock payment mode is currently active. Real Monobank integration is enabled after obtaining a merchant token.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F8F7F5' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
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
    content: { padding: 20, paddingBottom: 40 },

    activeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E8F5E9',
        borderRadius: 12,
        padding: 14,
        marginBottom: 20,
        gap: 10,
        borderWidth: 1,
        borderColor: '#C8E6C9',
    },
    activePlanName: { fontSize: 14, fontWeight: '700', color: '#2E7D32', fontFamily: 'Montserrat_700Bold' },
    activeExpiry: { fontSize: 12, color: '#4CAF50', marginTop: 2, fontFamily: 'Roboto_400Regular' },
    cancelLink: { fontSize: 12, color: '#E53935', fontWeight: '600', fontFamily: 'Roboto_400Regular' },

    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A1A',
        fontFamily: 'Montserrat_700Bold',
        marginBottom: 14,
    },

    planCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 18,
        marginBottom: 16,
        borderWidth: 1.5,
        borderColor: '#EBEBEB',
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    planCardFeatured: {
        borderColor: colors.primary,
        borderWidth: 2,
    },
    planCardActive: {
        borderColor: '#4CAF50',
        borderWidth: 2,
    },
    featuredBadge: {
        alignSelf: 'flex-start',
        backgroundColor: colors.primary,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 3,
        marginBottom: 10,
    },
    featuredBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },

    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 14,
    },
    planInfo: { flex: 1, paddingRight: 12 },
    planName: { fontSize: 15, fontWeight: '700', color: '#1A1A1A', fontFamily: 'Montserrat_700Bold' },
    planDesc: { fontSize: 12, color: '#888', marginTop: 3, fontFamily: 'Roboto_400Regular' },
    priceBlock: { alignItems: 'flex-end', minWidth: 72 },
    price: { fontSize: 24, fontWeight: '700', color: colors.primary, fontFamily: 'Montserrat_700Bold', lineHeight: 26 },
    priceCurrency: { fontSize: 12, fontWeight: '600', color: colors.primary, fontFamily: 'Montserrat_600SemiBold' },
    priceFree: { fontSize: 14, fontWeight: '700', color: '#4CAF50', fontFamily: 'Montserrat_700Bold' },
    pricePeriod: { fontSize: 11, color: '#999', fontFamily: 'Roboto_400Regular', textAlign: 'right' },

    featuresList: { gap: 8, marginBottom: 16 },
    featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    featureText: { fontSize: 13, color: '#444', fontFamily: 'Roboto_400Regular', flex: 1 },

    subscribeBtn: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingVertical: 13,
        alignItems: 'center',
    },
    subscribeBtnFree: { backgroundColor: '#9E9E9E' },
    subscribeBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },

    activePill: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#4CAF50',
        borderRadius: 12,
        paddingVertical: 10,
        gap: 6,
    },
    activePillText: { color: '#fff', fontWeight: '700', fontSize: 14, fontFamily: 'Montserrat_700Bold' },

    devNote: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginTop: 8,
        backgroundColor: '#FFF9E6',
        borderRadius: 10,
        padding: 12,
        borderWidth: 1,
        borderColor: '#FFE082',
    },
    devNoteText: { fontSize: 12, color: '#888', flex: 1, fontFamily: 'Roboto_400Regular', lineHeight: 18 },
});

export default SubscriptionScreen;
