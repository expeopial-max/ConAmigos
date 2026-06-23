import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { typography, fontFamilies } from '../../theme/typography';

export default function PrivacyPolicyScreen({ navigation }: any) {
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color={colors.black} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>PRIVACY POLICY</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <Text style={styles.sectionTitle}>1. Introduction</Text>
                <Text style={styles.bodyText}>
                    This Privacy Policy explains how ConAmigos collects, uses, stores, and
                    protects users' personal information. Your privacy and data security are
                    of utmost importance to us. By using the ConAmigos mobile application, you
                    agree to the terms described in this policy.
                </Text>

                <Text style={styles.sectionTitle}>2. Data Collected</Text>
                <Text style={styles.subSectionTitle}>2.1. Personal Data</Text>
                <Text style={styles.bodyText}>
                    We may collect and process the following personal information:
                </Text>
                <View style={styles.bulletList}>
                    <Text style={styles.bulletItem}>• Full name</Text>
                    <Text style={styles.bulletItem}>• Email address</Text>
                    <Text style={styles.bulletItem}>• Phone number</Text>
                    <Text style={styles.bulletItem}>• Profile photo</Text>
                    <Text style={styles.bulletItem}>• City and age (for event filtering)</Text>
                    <Text style={styles.bulletItem}>• Interests and selected event categories</Text>
                    <Text style={styles.bulletItem}>• Social media account data (Google, Facebook) used for authentication</Text>
                </View>

                <Text style={styles.subSectionTitle}>2.2. Technical Data</Text>
                <View style={styles.bulletList}>
                    <Text style={styles.bulletItem}>• IP address</Text>
                    <Text style={styles.bulletItem}>• Device type and model</Text>
                    <Text style={styles.bulletItem}>• Operating system and version</Text>
                    <Text style={styles.bulletItem}>• Application version and usage logs</Text>
                    <Text style={styles.bulletItem}>• Location data (for displaying nearby events, with user consent)</Text>
                </View>

                <Text style={styles.subSectionTitle}>2.3. Analytical Data</Text>
                <View style={styles.bulletList}>
                    <Text style={styles.bulletItem}>• User activity statistics</Text>
                    <Text style={styles.bulletItem}>• Time spent in the application</Text>
                    <Text style={styles.bulletItem}>• Event creation and participation history</Text>
                    <Text style={styles.bulletItem}>• Interaction with functions: push notifications, filters, ratings</Text>
                    <Text style={styles.bulletItem}>• Crash reports and performance metrics (via Firebase/Sentry)</Text>
                </View>

                <Text style={styles.sectionTitle}>3. Purposes of Data Collection</Text>
                <Text style={styles.bodyText}>
                    Data is collected for the following purposes:
                </Text>
                <View style={styles.bulletList}>
                    <Text style={styles.bulletItem}>1. To ensure proper functioning of the application</Text>
                    <Text style={styles.bulletItem}>2. To personalize user experience and content</Text>
                    <Text style={styles.bulletItem}>3. To analyze performance and improve app quality</Text>
                    <Text style={styles.bulletItem}>4. To send notifications about events and updates</Text>
                    <Text style={styles.bulletItem}>5. To comply with legal obligations</Text>
                </View>

                <Text style={styles.sectionTitle}>4. Legal Grounds for Data Processing</Text>
                <Text style={styles.bodyText}>
                    We process personal data based on:{'\n'}
                    • User consent (all registration data){'\n'}
                    • Performance of contractual obligation (providing app functionality){'\n'}
                    • Compliance with legal requirements (GDPR and national data protection laws)
                </Text>

                <Text style={styles.sectionTitle}>5. Data Sharing and Transfer</Text>
                <Text style={styles.subSectionTitle}>5.1. Third Parties</Text>
                <Text style={styles.bodyText}>
                    We may share limited and anonymized data with:{'\n'}
                    1. Analytics services (e.g., Google Analytics){'\n'}
                    2. Integration partners (Google, Facebook){'\n'}
                    3. Payment gateways (Stripe, LiqPay){'\n'}
                    4. Cloud service providers (for data storage)
                </Text>

                <Text style={styles.subSectionTitle}>5.2. Transfer Conditions</Text>
                <View style={styles.bulletList}>
                    <Text style={styles.bulletItem}>• Only essential data is shared</Text>
                    <Text style={styles.bulletItem}>• All partners must comply with confidentiality and data protection agreements</Text>
                </View>

                <Text style={styles.sectionTitle}>6. User Rights</Text>
                <Text style={styles.bodyText}>
                    Users have the right to:{'\n'}
                    1. Request access to their personal data{'\n'}
                    2. Request correction of inaccurate or incomplete data{'\n'}
                    3. Request deletion of their data ("Right to be Forgotten"){'\n'}
                    4. Restrict or object to data processing{'\n'}
                    5. Withdraw consent at any time{'\n'}
                    6. File a complaint to the relevant data protection authority
                </Text>

                <Text style={styles.sectionTitle}>7. Security Measures</Text>
                <Text style={styles.subSectionTitle}>7.1. Technical Measures</Text>
                <View style={styles.bulletList}>
                    <Text style={styles.bulletItem}>• Data encryption in transit (TLS) and at rest</Text>
                    <Text style={styles.bulletItem}>• Secure authentication via OAuth 2.0 and multi-factor authentication</Text>
                    <Text style={styles.bulletItem}>• Regular vulnerability scans and security audits</Text>
                    <Text style={styles.bulletItem}>• Encrypted storage of sensitive data (emails, phone numbers)</Text>
                </View>

                <Text style={styles.subSectionTitle}>7.2. Organizational Measures</Text>
                <View style={styles.bulletList}>
                    <Text style={styles.bulletItem}>• Restricted access to data for authorized staff only</Text>
                    <Text style={styles.bulletItem}>• Regular employee training on data protection</Text>
                    <Text style={styles.bulletItem}>• Data minimization and retention policies</Text>
                    <Text style={styles.bulletItem}>• Monitoring of security events and incidents</Text>
                </View>

                <Text style={styles.sectionTitle}>8. Cookies and Tracking Technologies</Text>
                <Text style={styles.bodyText}>
                    The app uses cookies and similar technologies for:{'\n'}
                    • Personalization{'\n'}
                    • Users can disable cookies through their device or browser settings{'\n'}
                    • All analytical data is anonymized and used for statistical purposes only
                </Text>

                <Text style={styles.sectionTitle}>9. Children's Privacy</Text>
                <Text style={styles.bodyText}>
                    The ConAmigos app is not intended for persons under 16 years of age.
                    We do not knowingly collect data from minors. If such data is discovered,
                    it will be deleted immediately upon notification.
                </Text>

                <Text style={styles.sectionTitle}>10. Changes to the Privacy Policy</Text>
                <Text style={styles.bodyText}>
                    This Privacy Policy may be updated periodically.{'\n'}
                    • Users will be notified of significant changes via the app or email.{'\n'}
                    • Latest revision date: 08.11.2024
                </Text>

                <Text style={styles.sectionTitle}>11. Contact Information</Text>
                <Text style={styles.bodyText}>
                    If you have any questions regarding this Privacy Policy or data protection,
                    please contact us:{'\n\n'}
                    Email: privacy@conamigos.app{'\n'}
                    Address: Ukraine, Dnipro, Dnipropetrovsk region, Dmytro Yavornytskoho Avenue 101.
                </Text>

                <Text style={styles.sectionTitle}>12. User Consent</Text>
                <Text style={styles.bodyText}>
                    By registering and using the ConAmigos mobile application, you confirm that
                    you have read and agree to the terms of this Privacy Policy.{'\n\n'}
                    Thank you for trusting ConAmigos!
                </Text>

                <View style={{ height: 40 }} />
            </ScrollView>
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
        ...typography.headline,
        color: colors.black,
        textAlign: 'center',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    sectionTitle: {
        fontFamily: fontFamilies.montserrat.bold,
        fontSize: 16,
        color: colors.black,
        marginTop: 20,
        marginBottom: 8,
    },
    subSectionTitle: {
        fontFamily: fontFamilies.montserrat.semiBold,
        fontSize: 14,
        color: colors.black,
        marginTop: 12,
        marginBottom: 6,
    },
    bodyText: {
        ...typography.body,
        fontSize: 14,
        color: colors.textSecondary,
        lineHeight: 20,
        marginBottom: 8,
    },
    bulletList: {
        marginLeft: 8,
        marginBottom: 8,
    },
    bulletItem: {
        ...typography.body,
        fontSize: 14,
        color: colors.textSecondary,
        lineHeight: 22,
    },
});
