import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    Linking,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

const FAQ = [
    {
        q: 'How to create an event?',
        a: 'Tap the "+" button in the bottom navigation menu. Fill in the title, description, date, time and location. Tap "Create".',
    },
    {
        q: 'How to join an event?',
        a: 'Open any event card and tap the "Join" button. The organizer will receive a notification about your participation.',
    },
    {
        q: 'How to cancel participation in an event?',
        a: 'Go to the event page and tap "Leave event". This can be done before the event starts.',
    },
    {
        q: 'How to change subscription plan?',
        a: 'Go to Profile → "Subscription Plans". Choose the desired plan and tap "Subscribe".',
    },
    {
        q: 'How to cancel subscription?',
        a: 'Profile → "Subscription Plans" → tap the "Cancel" button in the active subscription banner. Access to Pro features remains until the end of the paid period.',
    },
    {
        q: 'How to change profile photo?',
        a: 'Tap the camera icon next to your avatar in your profile. Choose a photo from the gallery.',
    },
    {
        q: 'Where to find my events?',
        a: 'All events you created or joined are shown on the Home page in the "My Events" section.',
    },
    {
        q: 'How to contact the event organizer?',
        a: 'Open the event page and tap the organizer\'s name to view their profile.',
    },
];

export default function HelpScreen({ navigation }: any) {
    const [openIdx, setOpenIdx] = useState<number | null>(null);

    const toggle = (i: number) => setOpenIdx(prev => prev === i ? null : i);

    return (
        <SafeAreaView style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help & Support</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {/* Intro */}
                <View style={styles.introCard}>
                    <Ionicons name="chatbubble-ellipses-outline" size={32} color={colors.primary} />
                    <Text style={styles.introTitle}>How can we help you?</Text>
                    <Text style={styles.introText}>
                        Below you will find answers to the most common questions. If you didn't find what you need — write to us.
                    </Text>
                </View>

                {/* FAQ */}
                <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                {FAQ.map((item, i) => (
                    <View key={i} style={styles.faqItem}>
                        <TouchableOpacity
                            style={styles.faqHeader}
                            onPress={() => toggle(i)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.faqQ}>{item.q}</Text>
                            <Ionicons
                                name={openIdx === i ? 'chevron-up' : 'chevron-down'}
                                size={18}
                                color={colors.primary}
                            />
                        </TouchableOpacity>
                        {openIdx === i && (
                            <Text style={styles.faqA}>{item.a}</Text>
                        )}
                    </View>
                ))}

                {/* Contact */}
                <Text style={styles.sectionTitle}>Contact Us</Text>

                <TouchableOpacity
                    style={styles.contactRow}
                    onPress={() => Linking.openURL('mailto:support@conamigos.app')}
                    activeOpacity={0.7}
                >
                    <View style={styles.contactIcon}>
                        <Ionicons name="mail-outline" size={20} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.contactLabel}>Support email</Text>
                        <Text style={styles.contactValue}>support@conamigos.app</Text>
                    </View>
                    <Ionicons name="open-outline" size={16} color={colors.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.contactRow}
                    onPress={() => Linking.openURL('https://t.me/conamigos_support')}
                    activeOpacity={0.7}
                >
                    <View style={styles.contactIcon}>
                        <Ionicons name="paper-plane-outline" size={20} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.contactLabel}>Telegram</Text>
                        <Text style={styles.contactValue}>@conamigos_support</Text>
                    </View>
                    <Ionicons name="open-outline" size={16} color={colors.textSecondary} />
                </TouchableOpacity>

                <View style={styles.workingHours}>
                    <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                    <Text style={styles.workingHoursText}>Mon–Fri, 9:00–18:00 (Kyiv time)</Text>
                </View>

                <View style={{ height: 30 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F8F7F5' },
    header: {
        backgroundColor: colors.primary,
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 0) + 10 : 10,
        paddingBottom: 16,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 17, fontWeight: '700', color: '#fff', fontFamily: 'Montserrat_700Bold' },

    scroll: { flex: 1 },
    content: { padding: 20 },

    introCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#EBEBEB',
        gap: 8,
    },
    introTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A', fontFamily: 'Montserrat_700Bold', textAlign: 'center' },
    introText: { fontSize: 13, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', textAlign: 'center', lineHeight: 20 },

    sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', fontFamily: 'Montserrat_700Bold', marginBottom: 12, marginTop: 4 },

    faqItem: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#EBEBEB',
        overflow: 'hidden',
    },
    faqHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 14,
        gap: 10,
    },
    faqQ: { flex: 1, fontSize: 14, fontWeight: '600', color: '#1A1A1A', fontFamily: 'Montserrat_600SemiBold' },
    faqA: {
        fontSize: 13,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
        lineHeight: 20,
        paddingHorizontal: 14,
        paddingBottom: 14,
    },

    contactRow: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#EBEBEB',
    },
    contactIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFF0EC',
        justifyContent: 'center',
        alignItems: 'center',
    },
    contactLabel: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },
    contactValue: { fontSize: 14, fontWeight: '600', color: '#1A1A1A', fontFamily: 'Montserrat_600SemiBold' },

    workingHours: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
        justifyContent: 'center',
    },
    workingHoursText: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },
});
