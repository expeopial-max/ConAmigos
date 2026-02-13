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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

interface NotificationItem {
    id: string;
    avatar: string;
    text: string;
    boldText?: string;
    time: string;
    hasActions?: boolean;
}

const NOTIFICATIONS: { section: string; items: NotificationItem[] }[] = [
    {
        section: 'Сьогодні',
        items: [
            {
                id: '1',
                avatar: 'https://picsum.photos/id/64/100/100',
                text: ' assigned you to ',
                boldText: 'Daily deadlines',
                time: '15хв тому',
                hasActions: true,
            },
            {
                id: '2',
                avatar: 'https://picsum.photos/id/65/100/100',
                text: 'All tasks in ',
                boldText: 'Design team brief',
                time: '1год тому',
            },
        ],
    },
    {
        section: 'Вчора',
        items: [
            {
                id: '3',
                avatar: 'https://picsum.photos/id/91/100/100',
                text: ' успішно було створено AI.',
                boldText: 'Зустріч з клієнтами',
                time: '10:08 PM',
            },
            {
                id: '4',
                avatar: 'https://picsum.photos/id/177/100/100',
                text: 'Ви погодили доєднатись до ',
                boldText: 'Третій тиждень презентації',
                time: '09:00 AM',
            },
        ],
    },
    {
        section: 'Листопад 23',
        items: [
            {
                id: '5',
                avatar: 'https://picsum.photos/id/219/100/100',
                text: 'Усі завдання у ',
                boldText: 'Майстерня для новачків',
                time: '04:45 PM',
            },
            {
                id: '6',
                avatar: 'https://picsum.photos/id/237/100/100',
                text: 'Не забувайте, що у вас є розклад: ',
                boldText: 'Написати Тетяні',
                time: '02:30 PM',
            },
        ],
    },
];

interface NotificationsScreenProps {
    navigation: any;
}

const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ navigation }) => {
    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Сповіщення</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
                {NOTIFICATIONS.map((group) => (
                    <View key={group.section}>
                        <Text style={styles.sectionTitle}>{group.section}</Text>
                        {group.items.map((item) => (
                            <View key={item.id} style={styles.notifItem}>
                                <Image source={{ uri: item.avatar }} style={styles.notifAvatar} />
                                <View style={styles.notifContent}>
                                    <Text style={styles.notifText}>
                                        {item.id === '1' ? (
                                            <>
                                                <Text style={{ fontWeight: '700' }}>Kali</Text>
                                                {item.text}
                                                <Text style={{ fontWeight: '700' }}>{item.boldText}</Text>.
                                            </>
                                        ) : item.id === '2' ? (
                                            <>
                                                {item.text}
                                                <Text style={{ fontWeight: '700' }}>{item.boldText}</Text>
                                                {' have been marked as finished.'}
                                            </>
                                        ) : item.id === '3' ? (
                                            <>
                                                <Text style={{ fontWeight: '700' }}>{item.boldText}</Text>
                                                {item.text}
                                            </>
                                        ) : item.id === '5' ? (
                                            <>
                                                {item.text}
                                                <Text style={{ fontWeight: '700' }}>{item.boldText}</Text>
                                                {'\nпозначено як виконане.'}
                                            </>
                                        ) : item.id === '6' ? (
                                            <>
                                                {item.text}
                                                <Text style={{ fontWeight: '700' }}>{item.boldText}</Text>
                                                {' о 03:00 PM.'}
                                            </>
                                        ) : (
                                            <>
                                                {item.text}
                                                <Text style={{ fontWeight: '700' }}>{item.boldText}</Text>.
                                            </>
                                        )}
                                    </Text>
                                    <Text style={styles.notifTime}>{item.time}</Text>
                                    {item.hasActions && (
                                        <View style={styles.actionsRow}>
                                            <TouchableOpacity style={styles.declineBtn} activeOpacity={0.7}>
                                                <Text style={styles.declineBtnText}>Відхилити</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity style={styles.acceptBtn} activeOpacity={0.85}>
                                                <Text style={styles.acceptBtnText}>Прийняти</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}
                                </View>
                            </View>
                        ))}
                    </View>
                ))}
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
    scroll: { flex: 1 },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 12,
    },
    notifItem: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 12,
        gap: 12,
    },
    notifAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginTop: 2,
    },
    notifContent: { flex: 1 },
    notifText: {
        fontSize: 14,
        color: colors.text,
        fontFamily: 'Roboto_400Regular',
        lineHeight: 20,
    },
    notifTime: {
        fontSize: 12,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
        marginTop: 4,
    },
    actionsRow: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 10,
    },
    declineBtn: {
        borderWidth: 1.5,
        borderColor: colors.primary,
        borderRadius: 20,
        paddingHorizontal: 18,
        paddingVertical: 8,
    },
    declineBtnText: {
        color: colors.primary,
        fontSize: 13,
        fontWeight: '600',
        fontFamily: 'Roboto_500Medium',
    },
    acceptBtn: {
        backgroundColor: colors.primary,
        borderRadius: 20,
        paddingHorizontal: 18,
        paddingVertical: 8,
    },
    acceptBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
        fontFamily: 'Roboto_500Medium',
    },
});

export default NotificationsScreen;
