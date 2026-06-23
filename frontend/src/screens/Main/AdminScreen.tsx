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
    RefreshControl,
    TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { getToken } from '../../services/api';
import Constants from 'expo-constants';

let ADMIN_HOST = '192.168.0.104';
if (__DEV__) {
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) ADMIN_HOST = hostUri.split(':')[0];
}
const ADMIN_BASE = `http://${ADMIN_HOST}:5000/api/admin`;

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

// ─── API helpers (використовуємо напряму щоб не засмічувати api.ts admin-ендпоінтами)
const adminRequest = async (method: string, path: string, body?: object) => {
    const token = getToken();
    const res = await fetch(`${ADMIN_BASE}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'x-auth-token': token } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.msg || 'Request error');
    return data;
};

// ─── Types
interface SubUser { _id: string; name: string; email: string; avatar?: string }
interface Subscription {
    _id: string;
    user: SubUser;
    plan: string;
    status: 'pending' | 'active' | 'expired' | 'cancelled' | 'failed';
    isMock: boolean;
    amount: number;
    startedAt: string | null;
    expiresAt: string | null;
    createdAt: string;
}
interface Stats {
    users: { total: number; banned: number };
    events: { total: number; active: number; cancelled: number };
    subscriptions: { active: number; revenueUAH: string };
}

const STATUS_COLORS: Record<string, string> = {
    active:    '#4CAF50',
    pending:   '#FF9800',
    expired:   '#9E9E9E',
    cancelled: '#F44336',
    failed:    '#E91E63',
};

const PLAN_LABELS: Record<string, string> = {
    free:        'Free',
    pro_monthly: 'Pro / month',
    pro_yearly:  'Pro / year',
};

const STATUSES = ['active', 'cancelled', 'expired', 'failed', 'pending'] as const;

interface Props { navigation: any }

export default function AdminScreen({ navigation }: Props) {
    const [tab, setTab] = useState<'stats' | 'subs'>('stats');
    const [stats, setStats] = useState<Stats | null>(null);
    const [subs, setSubs] = useState<Subscription[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [actionId, setActionId] = useState<string | null>(null);

    const loadStats = useCallback(async () => {
        const data = await adminRequest('GET', '/stats');
        setStats(data);
    }, []);

    const loadSubs = useCallback(async (q = search, status = filterStatus) => {
        const params = new URLSearchParams({ limit: '30' });
        if (q) params.set('q', q);
        if (status) params.set('status', status);
        const data = await adminRequest('GET', `/subscriptions?${params}`);
        setSubs(data.subscriptions);
        setTotal(data.total);
    }, [search, filterStatus]);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            await Promise.all([loadStats(), loadSubs()]);
        } catch (e: any) {
            Alert.alert('Error', e.message);
        } finally {
            setLoading(false);
        }
    }, [loadStats, loadSubs]);

    useEffect(() => { load(); }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        try { await load(); } finally { setRefreshing(false); }
    };

    const changeStatus = (sub: Subscription) => {
        Alert.alert(
            `${sub.user.name}`,
            `Current status: ${sub.status}\nPlan: ${PLAN_LABELS[sub.plan] || sub.plan}\n\nSelect new status:`,
            [
                ...STATUSES.filter(s => s !== sub.status).map(s => ({
                    text: s.toUpperCase(),
                    onPress: () => applyStatus(sub._id, s),
                })),
                { text: 'Cancel', style: 'cancel' as const },
            ]
        );
    };

    const applyStatus = async (id: string, status: string) => {
        setActionId(id);
        try {
            await adminRequest('PUT', `/subscriptions/${id}/status`, { status });
            await loadSubs();
            await loadStats();
        } catch (e: any) {
            Alert.alert('Error', e.message);
        } finally {
            setActionId(null);
        }
    };

    const formatDate = (iso: string | null) => {
        if (!iso) return '—';
        return new Date(iso).toLocaleDateString('en-US', { day: '2-digit', month: '2-digit', year: '2-digit' });
    };

    if (loading) return (
        <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
        </View>
    );

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Admin Panel</Text>
                <View style={{ width: 32 }} />
            </View>

            {/* Tabs */}
            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, tab === 'stats' && styles.tabActive]}
                    onPress={() => setTab('stats')}
                >
                    <Text style={[styles.tabText, tab === 'stats' && styles.tabTextActive]}>Statistics</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, tab === 'subs' && styles.tabActive]}
                    onPress={() => setTab('subs')}
                >
                    <Text style={[styles.tabText, tab === 'subs' && styles.tabTextActive]}>
                        Subscriptions {total > 0 ? `(${total})` : ''}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.scroll}
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {/* ── STATS TAB ── */}
                {tab === 'stats' && stats && (
                    <>
                        <Text style={styles.sectionTitle}>Platform Overview</Text>

                        <View style={styles.statsGrid}>
                            <View style={[styles.statCard, { borderColor: '#4CAF50' }]}>
                                <Text style={styles.statValue}>{stats.subscriptions.active}</Text>
                                <Text style={styles.statLabel}>Active subscriptions</Text>
                            </View>
                            <View style={[styles.statCard, { borderColor: colors.primary }]}>
                                <Text style={styles.statValue}>{stats.subscriptions.revenueUAH} ₴</Text>
                                <Text style={styles.statLabel}>Revenue (active)</Text>
                            </View>
                            <View style={[styles.statCard, { borderColor: '#2196F3' }]}>
                                <Text style={styles.statValue}>{stats.users.total}</Text>
                                <Text style={styles.statLabel}>Users</Text>
                            </View>
                            <View style={[styles.statCard, { borderColor: '#FF9800' }]}>
                                <Text style={styles.statValue}>{stats.events.active}</Text>
                                <Text style={styles.statLabel}>Active events</Text>
                            </View>
                            <View style={[styles.statCard, { borderColor: '#F44336' }]}>
                                <Text style={styles.statValue}>{stats.users.banned}</Text>
                                <Text style={styles.statLabel}>Banned</Text>
                            </View>
                            <View style={[styles.statCard, { borderColor: '#9E9E9E' }]}>
                                <Text style={styles.statValue}>{stats.events.cancelled}</Text>
                                <Text style={styles.statLabel}>Cancelled events</Text>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.viewSubsBtn} onPress={() => setTab('subs')}>
                            <Ionicons name="card-outline" size={18} color="#fff" />
                            <Text style={styles.viewSubsBtnText}>View subscriptions</Text>
                        </TouchableOpacity>
                    </>
                )}

                {/* ── SUBSCRIPTIONS TAB ── */}
                {tab === 'subs' && (
                    <>
                        {/* Search + filter */}
                        <View style={styles.searchRow}>
                            <View style={styles.searchBox}>
                                <Ionicons name="search-outline" size={16} color="#999" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search by email or name..."
                                    placeholderTextColor="#999"
                                    value={search}
                                    onChangeText={setSearch}
                                    onSubmitEditing={() => loadSubs(search, filterStatus)}
                                    returnKeyType="search"
                                />
                                {search.length > 0 && (
                                    <TouchableOpacity onPress={() => { setSearch(''); loadSubs('', filterStatus); }}>
                                        <Ionicons name="close-circle" size={16} color="#ccc" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {/* Status filter chips */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
                            {(['', 'active', 'pending', 'cancelled', 'expired', 'failed'] as const).map(s => (
                                <TouchableOpacity
                                    key={s || 'all'}
                                    style={[styles.filterChip, filterStatus === s && styles.filterChipActive]}
                                    onPress={() => { setFilterStatus(s); loadSubs(search, s); }}
                                >
                                    <Text style={[styles.filterChipText, filterStatus === s && styles.filterChipTextActive]}>
                                        {s === '' ? 'All' : s}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* List */}
                        {subs.length === 0 ? (
                            <View style={styles.empty}>
                                <Ionicons name="card-outline" size={40} color="#ccc" />
                                <Text style={styles.emptyText}>No subscriptions found</Text>
                            </View>
                        ) : (
                            subs.map(sub => (
                                <View key={sub._id} style={styles.subCard}>
                                    {/* User info */}
                                    <View style={styles.subHeader}>
                                        <View style={styles.avatar}>
                                            <Text style={styles.avatarText}>
                                                {sub.user.name?.charAt(0)?.toUpperCase() || '?'}
                                            </Text>
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            <Text style={styles.userName}>{sub.user.name}</Text>
                                            <Text style={styles.userEmail}>{sub.user.email}</Text>
                                        </View>
                                        <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[sub.status] || '#999' }]}>
                                            <Text style={styles.statusText}>{sub.status}</Text>
                                        </View>
                                    </View>

                                    {/* Sub details */}
                                    <View style={styles.subDetails}>
                                        <View style={styles.subDetail}>
                                            <Text style={styles.subDetailLabel}>Plan</Text>
                                            <Text style={styles.subDetailValue}>{PLAN_LABELS[sub.plan] || sub.plan}</Text>
                                        </View>
                                        <View style={styles.subDetail}>
                                            <Text style={styles.subDetailLabel}>Amount</Text>
                                            <Text style={styles.subDetailValue}>{(sub.amount / 100).toFixed(0)} ₴</Text>
                                        </View>
                                        <View style={styles.subDetail}>
                                            <Text style={styles.subDetailLabel}>Active since</Text>
                                            <Text style={styles.subDetailValue}>{formatDate(sub.startedAt)}</Text>
                                        </View>
                                        <View style={styles.subDetail}>
                                            <Text style={styles.subDetailLabel}>Until</Text>
                                            <Text style={styles.subDetailValue}>{formatDate(sub.expiresAt)}</Text>
                                        </View>
                                    </View>

                                    {sub.isMock && (
                                        <Text style={styles.mockTag}>mock / test</Text>
                                    )}

                                    {/* Action button */}
                                    <TouchableOpacity
                                        style={styles.changeBtn}
                                        onPress={() => changeStatus(sub)}
                                        disabled={actionId === sub._id}
                                    >
                                        {actionId === sub._id ? (
                                            <ActivityIndicator size="small" color={colors.primary} />
                                        ) : (
                                            <>
                                                <Ionicons name="swap-horizontal-outline" size={14} color={colors.primary} />
                                                <Text style={styles.changeBtnText}>Change status</Text>
                                            </>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            ))
                        )}
                    </>
                )}
            </ScrollView>
        </View>
    );
}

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

    tabs: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#EBEBEB' },
    tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
    tabActive: { borderBottomWidth: 2, borderBottomColor: colors.primary },
    tabText: { fontSize: 14, color: '#999', fontFamily: 'Roboto_400Regular' },
    tabTextActive: { color: colors.primary, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },

    scroll: { flex: 1 },
    content: { padding: 16, paddingBottom: 40 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A1A', fontFamily: 'Montserrat_700Bold', marginBottom: 14 },

    // Stats
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 },
    statCard: {
        width: '47%',
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 16,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    statValue: { fontSize: 26, fontWeight: '700', color: '#1A1A1A', fontFamily: 'Montserrat_700Bold' },
    statLabel: { fontSize: 12, color: '#888', marginTop: 4, fontFamily: 'Roboto_400Regular' },
    viewSubsBtn: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingVertical: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    viewSubsBtnText: { color: '#fff', fontWeight: '700', fontSize: 15, fontFamily: 'Montserrat_700Bold' },

    // Search
    searchRow: { marginBottom: 10 },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        gap: 8,
        borderWidth: 1,
        borderColor: '#EBEBEB',
    },
    searchInput: { flex: 1, fontSize: 14, color: '#333', fontFamily: 'Roboto_400Regular', padding: 0 },

    // Filter chips
    filterRow: { marginBottom: 12 },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#DEDEDE',
        marginRight: 8,
        backgroundColor: '#fff',
    },
    filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    filterChipText: { fontSize: 13, color: '#666', fontFamily: 'Roboto_400Regular' },
    filterChipTextActive: { color: '#fff', fontWeight: '600' },

    // Sub card
    subCard: {
        backgroundColor: '#fff',
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#EBEBEB',
        shadowColor: '#000',
        shadowOpacity: 0.03,
        shadowRadius: 6,
        elevation: 1,
    },
    subHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    avatar: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: { color: '#fff', fontWeight: '700', fontSize: 16, fontFamily: 'Montserrat_700Bold' },
    userName: { fontSize: 14, fontWeight: '700', color: '#1A1A1A', fontFamily: 'Montserrat_700Bold' },
    userEmail: { fontSize: 12, color: '#888', fontFamily: 'Roboto_400Regular' },
    statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
    statusText: { color: '#fff', fontSize: 11, fontWeight: '700', fontFamily: 'Roboto_400Regular' },

    subDetails: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
    subDetail: {
        backgroundColor: '#F8F7F5',
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        minWidth: '45%',
    },
    subDetailLabel: { fontSize: 10, color: '#999', fontFamily: 'Roboto_400Regular', marginBottom: 2 },
    subDetailValue: { fontSize: 13, fontWeight: '600', color: '#333', fontFamily: 'Montserrat_600SemiBold' },

    mockTag: { fontSize: 11, color: '#FF9800', marginBottom: 8, fontFamily: 'Roboto_400Regular' },

    changeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 9,
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: colors.primary,
    },
    changeBtnText: { color: colors.primary, fontWeight: '600', fontSize: 13, fontFamily: 'Montserrat_600SemiBold' },

    empty: { alignItems: 'center', paddingTop: 40, gap: 12 },
    emptyText: { color: '#ccc', fontSize: 15, fontFamily: 'Roboto_400Regular' },
});
