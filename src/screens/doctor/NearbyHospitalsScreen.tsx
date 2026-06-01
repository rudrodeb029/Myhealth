import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, ScrollView, Platform, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Linking } from 'react-native';
import { Colors, Typography, Shadows } from '../../theme';
import { useTheme } from '../../contexts/ThemeContext';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, withRepeat, withTiming, withSequence, interpolate } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import HospitalMap from '../../components/map/HospitalMap';

const { width, height } = Dimensions.get('window');

const HOSPITALS = [
  { id: '1', name: 'City Central Hospital', type: 'Hospital', dist: '0.8 km', rating: 4.8, time: '5 mins', address: '123 Medical Plaza, Downtown', open: true, coordinate: { latitude: 37.78825, longitude: -122.4324 } },
  { id: '2', name: 'St. Mary\'s Emergency', type: 'Emergency', dist: '1.2 km', rating: 4.9, time: '8 mins', address: '45 Emergency Dr, Westside', open: true, coordinate: { latitude: 37.78925, longitude: -122.4354 } },
  { id: '3', name: 'Grace Memorial Clinic', type: 'Clinic', dist: '2.5 km', rating: 4.6, time: '15 mins', address: '89 Wellness Blvd, Eastview', open: true, coordinate: { latitude: 37.78525, longitude: -122.4304 } },
  { id: '4', name: 'Valley General Hospital', type: 'Hospital', dist: '15 km', rating: 4.5, time: '45 mins', address: '200 Oak St, Valley Village', open: true, coordinate: { latitude: 37.82000, longitude: -122.4800 } },
  { id: '5', name: 'North Star Clinic', type: 'Clinic', dist: '35 km', rating: 4.7, time: '1.5 hours', address: '77 Northway Ave, Uptown', open: true, coordinate: { latitude: 37.90000, longitude: -122.4000 } },
  { id: '6', name: 'Riverside Emergency', type: 'Emergency', dist: '80 km', rating: 4.4, time: '2.5 hours', address: '12 River Rd, Watercity', open: true, coordinate: { latitude: 38.10000, longitude: -122.3000 } },
  { id: '7', name: 'Sunset Specialist Center', type: 'Clinic', dist: '120 km', rating: 4.9, time: '3 hours', address: '55 Sunset Blvd, Beachside', open: true, coordinate: { latitude: 37.50000, longitude: -122.5000 } },
  { id: '8', name: 'Mountain View Hospital', type: 'Hospital', dist: '180 km', rating: 4.3, time: '4 hours', address: '101 Peak Dr, Hilltop', open: true, coordinate: { latitude: 38.30000, longitude: -122.1000 } },
  { id: '9', name: 'Capital City Medical', type: 'Hospital', dist: '250 km', rating: 4.8, time: '5 hours', address: '1 Main Sq, Capital City', open: true, coordinate: { latitude: 38.5816, longitude: -121.4944 } },
];

const CATEGORIES = ['All', 'Hospital', 'Clinic', 'Emergency'];

const INITIAL_REGION = {
  latitude: 37.78825,
  longitude: -122.4324,
  latitudeDelta: 0.015,
  longitudeDelta: 0.015,
};

const RadarSweep = ({ color }: { color: string }) => {
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: withRepeat(withTiming(3, { duration: 2000 }), -1, false) },
      ],
      opacity: withRepeat(withTiming(0, { duration: 2000 }), -1, false),
    };
  });

  return (
    <View style={styles.radarContainer}>
      <Animated.View style={[styles.radarRing, { borderColor: color }, animatedStyle]} />
      <Animated.View style={[styles.radarRing, { borderColor: color, animationDelay: '1000ms' } as any, animatedStyle]} />
    </View>
  );
};

