import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    StatusBar,
    Platform,
    FlatList,
    Dimensions,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;
const { width, height } = Dimensions.get('window');

// Mock location suggestions
const LOCATIONS = [
    { id: '1', name: 'Набережна, Дніпро', sub: '1 Check Inn Close, Agodi 200285, Ibadan' },
    { id: '2', name: 'Центральний парк, Дніпро', sub: 'вул. Центральна 15, Дніпро' },
    { id: '3', name: 'пл. Героїв, Дніпро', sub: 'площа Героїв Майдану, Дніпро' },
    { id: '4', name: 'Набережна Перемоги, Дніпро', sub: 'Набережна Перемоги 2, Дніпро' },
    { id: '5', name: 'Мост Кайдацький, Дніпро', sub: 'Кайдацький міст, Дніпро' },
];

interface LocationPickerScreenProps {
    navigation: any;
    route: any;
}

const LocationPickerScreen: React.FC<LocationPickerScreenProps> = ({ navigation, route }) => {
    const [query, setQuery] = useState('');
    const [selectedLocation, setSelectedLocation] = useState<typeof LOCATIONS[0] | null>(null);

    const filtered = query.trim()
        ? LOCATIONS.filter((l) => l.name.toLowerCase().includes(query.toLowerCase()))
        : [];

    const handleSelect = (loc: typeof LOCATIONS[0]) => {
        setSelectedLocation(loc);
        setQuery(loc.name);
    };

    const handleConfirm = () => {
        if (selectedLocation) {
            navigation.navigate('CreateEvent', { selectedLocation: selectedLocation.name });
        }
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* ── Orange Header ── */}
            <View style={styles.orangeHeader}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Локація</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* ── Search Input ── */}
            <View style={styles.searchWrap}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Моє місце знаходження"
                    placeholderTextColor="rgba(255,255,255,0.6)"
                    value={query}
                    onChangeText={(t) => { setQuery(t); setSelectedLocation(null); }}
                    autoFocus
                />
            </View>

            {/* ── Map area ── */}
            {!selectedLocation && filtered.length === 0 && (
                <View style={styles.mapArea}>
                    <Image
                        source={{ uri: 'https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/35.0462,48.4647,13,0/400x500?access_token=placeholder' }}
                        style={styles.mapImage}
                    />
                    {/* Fake map with pin */}
                    <View style={styles.mapOverlay}>
                        <View style={styles.mapPinContainer}>
                            <View style={styles.mapPin}>
                                <Ionicons name="location" size={24} color={colors.primary} />
                            </View>
                            <View style={styles.mapPinShadow} />
                        </View>
                    </View>
                    {/* Zoom buttons */}
                    <View style={styles.zoomBtns}>
                        <TouchableOpacity style={styles.zoomBtn}>
                            <Ionicons name="add" size={20} color={colors.text} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.zoomBtn}>
                            <Ionicons name="remove" size={20} color={colors.text} />
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {/* ── Suggestions list ── */}
            {filtered.length > 0 && !selectedLocation && (
                <FlatList
                    data={filtered}
                    keyExtractor={(item) => item.id}
                    style={styles.suggestionsList}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSelect(item)}>
                            <Ionicons name="location-outline" size={18} color={colors.primary} style={{ marginRight: 10, marginTop: 2 }} />
                            <View style={{ flex: 1 }}>
                                <Text style={styles.sugName}>{item.name}</Text>
                                <Text style={styles.sugSub}>{item.sub}</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                    ItemSeparatorComponent={() => <View style={styles.sep} />}
                />
            )}

            {/* ── Selected location ── */}
            {selectedLocation && (
                <View style={styles.selectedWrap}>
                    {/* Map preview */}
                    <View style={styles.mapPreview}>
                        <View style={styles.mapPreviewOverlay}>
                            <View style={styles.mapPinContainer}>
                                <View style={styles.mapPin}>
                                    <Ionicons name="location" size={20} color={colors.primary} />
                                </View>
                            </View>
                            <View style={styles.locationLabel}>
                                <Text style={styles.locationLabelText} numberOfLines={1}>
                                    {selectedLocation.name}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Bottom card */}
                    <View style={styles.bottomCard}>
                        <View style={styles.bottomRow}>
                            <View style={styles.pinCircle}>
                                <Ionicons name="location" size={22} color={colors.primary} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.bottomName} numberOfLines={1}>{selectedLocation.name}</Text>
                                <Text style={styles.bottomSub}>Дніпро, Україна</Text>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} activeOpacity={0.85}>
                            <Text style={styles.confirmBtnText}>Обрати</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F0EFED' },

    orangeHeader: {
        backgroundColor: colors.primary,
        paddingTop: STATUS_BAR_H + 10,
        paddingBottom: 12,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backBtn: { padding: 4 },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
        fontFamily: 'Montserrat_700Bold',
    },

    searchWrap: {
        backgroundColor: colors.primary,
        paddingHorizontal: 20,
        paddingBottom: 14,
    },
    searchInput: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 10,
        fontSize: 14,
        color: '#fff',
        fontFamily: 'Roboto_400Regular',
    },

    /* Map */
    mapArea: {
        flex: 1,
        backgroundColor: '#E8E6E2',
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapImage: {
        width: '100%',
        height: '100%',
        opacity: 0.3,
    },
    mapOverlay: {
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapPinContainer: { alignItems: 'center' },
    mapPin: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFF0EB',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.primary,
    },
    mapPinShadow: {
        width: 20,
        height: 6,
        borderRadius: 10,
        backgroundColor: 'rgba(0,0,0,0.15)',
        marginTop: 4,
    },
    zoomBtns: {
        position: 'absolute',
        right: 14,
        bottom: 60,
        gap: 6,
    },
    zoomBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },

    /* Suggestions */
    suggestionsList: {
        flex: 1,
        backgroundColor: '#fff',
    },
    suggestionItem: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 14,
    },
    sugName: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.text,
        fontFamily: 'Montserrat_700Bold',
        marginBottom: 2,
    },
    sugSub: {
        fontSize: 12,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
    },
    sep: { height: 1, backgroundColor: '#F0EFED', marginLeft: 48 },

    /* Selected */
    selectedWrap: { flex: 1 },
    mapPreview: {
        flex: 1,
        backgroundColor: '#E8E6E2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapPreviewOverlay: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    locationLabel: {
        marginTop: 8,
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        elevation: 2,
    },
    locationLabelText: {
        fontSize: 12,
        color: colors.text,
        fontFamily: 'Roboto_400Regular',
    },

    bottomCard: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    },
    bottomRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 12,
    },
    pinCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFF0EB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomName: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.text,
        fontFamily: 'Montserrat_600SemiBold',
        marginBottom: 2,
    },
    bottomSub: {
        fontSize: 12,
        color: colors.textSecondary,
        fontFamily: 'Roboto_400Regular',
    },
    confirmBtn: {
        backgroundColor: colors.text,
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
    },
    confirmBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Montserrat_700Bold',
    },
});

export default LocationPickerScreen;
