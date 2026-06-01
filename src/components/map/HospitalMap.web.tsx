import React from 'react';
import { View, StyleSheet } from 'react-native';

interface HospitalMapProps {
  region: any;
  hospitals: any[];
  userLocation: any;
}

const HospitalMap = ({ region, hospitals, userLocation }: HospitalMapProps) => {
  // Use a web-compatible OpenStreetMap iframe for a real map experience on web
  const lat = region?.latitude || 37.78825;
  const lng = region?.longitude || -122.4324;
  const zoom = 14;
  
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng-0.01}%2C${lat-0.01}%2C${lng+0.01}%2C${lat+0.01}&layer=mapnik&marker=${lat}%2C${lng}`;

  return (
    <View style={StyleSheet.absoluteFill}>
      <iframe
        width="100%"
        height="100%"
        frameBorder="0"
        scrolling="no"
        marginHeight={0}
        marginWidth={0}
        src={mapUrl}
        style={{ border: 0 }}
      />
    </View>
  );
};

export default HospitalMap;