export default function NearbyHospitalsScreen() {
  const { colors, bigTextMode } = useTheme();
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(true);
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
  const [mapRegion, setMapRegion] = useState(INITIAL_REGION);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const scrollRef = React.useRef<ScrollView>(null);
  const scrollX = React.useRef(0);

  const filteredHospitals = HOSPITALS.filter(hospital => {
    const matchesQuery = hospital.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         hospital.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || hospital.type === selectedCategory;
    return matchesQuery && matchesCategory;
  });

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setIsScanning(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      setMapRegion({
        ...INITIAL_REGION,
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      
      // Keep scanning for a bit for premium feel
      setTimeout(() => setIsScanning(false), 2000);
    })();
  }, []);

  useEffect(() => {
    if (!isScanning) {
      const interval = setInterval(() => {
        scrollX.current += 1;
        const maxScroll = (width * 0.85 + 20) * HOSPITALS.length - width;
        if (scrollX.current >= maxScroll) {
          scrollX.current = 0;
        }
        scrollRef.current?.scrollTo({ x: scrollX.current, animated: false });
      }, 30);
      return () => clearInterval(interval);
    }
  }, [isScanning]);

  const handleGetDirections = (hospital: typeof HOSPITALS[0]) => {
    const lat = hospital.coordinate.latitude;
    const lng = hospital.coordinate.longitude;
    const label = encodeURIComponent(hospital.name);
    
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:0,0?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
    });

    if (url) {
      Linking.canOpenURL(url).then(supported => {
        if (supported && Platform.OS !== 'web') {
          Linking.openURL(url);
        } else {
          // Fallback to Google Maps browser URL for web or if app is not installed
          const browserUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
          Linking.openURL(browserUrl);
        }
      });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.divider }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Nearest Hospitals</Text>
          <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>Locating emergency care near you</Text>
        </View>
        <TouchableOpacity style={styles.headerIcon}>
          <Ionicons name="options" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Search & Filters Overlay */}
      {!isScanning && (
        <View style={styles.searchOverlay}>
          <View style={[styles.searchBar, { backgroundColor: colors.surface, ...Shadows.md }]}>
            <Ionicons name="search" size={20} color={colors.textSecondary} />
            <TextInput
              placeholder="Search hospitals, clinics..."
              placeholderTextColor={colors.textSecondary}
              style={[styles.searchInput, { color: colors.text }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.filterBar}
            contentContainerStyle={styles.filterContent}
          >
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.filterTab,
                  { backgroundColor: selectedCategory === cat ? Colors.primary : colors.surface },
                  selectedCategory === cat ? Shadows.sm : {}
                ]}
              >
                <Text style={[
                  styles.filterText,
                  { color: selectedCategory === cat ? '#FFF' : colors.textSecondary }
                ]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Map View Area */}
      <View style={styles.mapContainer}>
        {isScanning ? (
          <>
            {/* Mock Map Grid while scanning */}
            <View style={styles.mapGrid}>
              {Array.from({ length: 12 }).map((_, i) => (
                <View key={i} style={[styles.gridLine, { top: (height / 12) * i, backgroundColor: colors.divider + '20' } ]} />
              ))}
              {Array.from({ length: 8 }).map((_, i) => (
                <View key={i} style={[styles.gridLineV, { left: (width / 8) * i, backgroundColor: colors.divider + '20' } ]} />
              ))}
            </View>
            <View style={styles.scanContainer}>
              <RadarSweep color={Colors.healthRed} />
              <View style={[styles.radarCenter, { backgroundColor: Colors.healthRed }]}>
                <Ionicons name="navigate" size={32} color="#FFF" />
              </View>
              <Animated.Text 
                entering={FadeIn.delay(300)} 
                style={[styles.scanText, { color: colors.text }]}
              >
                Locating hospitals near you...
              </Animated.Text>
            </View>
          </>
        ) : (
          <Animated.View entering={FadeIn.duration(800)} style={StyleSheet.absoluteFill}>
            <HospitalMap
              region={mapRegion}
              hospitals={filteredHospitals}
              userLocation={userLocation}
            />
          </Animated.View>
        )}
      </View>

      {!isScanning && (
        <Animated.View entering={FadeInDown.delay(300)} style={styles.listContainer}>
          <ScrollView 
            ref={scrollRef}
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            snapToInterval={width * 0.85 + 20}
            decelerationRate="fast"
            scrollEventThrottle={16}
          >
            {filteredHospitals.map((hospital) => (
              <TouchableOpacity 
                key={hospital.id}
                activeOpacity={0.9}
                onPress={() => handleGetDirections(hospital)}
                style={[styles.hospitalCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              >
                <View style={styles.cardHeader}>
                  <View style={[styles.hospitalIcon, { backgroundColor: Colors.healthRed + '15' }]}>
                    <Ionicons name="business" size={24} color={Colors.healthRed} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{hospital.name}</Text>
                    <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]} numberOfLines={1}>{hospital.address}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: '#4CD96420' }]}>
                    <Text style={{ color: '#4CD964', fontSize: 10, fontWeight: '700' }}>OPEN</Text>
                  </View>
                </View>

                <View style={[styles.cardDivider, { backgroundColor: colors.divider }]} />

                <View style={styles.cardFooter}>
                  <View style={styles.footerItem}>
                    <Ionicons name="navigate-outline" size={16} color={Colors.primary} />
                    <Text style={[styles.footerText, { color: colors.text }]}>{hospital.dist}</Text>
                  </View>
                  <View style={styles.footerItem}>
                    <Ionicons name="time-outline" size={16} color="#FFB800" />
                    <Text style={[styles.footerText, { color: colors.text }]}>{hospital.time}</Text>
                  </View>
                  <View style={styles.footerItem}>
                    <Ionicons name="star" size={16} color="#FFB800" />
                    <Text style={[styles.footerText, { color: colors.text }]}>{hospital.rating}</Text>
                  </View>
                </View>

                <TouchableOpacity 
                  onPress={() => handleGetDirections(hospital)}
                  style={[styles.directionsBtn, { backgroundColor: Colors.primary }]}
                >
                  <Ionicons name="map-outline" size={16} color="#FFF" />
                  <Text style={styles.directionsBtnText}>Get Directions</Text>
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 15, 
    borderBottomWidth: 1 
  },
  backBtn: { marginRight: 15 },
  headerIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },

  mapContainer: { flex: 1, position: 'relative', overflow: 'hidden' },
  mapGrid: { ...StyleSheet.absoluteFillObject },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1 },
  gridLineV: { position: 'absolute', top: 0, bottom: 0, width: 1 },

  scanContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  radarContainer: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  radarRing: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    borderWidth: 2, 
    position: 'absolute' 
  },
  radarCenter: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    alignItems: 'center', 
    justifyContent: 'center',
    shadowColor: Colors.healthRed,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10
  },
  scanText: { marginTop: 30, fontSize: 16, fontWeight: '600' },

  markerContainer: { alignItems: 'center' },
  markerIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  markerPin: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 0,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    alignSelf: 'center',
    marginTop: -1,
  },
  userMarker: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userMarkerPulse: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary + '30',
    position: 'absolute',
  },
  userMarkerInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: '#FFF',
  },

  listContainer: { 
    position: 'absolute', 
    bottom: 40, 
    left: 0, 
    right: 0 
  },
  scrollContent: { paddingHorizontal: 20, gap: 15 },
  hospitalCard: { 
    width: width * 0.85, 
    padding: 20, 
    borderRadius: 25, 
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  hospitalIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  cardDivider: { height: 1, marginVertical: 15 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 14, fontWeight: '600' },
  directionsBtn: {
    marginTop: 15,
    height: 45,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  directionsBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },

  searchOverlay: {
    position: 'absolute',
    top: 100, // Below header
    left: 0,
    right: 0,
    zIndex: 100,
    paddingHorizontal: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    height: 50,
    borderRadius: 25,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  filterBar: {
    marginTop: 15,
  },
  filterContent: {
    gap: 10,
    paddingRight: 40,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
  }
});
