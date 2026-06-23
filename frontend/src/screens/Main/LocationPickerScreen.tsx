import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    StatusBar,
    Platform,
    FlatList,
    ActivityIndicator,
    Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

const STATUS_BAR_H = Platform.OS === 'android' ? StatusBar.currentHeight || 30 : 50;

// ── Dnipro popular places ──────────────────────────────────────────────────
const DNIPRO_SUGGESTIONS = [
    { id: '1', name: 'Victory Embankment, Dnipro',        lat: 48.4568, lng: 35.0490 },
    { id: '2', name: 'Central Park, Dnipro',               lat: 48.4658, lng: 35.0462 },
    { id: '3', name: 'Heroes of Maidan Square, Dnipro',    lat: 48.4600, lng: 35.0554 },
    { id: '4', name: 'Monastyrsky Island, Dnipro',         lat: 48.4494, lng: 35.0604 },
    { id: '5', name: 'Vantazh City Mall, Dnipro',          lat: 48.4764, lng: 35.0392 },
    { id: '6', name: 'DNU Student Palace, Dnipro',         lat: 48.4620, lng: 35.0400 },
    { id: '7', name: 'Amur-Nyzhnodniprovsk district, Dnipro', lat: 48.4340, lng: 35.0820 },
];

interface Suggestion {
    id: string;
    name: string;
    lat: number;
    lng: number;
}

interface LocationPickerScreenProps {
    navigation: any;
    route: any;
}

// ── Build Leaflet.js map HTML (OpenStreetMap — no API key) ─────────────────
const buildMapHtml = (lat: number, lng: number, zoom = 14) => `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body, #map { height: 100%; width: 100%; }
  .toast {
    position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
    background: rgba(255,255,255,0.96);
    border-radius: 20px; padding: 10px 18px;
    font-family: sans-serif; font-size: 13px; color: #1a1a1a;
    box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    max-width: 88vw; text-align: center; word-break: break-word;
    display: none; z-index: 9999;
  }
  .leaflet-control-zoom { border: none !important; }
  .leaflet-control-zoom a {
    width: 36px !important; height: 36px !important;
    line-height: 36px !important; font-size: 20px !important;
    border-radius: 50% !important; margin-bottom: 6px !important;
    box-shadow: 0 2px 8px rgba(0,0,0,0.18) !important;
  }
</style>
</head>
<body>
<div id="map"></div>
<div class="toast" id="toast"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var map = L.map('map', { zoomControl: true }).setView([${lat}, ${lng}], ${zoom});

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 19,
  }).addTo(map);

  // Custom orange pin icon
  var icon = L.divIcon({
    html: '<div style="width:18px;height:18px;border-radius:50%;background:#FF4E24;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35)"></div><div style="width:2px;height:10px;background:#FF4E24;margin:0 auto"></div>',
    className: '',
    iconSize: [20, 28],
    iconAnchor: [10, 28],
  });

  var marker = L.marker([${lat}, ${lng}], { icon: icon, draggable: true }).addTo(map);

  function reverseGeocode(lt, ln) {
    var url = 'https://nominatim.openstreetmap.org/reverse?format=json&lat=' + lt + '&lon=' + ln + '&accept-language=en';
    fetch(url, { headers: { 'Accept-Language': 'en' } })
      .then(function(r) { return r.json(); })
      .then(function(data) {
        var addr = data.display_name || (lt.toFixed(5) + ', ' + ln.toFixed(5));
        document.getElementById('toast').textContent = addr;
        document.getElementById('toast').style.display = 'block';
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ address: addr, lat: lt, lng: ln }));
        }
      })
      .catch(function() {
        var addr = lt.toFixed(5) + ', ' + ln.toFixed(5);
        document.getElementById('toast').textContent = addr;
        document.getElementById('toast').style.display = 'block';
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ address: addr, lat: lt, lng: ln }));
        }
      });
  }

  map.on('click', function(e) {
    marker.setLatLng(e.latlng);
    reverseGeocode(e.latlng.lat, e.latlng.lng);
  });

  marker.on('dragend', function(e) {
    var pos = e.target.getLatLng();
    reverseGeocode(pos.lat, pos.lng);
  });

  reverseGeocode(${lat}, ${lng});

  // Expose function so React Native can move marker programmatically
  window.moveTo = function(lt, ln) {
    map.setView([lt, ln], 15);
    marker.setLatLng([lt, ln]);
    reverseGeocode(lt, ln);
  };
</script>
</body>
</html>
`;

