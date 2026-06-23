import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    TextInput,
    FlatList,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

const MOCK_RESULTS = [
    { id: '1', title: 'Festival "Summer 28"', date: 'Jun 30, 2026', location: 'Embankment, Dnipro', category: 'Music' },
    { id: '2', title: 'Yoga Sunset Club', date: 'Jul 02, 2026', location: 'Embankment, Dnipro', category: 'Sports' },
    { id: '3', title: 'Culinary Masterclass', date: 'Jul 05, 2026', location: 'Central St., Dnipro', category: 'Food' },
    { id: '4', title: 'Board Games Night', date: 'Jul 08, 2026', location: 'Friends Cafe, Dnipro', category: 'Board Games' },
    { id: '5', title: 'Running with Friends', date: 'Jul 10, 2026', location: 'Shevchenko Park, Dnipro', category: 'Sports' },
];

export default function SearchScreen({ navigation }: any) {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState(MOCK_RESULTS);

    const filteredResults = results.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderItem = ({ item }: { item: typeof MOCK_RESULTS[0] }) => (
        <TouchableOpacity
            style={styles.resultCard}
            onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
            activeOpacity={0.7}
        >
            <View style={styles.resultImagePlaceholder}>
                <Ionicons name="image-outline" size={24} color={colors.lightGray} />
            </View>
            <View style={styles.resultInfo}>
                <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.resultDate}>{item.date}</Text>
                <View style={styles.resultLocationRow}>
                    <Ionicons name="location-outline" size={14} color={colors.primary} />
                    <Text style={styles.resultLocation} numberOfLines={1}>{item.location}</Text>
                </View>
            </View>
            <View style={styles.categoryBadge}>
                <Text style={styles.categoryBadgeText}>{item.category}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Search</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Search Bar */}
            <View style={styles.searchBarContainer}>
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={colors.lightGray} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search events..."
                        placeholderTextColor={colors.placeholder}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        autoFocus
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color={colors.lightGray} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Results */}
            {searchQuery.length > 0 ? (
                <FlatList
                    data={filteredResults}
                    renderItem={renderItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.resultsList}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="search-outline" size={60} color={colors.lighterGray} />
                            <Text style={styles.emptyText}>Nothing found</Text>
                            <Text style={styles.emptySubtext}>Try changing your search query</Text>
                        </View>
                    }
                />
            ) : (
                <View style={styles.emptyContainer}>
                    <Ionicons name="search-outline" size={60} color={colors.lighterGray} />
                    <Text style={styles.emptyText}>Find an event</Text>
                    <Text style={styles.emptySubtext}>Enter a title or category</Text>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        ...typography.title3,
        color: colors.black,
    },
    searchBarContainer: {
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.veryLightGray,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 16,
        color: colors.black,
    },
    resultsList: {
        paddingHorizontal: 16,
    },
    resultCard: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.veryLightGray,
    },
    resultImagePlaceholder: {
        width: 56,
        height: 56,
        borderRadius: 10,
        backgroundColor: colors.veryLightGray,
        justifyContent: 'center',
        alignItems: 'center',
    },
    resultInfo: {
        flex: 1,
        marginLeft: 12,
    },
    resultTitle: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 15,
        color: colors.black,
    },
    resultDate: {
        ...typography.caption1,
        color: colors.textSecondary,
        marginTop: 2,
    },
    resultLocationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    resultLocation: {
        ...typography.caption1,
        color: colors.textSecondary,
        marginLeft: 4,
        flex: 1,
    },
    categoryBadge: {
        backgroundColor: colors.primary,
        borderRadius: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    categoryBadgeText: {
        fontFamily: fontFamilies.roboto.medium,
        fontSize: 11,
        color: colors.white,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        ...typography.title3,
        color: colors.black,
        marginTop: 16,
    },
    emptySubtext: {
        ...typography.subhead,
        color: colors.textSecondary,
        marginTop: 8,
        textAlign: 'center',
    },
});
