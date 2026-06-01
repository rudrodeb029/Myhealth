import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography } from '../../theme';
import { useTheme } from '../../contexts/ThemeContext';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function VideoConsultationScreen() {
  const { colors, bigTextMode } = useTheme();
  const router = useRouter();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isCallEnded, setIsCallEnded] = useState(false);
  const [finalDuration, setFinalDuration] = useState('');

  useEffect(() => {
    if (isCallEnded) return;
    const interval = setInterval(() => {
      setTimer(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCallEnded]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    setFinalDuration(formatTime(timer));
    setIsCallEnded(true);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#000' }]}>
      <StatusBar barStyle="light-content" />
      
      {/* Main Video (Mocking Dr. Sarah) */}
      <View style={styles.mainVideo}>
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.6)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.doctorPlaceholder}>
          <Ionicons name="person" size={80} color="rgba(255,255,255,0.3)" />
          <Text style={styles.doctorName}>Dr. Sarah Ahmed</Text>
          <Text style={styles.specialty}>Cardiologist</Text>
        </View>
      </View>

      {/* User Video (Small Overlay) */}
      <Animated.View entering={FadeIn.delay(500)} style={styles.userVideo}>
        {isVideoOff ? (
          <View style={styles.videoOffOverlay}>
            <Ionicons name="videocam-off" size={24} color="#FFF" />
          </View>
        ) : (
          <LinearGradient colors={['#2C3E50', '#000']} style={StyleSheet.absoluteFill} />
        )}
        <View style={styles.userVideoTag}>
          <Text style={styles.userVideoText}>You</Text>
        </View>
      </Animated.View>

      {/* Top Header */}
      <Animated.View entering={FadeInDown} style={styles.header}>
        <View style={styles.timerBadge}>
          <View style={styles.liveIndicator} />
          <Text style={styles.timerText}>{formatTime(timer)}</Text>
        </View>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {}}>
          <Ionicons name="settings-outline" size={24} color="#FFF" />
        </TouchableOpacity>
      </Animated.View>

      {/* Bottom Controls */}
      {!isCallEnded && (
        <Animated.View entering={FadeInUp.delay(300)} style={styles.controlsContainer}>
          <View style={styles.controlsInner}>
            <TouchableOpacity 
              style={[styles.controlBtn, isMuted && styles.controlBtnActive]} 
              onPress={() => setIsMuted(!isMuted)}
            >
              <Ionicons name={isMuted ? "mic-off" : "mic"} size={26} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.controlBtn, isVideoOff && styles.controlBtnActive]} 
              onPress={() => setIsVideoOff(!isVideoOff)}
            >
              <Ionicons name={isVideoOff ? "videocam-off" : "videocam"} size={26} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.endCallBtn} 
              onPress={handleEndCall}
            >
              <Ionicons name="call" size={32} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.controlBtn}>
              <Ionicons name="chatbubble-ellipses" size={26} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.controlBtn}>
              <Ionicons name="camera-reverse" size={26} color="#FFF" />
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {/* Call Summary Overlay */}
      {isCallEnded && (
        <View style={styles.summaryOverlay}>
          <LinearGradient
            colors={['rgba(0,0,0,0.85)', 'rgba(0,0,0,0.95)']}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View entering={FadeInDown.springify()} style={styles.summaryContent}>
            <View style={styles.successIconWrap}>
              <Ionicons name="checkmark-circle" size={80} color="#4CD964" />
            </View>
            <Text style={styles.summaryTitle}>Consultation Ended</Text>
            <Text style={styles.summarySubtitle}>Thank you for choosing HealthMind AI</Text>
            
            <View style={[styles.durationCard, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <Text style={styles.durationLabel}>Total Duration</Text>
              <Text style={styles.durationValue}>{finalDuration}</Text>
            </View>

            <TouchableOpacity 
              style={styles.closeBtn}
              onPress={() => router.back()}
            >
              <LinearGradient
                colors={[Colors.primary, '#6C63FF']}
                style={styles.closeBtnGradient}
              >
                <Text style={styles.closeBtnText}>Back to Dashboard</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mainVideo: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  doctorPlaceholder: { alignItems: 'center' },
  doctorName: { color: '#FFF', fontSize: 24, fontWeight: '700', marginTop: 15 },
  specialty: { color: 'rgba(255,255,255,0.7)', fontSize: 16 },
  
  userVideo: { 
    position: 'absolute', 
    top: 60, 
    right: 20, 
    width: 120, 
    height: 180, 
    borderRadius: 15, 
    overflow: 'hidden',
    backgroundColor: '#333',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)'
  },
  videoOffOverlay: { flex: 1, backgroundColor: '#222', justifyContent: 'center', alignItems: 'center' },
  userVideoTag: { position: 'absolute', bottom: 10, left: 10, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  userVideoText: { color: '#FFF', fontSize: 10, fontWeight: '600' },

  header: { 
    position: 'absolute', 
    top: 60, 
    left: 20, 
    right: 20, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  timerBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(0,0,0,0.6)', 
    paddingHorizontal: 12, 
    paddingVertical: 6, 
    borderRadius: 20 
  },
  liveIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.healthRed, marginRight: 8 },
  timerText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },

  controlsContainer: { 
    position: 'absolute', 
    bottom: 40, 
    left: 0, 
    right: 0, 
    alignItems: 'center' 
  },
  controlsInner: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.15)', 
    padding: 20, 
    borderRadius: 40, 
    gap: 15 
  },
  controlBtn: { 
    width: 50, 
    height: 50, 
    borderRadius: 25, 
    backgroundColor: 'rgba(255,255,255,0.1)', 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  controlBtnActive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  endCallBtn: { 
    width: 65, 
    height: 65, 
    borderRadius: 35, 
    backgroundColor: Colors.healthRed, 
    alignItems: 'center', 
    justifyContent: 'center',
    transform: [{ rotate: '135deg' }]
  },

  summaryOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
  },
  summaryContent: {
    width: '85%',
    alignItems: 'center',
    padding: 30,
    borderRadius: 30,
  },
  successIconWrap: {
    marginBottom: 20,
  },
  summaryTitle: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
  },
  summarySubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
  },
  durationCard: {
    marginTop: 40,
    paddingVertical: 20,
    paddingHorizontal: 40,
    borderRadius: 20,
    alignItems: 'center',
    width: '100%',
  },
  durationLabel: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  durationValue: {
    color: '#FFF',
    fontSize: 48,
    fontWeight: '700',
    marginTop: 5,
  },
  closeBtn: {
    marginTop: 40,
    width: '100%',
    height: 60,
  },
  closeBtnGradient: {
    flex: 1,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
