import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    StatusBar,
    ScrollView,
    Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

const CATEGORIES = [
    { id: '1', emoji: '🎵', label: 'Music' },
    { id: '2', emoji: '🏃', label: 'Sports' },
    { id: '3', emoji: '🎮', label: 'Games' },
    { id: '4', emoji: '🍕', label: 'Food' },
    { id: '5', emoji: '🎨', label: 'Art' },
    { id: '6', emoji: '📚', label: 'Education' },
    { id: '7', emoji: '🎭', label: 'Theatre' },
    { id: '8', emoji: '🎬', label: 'Cinema' },
    { id: '9', emoji: '🎉', label: 'Parties' },
    { id: '10', emoji: '🏕️', label: 'Travel' },
    { id: '11', emoji: '🧘', label: 'Yoga' },
    { id: '12', emoji: '🎳', label: 'Bowling' },
];

const SORT_OPTIONS = [
    { id: 'recommended', label: 'Recommended' },
    { id: 'date', label: 'Sort by date' },
    { id: 'location', label: 'Near me' },
];

interface FilterScreenProps {
    navigation: any;
    route?: any;
}

export default function FilterScreen({ navigation, route }: FilterScreenProps) {
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [selectedSort, setSelectedSort] = useState('recommended');

    const toggleCategory = (id: string) => {
        setSelectedCategories(prev =>
            prev.includes(id)
                ? prev.filter(c => c !== id)
                : [...prev, id]
        );
    };

    const applyFilters = () => {
        navigation.navigate('Main', {
            filters: {
                categories: selectedCategories,
                sort: selectedSort,
            },
        });
    };

    const resetFilters = () => {
        setSelectedCategories([]);
        setSelectedSort('recommended');
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.white} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Filters</Text>
                <TouchableOpacity onPress={resetFilters}>
                    <Text style={styles.resetText}>Reset</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Sort Section */}
                <Text style={styles.sectionTitle}>Sort</Text>
                <View style={styles.sortContainer}>
                    {SORT_OPTIONS.map(option => (
                        <TouchableOpacity
                            key={option.id}
                            style={[
                                styles.sortOption,
                                selectedSort === option.id && styles.sortOptionActive,
                            ]}
                            onPress={() => setSelectedSort(option.id)}
                            activeOpacity={0.7}
                        >
                            <Text
                                style={[
                                    styles.sortOptionText,
                                    selectedSort === option.id && styles.sortOptionTextActive,
                                ]}
                            >
                                {option.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Categories Section */}
                <Text style={styles.sectionTitle}>Categories</Text>
                <View style={styles.categoriesGrid}>
                    {CATEGORIES.map(cat => (
                        <TouchableOpacity
                            key={cat.id}
                            style={[
                                styles.categoryChip,
                                selectedCategories.includes(cat.id) && styles.categoryChipActive,
                            ]}
                            onPress={() => toggleCategory(cat.id)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                            <Text
                                style={[
                                    styles.categoryLabel,
                                    selectedCategories.includes(cat.id) && styles.categoryLabelActive,
                                ]}
                            >
                                {cat.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={{ height: 30 }} />
            </ScrollView>

            {/* Apply Button */}
            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    style={styles.applyButton}
                    onPress={applyFilters}
                    activeOpacity={0.8}
                >
                    <Text style={styles.applyButtonText}>
                        Apply{selectedCategories.length > 0 ? ` (${selectedCategories.length})` : ''}
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

// --- Filter Card Component (dropdown) ---
export function FilterCard({
    visible,
    onClose,
    onSelectSort,
}: {
    visible: boolean;
    onClose: () => void;
    onSelectSort: (sort: string) => void;
}) {
    return (
        <Modal visible={visible} transparent animationType="fade">
            <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={onClose}
            >
                <View style={styles.filterCardContainer}>
                    <View style={styles.filterCard}>
                        <TouchableOpacity
                            style={styles.filterCardOption}
                            onPress={() => { onSelectSort('recommended'); onClose(); }}
                        >
                            <Ionicons name="star-outline" size={18} color={colors.primary} />
                            <Text style={styles.filterCardText}>Recommended</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.filterCardOption}
                            onPress={() => { onSelectSort('date'); onClose(); }}
                        >
                            <Ionicons name="calendar-outline" size={18} color={colors.primary} />
                            <Text style={styles.filterCardText}>Sort by date</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.filterCardOption}
                            onPress={() => { onSelectSort('location'); onClose(); }}
                        >
                            <Ionicons name="location-outline" size={18} color={colors.primary} />
                            <Text style={styles.filterCardText}>Near me</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.primary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        ...typography.title3,
        color: colors.white,
    },
    resetText: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 15,
        color: 'rgba(255,255,255,0.7)',
    },
    scrollContent: {
        flex: 1,
        backgroundColor: colors.white,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 20,
        paddingTop: 24,
    },
    sectionTitle: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 18,
        color: colors.black,
        marginBottom: 14,
        marginTop: 8,
    },
    sortContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 24,
    },
    sortOption: {
        borderWidth: 1,
        borderColor: colors.lighterGray,
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
    },
    sortOptionActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    sortOptionText: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 14,
        color: colors.textSecondary,
    },
    sortOptionTextActive: {
        color: colors.white,
    },
    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    categoryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.lighterGray,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    categoryChipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    categoryEmoji: {
        fontSize: 16,
        marginRight: 6,
    },
    categoryLabel: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 14,
        color: colors.textSecondary,
    },
    categoryLabelActive: {
        color: colors.white,
    },
    bottomContainer: {
        backgroundColor: colors.white,
        paddingHorizontal: 20,
        paddingBottom: 30,
        paddingTop: 10,
    },
    applyButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    applyButtonText: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.white,
    },
    // Filter Card (dropdown) styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'flex-start',
    },
    filterCardContainer: {
        alignItems: 'flex-end',
        paddingRight: 16,
        paddingTop: 100,
    },
    filterCard: {
        backgroundColor: colors.white,
        borderRadius: 12,
        paddingVertical: 8,
        paddingHorizontal: 4,
        width: 240,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    filterCardOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 14,
    },
    filterCardText: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 15,
        color: colors.black,
        marginLeft: 10,
    },
});
