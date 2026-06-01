import React from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { Colors } from '../../theme/colors';

interface HospitalMapProps {
  region: any;
  hospitals: any[];
  userLocation: any;
}

const HospitalMap = ({ region, hospitals, userLocation }: HospitalMapProps) => {
  // Pulse animation for user location
  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withRepeat(withSequence(withTiming(1.2, { duration: 1000 }), withTiming(1, { duration: 1000 })), -1, true) }],
    opacity: withRepeat(withSequence(withTiming(0.4, { duration: 1000 }), withTiming(0.7, { duration: 1000 })), -1, true),
  }));

  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={region}
    >
      <UrlTile
        urlTemplate="https://{s}.basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}.png"
        maximumZ={19}
        flipY={false}
      />
      
      {hospitals.map((hospital) => (
        <Marker
          key={hospital.id}
          coordinate={hospital.coordinate}
          title={hospital.name}
        >
          <View style={styles.markerContainer}>
            <View style={styles.markerPin}>
              <Ionicons name="medical" size={18} color="#FF4B4B" />
            </View>
            <View style={styles.markerArrow} />
          </View>
        </Marker>
      ))}

      {userLocation && (
        <Marker 
          coordinate={{
            latitude: userLocation.coords.latitude,
            longitude: userLocation.coords.longitude
          }}
        >
          <View style={styles.userMarkerContainer}>
            <Animated.View style={[styles.userMarkerPulse, pulseStyle]} />
            <View style={styles.userMarkerInner} />
          </View>
        </Marker>
      )}
    </MapView>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  markerArrow: {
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
    borderTopColor: '#FFF',
    marginTop: -1,
  },
  userMarkerContainer: {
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
});

export default HospitalMap;
