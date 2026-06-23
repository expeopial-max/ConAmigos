import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    StatusBar,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

const INTEREST_CATEGORIES = [
    { label: 'Entertainment', items: ['🎵 Music', '🎬 Cinema', '🎭 Theatre', '🎉 Parties', '🎮 Games'] },
    { label: 'Active Recreation', items: ['🏃 Sports', '🧘 Yoga', '🚴 Cycling', '🏊 Swimming', '🏕️ Travel'] },
    { label: 'Culture & Creativity', items: ['🎨 Art', '📚 Education', '📷 Photography', '✍️ Writing', '🎵 Concert'] },
    { label: 'Food & Drinks', items: ['🍕 Food', '☕ Coffee', '🍷 Wine', '🍰 Desserts', '🍣 Cooking'] },
];

export default function InterestsSettingsScreen({ navigation, route }: any) {
    const initialInterests = route?.params?.interests || ['🎵 Music', '🏃 Sports'];
    const [selectedInterests, setSelectedInterests] = useState<string[]>(initialInterests);

    const toggleInterest = (interest: string) => {
        setSelectedInterests(prev =>
            prev.includes(interest)
                ? prev.filter(i => i !== interest)
                : [...prev, interest]
        );
    };

    const handleSave = () => {
        // Save interests
        navigation.goBack();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Interests</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <Text style={styles.subtitle}>
                    Choose your interest categories!
                </Text>

                {INTEREST_CATEGORIES.map((category, idx) => (
                    <View key={idx} style={styles.categorySection}>
                        <Text style={styles.categoryTitle}>{category.label}</Text>
                        <View style={styles.chipsContainer}>
                            {category.items.map(interest => (
                                <TouchableOpacity
                                    key={interest}
                                    style={[
                                        styles.chip,
                                        selectedInterests.includes(interest) && styles.chipActive,
                                    ]}
                                    onPress={() => toggleInterest(interest)}
                                    activeOpacity={0.7}
                                >
                                    <Text
                                        style={[
                                            styles.chipText,
                                            selectedInterests.includes(interest) && styles.chipTextActive,
                                        ]}
                                    >
                                        {interest}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ))}

                <View style={{ height: 20 }} />
            </ScrollView>

            {/* Save Button */}
            <View style={styles.bottomContainer}>
                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSave}
                    activeOpacity={0.8}
                >
                    <Text style={styles.saveButtonText}>Save Changes</Text>
                </TouchableOpacity>
            </View>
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
        borderBottomWidth: 1,
        borderBottomColor: colors.lighterGray,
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
    scrollContent: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: 24,
    },
    categorySection: {
        marginBottom: 24,
    },
    categoryTitle: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.black,
        marginBottom: 12,
    },
    chipsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        borderWidth: 1,
        borderColor: colors.lighterGray,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },
    chipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    chipText: {
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 14,
        color: colors.textSecondary,
    },
    chipTextActive: {
        color: colors.white,
    },
    bottomContainer: {
        paddingHorizontal: 20,
        paddingBottom: 30,
        paddingTop: 10,
    },
    saveButton: {
        backgroundColor: colors.primary,
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    saveButtonText: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.white,
    },
});