const LocationPickerScreen: React.FC<LocationPickerScreenProps> = ({ navigation }) => {
    const [query, setQuery] = useState('');
    const [mapLat, setMapLat] = useState(48.4647);
    const [mapLng, setMapLng] = useState(35.0462);
    const [pickedAddress, setPickedAddress] = useState('Victory Embankment, Dnipro');
    const [pickedLat, setPickedLat] = useState(48.4647);
    const [pickedLng, setPickedLng] = useState(35.0462);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [mapLoading, setMapLoading] = useState(true);

    const webViewRef = useRef<any>(null);

    let WebView: any = null;
    try { WebView = require('react-native-webview').WebView; } catch (_) {}

    const filtered = query.trim()
        ? DNIPRO_SUGGESTIONS.filter((l) =>
            l.name.toLowerCase().includes(query.toLowerCase())
          )
        : DNIPRO_SUGGESTIONS;

    const handleSelect = (loc: Suggestion) => {
        setQuery(loc.name);
        setPickedAddress(loc.name);
        setPickedLat(loc.lat);
        setPickedLng(loc.lng);
        setShowSuggestions(false);
        Keyboard.dismiss();
        // Move the map pin without reloading the page
        if (webViewRef.current) {
            webViewRef.current.injectJavaScript(
                `window.moveTo && window.moveTo(${loc.lat}, ${loc.lng}); true;`
            );
        }
    };

    const handleWebViewMessage = (event: any) => {
        try {
            const { address, lat, lng } = JSON.parse(event.nativeEvent.data);
            setPickedAddress(address);
            setPickedLat(lat);
            setPickedLng(lng);
        } catch (_) {}
    };

    const handleConfirm = () => {
        navigation.navigate('CreateEvent', {
            selectedLocation: { address: pickedAddress, lat: pickedLat, lng: pickedLng },
        });
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* ── Header ── */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Location</Text>
                <View style={{ width: 24 }} />
            </View>

            {/* ── Search ── */}
            <View style={styles.searchWrap}>
                <View style={styles.searchBox}>
                    <Ionicons name="search-outline" size={18} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search in Dnipro..."
                        placeholderTextColor="rgba(255,255,255,0.55)"
                        value={query}
                        onChangeText={(t) => { setQuery(t); setShowSuggestions(true); }}
                        onFocus={() => setShowSuggestions(true)}
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={() => { setQuery(''); setShowSuggestions(false); }}>
                            <Ionicons name="close-circle" size={18} color="rgba(255,255,255,0.7)" />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* ── Suggestions dropdown ── */}
            {showSuggestions && (
                <View style={styles.suggestionsCard}>
                    <FlatList
                        data={filtered}
                        keyExtractor={(item) => item.id}
                        keyboardShouldPersistTaps="always"
                        renderItem={({ item }) => (
                            <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSelect(item)}>
                                <Ionicons name="location-outline" size={18} color={colors.primary} style={{ marginRight: 10 }} />
                                <Text style={styles.sugName} numberOfLines={1}>{item.name}</Text>
                            </TouchableOpacity>
                        )}
                        ItemSeparatorComponent={() => <View style={styles.sep} />}
                    />
                </View>
            )}

            {/* ── Map ── */}
            <View style={styles.mapContainer}>
                {WebView ? (
                    <>
                        {mapLoading && (
                            <View style={styles.mapLoader}>
                                <ActivityIndicator size="large" color={colors.primary} />
                                <Text style={styles.mapLoaderText}>Loading map...</Text>
                            </View>
                        )}
                        <WebView
                            ref={webViewRef}
                            source={{ html: buildMapHtml(mapLat, mapLng) }}
                            style={{ flex: 1 }}
                            onMessage={handleWebViewMessage}
                            onLoadEnd={() => setMapLoading(false)}
                            javaScriptEnabled
                            domStorageEnabled
                            originWhitelist={['*']}
                            mixedContentMode="always"
                        />
                    </>
                ) : (
                    // Fallback when react-native-webview not installed
                    <View style={styles.mapFallback}>
                        <Ionicons name="map-outline" size={64} color={colors.primary} style={{ marginBottom: 16 }} />
                        <Text style={styles.mapFallbackTitle}>Install react-native-webview</Text>
                        <Text style={styles.mapFallbackText}>
                            Stop Expo, run in terminal:{'\n\n'}
                            <Text style={styles.mapFallbackCode}>npx expo install react-native-webview</Text>
                            {'\n\n'}then start again.
                        </Text>
                    </View>
                )}
            </View>

            {/* ── Bottom confirm ── */}
            <View style={styles.bottomCard}>
                <View style={styles.bottomRow}>
                    <View style={styles.pinCircle}>
                        <Ionicons name="location" size={22} color={colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.bottomName} numberOfLines={2}>{pickedAddress}</Text>
                        <Text style={styles.bottomSub}>{pickedLat.toFixed(4)}° N, {pickedLng.toFixed(4)}° E</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm} activeOpacity={0.85}>
                    <Text style={styles.confirmBtnText}>Select this place</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#F0EFED' },

    header: {
        backgroundColor: colors.primary,
        paddingTop: STATUS_BAR_H + 10,
        paddingBottom: 12,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backBtn: { padding: 4 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', fontFamily: 'Montserrat_700Bold' },

    searchWrap: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingBottom: 14 },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 9,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#fff',
        fontFamily: 'Roboto_400Regular',
        paddingVertical: 0,
    },

    suggestionsCard: {
        position: 'absolute',
        top: STATUS_BAR_H + 10 + 48 + 14 + 44 + 4,
        left: 0, right: 0,
        backgroundColor: '#fff',
        zIndex: 100,
        elevation: 6,
        maxHeight: 260,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    sugName: { fontSize: 14, color: colors.text, fontFamily: 'Roboto_400Regular', flex: 1 },
    sep: { height: 1, backgroundColor: '#F0EFED', marginLeft: 44 },

    mapContainer: { flex: 1, position: 'relative' },
    mapLoader: {
        position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
        justifyContent: 'center', alignItems: 'center',
        backgroundColor: '#E8E6E2', zIndex: 10,
    },
    mapLoaderText: { marginTop: 12, fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },

    mapFallback: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        padding: 32, backgroundColor: '#F8F7F5',
    },
    mapFallbackTitle: { fontSize: 18, fontWeight: '700', color: colors.text, fontFamily: 'Montserrat_700Bold', marginBottom: 12, textAlign: 'center' },
    mapFallbackText: { fontSize: 14, color: colors.textSecondary, fontFamily: 'Roboto_400Regular', textAlign: 'center', lineHeight: 22 },
    mapFallbackCode: { fontFamily: 'Roboto_400Regular', backgroundColor: '#F0EFED', color: colors.primary, fontWeight: '700' },

    bottomCard: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 34 : 20,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
    },
    bottomRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
    pinCircle: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: '#FFF0EB', justifyContent: 'center', alignItems: 'center',
    },
    bottomName: { fontSize: 14, fontWeight: '600', color: colors.text, fontFamily: 'Montserrat_600SemiBold', marginBottom: 2 },
    bottomSub: { fontSize: 12, color: colors.textSecondary, fontFamily: 'Roboto_400Regular' },
    confirmBtn: {
        backgroundColor: colors.primary,
        borderRadius: 30,
        paddingVertical: 16,
        alignItems: 'center',
    },
    confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
});

export default LocationPickerScreen;
