import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

const LANGUAGES = [
    { id: 'uk', label: 'Ukrainian', flag: '🇺🇦' },
    { id: 'en', label: 'English', flag: '🇬🇧' },
];

export default function LanguageSettingsScreen({ navigation, route }: any) {
    const currentLanguage = route?.params?.currentLanguage || 'en';
    const [selected, setSelected] = useState(currentLanguage);

    const handleSave = () => {
        // Save language preference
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
                <Text style={styles.headerTitle}>Language</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.content}>
                <Text style={styles.sectionTitle}>Select interface language</Text>

                {LANGUAGES.map(lang => (
                    <TouchableOpacity
                        key={lang.id}
                        style={styles.languageOption}
                        onPress={() => setSelected(lang.id)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.flag}>{lang.flag}</Text>
                        <Text style={styles.languageLabel}>{lang.label}</Text>
                        <View style={[
                            styles.radioOuter,
                            selected === lang.id && styles.radioOuterActive,
                        ]}>
                            {selected === lang.id && <View style={styles.radioInner} />}
                        </View>
                    </TouchableOpacity>
                ))}
            </View>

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
    content: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 24,
    },
    sectionTitle: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 16,
        color: colors.textSecondary,
        marginBottom: 20,
    },
    languageOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: colors.veryLightGray,
    },
    flag: {
        fontSize: 24,
        marginRight: 14,
    },
    languageLabel: {
        flex: 1,
        fontFamily: fontFamilies.roboto.regular,
        fontSize: 17,
        color: colors.black,
    },
    radioOuter: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: colors.lighterGray,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioOuterActive: {
        borderColor: colors.primary,
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: colors.primary,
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
