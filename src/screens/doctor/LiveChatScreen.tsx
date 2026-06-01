import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform, Dimensions, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Colors, Typography } from '../../theme';
import { useTheme } from '../../contexts/ThemeContext';
import Animated, { FadeIn, FadeInRight, FadeInLeft, FadeInDown, FadeInUp } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { AppInput } from '../../components/common/AppInput';

const { width } = Dimensions.get('window');

interface Message {
  id: string;
  text?: string;
  image?: string;
  file?: { name: string; size: number };
  sender: 'user' | 'doctor';
  time: string;
}

export default function LiveChatScreen() {
  const { colors, bigTextMode } = useTheme();
  const router = useRouter();
  const [inputText, setInputText] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', text: "Hello! I'm Dr. Sarah. How can I help you today?", sender: 'doctor', time: '10:00 AM' },
    { id: '2', text: "Hi Doctor, I've been feeling a bit of chest tightness since morning.", sender: 'user', time: '10:02 AM' },
    { id: '3', text: "I see. Have you had any strenuous activity or high stress levels recently?", sender: 'doctor', time: '10:03 AM' },
  ]);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleSend = (text?: string, image?: string, file?: { name: string; size: number }) => {
    if (text?.trim() || image || file) {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: text,
        image: image,
        file: file,
        sender: 'user',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([...messages, newMessage]);
      setInputText('');
      setShowAttachMenu(false);
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleAttach = async () => {
    setShowAttachMenu(false);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      handleSend(undefined, result.assets[0].uri);
    }
  };

  const handleFileAttach = async () => {
    setShowAttachMenu(false);
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });

    if (!result.canceled) {
      handleSend(undefined, undefined, { 
        name: result.assets[0].name, 
        size: result.assets[0].size || 0 
      });
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.divider }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <View style={styles.doctorAvatar}>
              <Ionicons name="person" size={24} color="#FFF" />
              <View style={styles.onlineStatus} />
            </View>
            <View>
              <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Dr. Sarah Ahmed</Text>
              <Text style={[Typography.caption(bigTextMode), { color: Colors.primary }]}>Online</Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.headerIcon} 
            onPress={() => router.push('/video-consult')}
          >
            <Ionicons name="videocam" size={24} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView 
          ref={scrollViewRef}
          style={styles.chatArea}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.map((msg, index) => (
            <Animated.View 
              key={msg.id}
              entering={msg.sender === 'user' ? FadeInRight : FadeInLeft}
              style={[
                styles.messageWrap,
                msg.sender === 'user' ? styles.userMsgWrap : styles.doctorMsgWrap
              ]}
            >
              <LinearGradient
                colors={msg.sender === 'user' ? [Colors.primary, '#6C63FF'] : [colors.surface, colors.surface]}
                style={[
                  styles.messageBubble,
                  msg.sender === 'user' ? styles.userBubble : styles.doctorBubble,
                  msg.sender !== 'user' && { borderWidth: 1, borderColor: colors.cardBorder }
                ]}
              >
                {msg.image && (
                  <Image source={{ uri: msg.image }} style={styles.messageImage} resizeMode="cover" />
                )}
                {msg.file && (
                  <View style={[styles.fileBubble, { backgroundColor: msg.sender === 'user' ? 'rgba(255,255,255,0.1)' : colors.background }]}>
                    <View style={styles.fileIconWrap}>
                      <Ionicons name="document-text" size={24} color={msg.sender === 'user' ? '#FFF' : Colors.primary} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.fileName, { color: msg.sender === 'user' ? '#FFF' : colors.text }]} numberOfLines={1}>
                        {msg.file.name}
                      </Text>
                      <Text style={[styles.fileSize, { color: msg.sender === 'user' ? 'rgba(255,255,255,0.7)' : colors.textMuted }]}>
                        {(msg.file.size / 1024).toFixed(1)} KB
                      </Text>
                    </View>
                    <Ionicons name="download-outline" size={20} color={msg.sender === 'user' ? '#FFF' : colors.textMuted} />
                  </View>
                )}
                {msg.text && (
                  <Text style={[
                    styles.messageText,
                    { color: msg.sender === 'user' ? '#FFF' : colors.text }
                  ]}>
                    {msg.text}
                  </Text>
                )}
              </LinearGradient>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>{msg.time}</Text>
            </Animated.View>
          ))}
        </ScrollView>

        {/* Attachment Menu */}
        {showAttachMenu && (
          <View style={styles.overlayContainer}>
            <TouchableOpacity 
              activeOpacity={1} 
              style={styles.overlayClose} 
              onPress={() => setShowAttachMenu(false)} 
            />
            <Animated.View 
              entering={FadeInDown.springify().damping(15)} 
              exiting={FadeInDown}
              style={[styles.attachMenu, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            >
              <Text style={[styles.attachMenuTitle, { color: colors.textMuted }]}>SEND MEDIA</Text>
              
              <View style={styles.attachMenuGrid}>
                <Animated.View entering={FadeInUp.delay(100).springify()}>
                  <TouchableOpacity style={styles.attachIconBtn} onPress={handleAttach}>
                    <LinearGradient colors={['#4D96FF', '#3883F0']} style={styles.attachIconBg}>
                      <Ionicons name="image" size={24} color="#FFF" />
                    </LinearGradient>
                    <Text style={[styles.attachLabel, { color: colors.text }]}>Gallery</Text>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View entering={FadeInUp.delay(200).springify()}>
                  <TouchableOpacity style={styles.attachIconBtn} onPress={() => {}}>
                    <LinearGradient colors={['#FF6B6B', '#EE5253']} style={styles.attachIconBg}>
                      <Ionicons name="camera" size={24} color="#FFF" />
                    </LinearGradient>
                    <Text style={[styles.attachLabel, { color: colors.text }]}>Camera</Text>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View entering={FadeInUp.delay(300).springify()}>
                  <TouchableOpacity style={styles.attachIconBtn} onPress={handleFileAttach}>
                    <LinearGradient colors={['#10AC84', '#019467']} style={styles.attachIconBg}>
                      <Ionicons name="document-text" size={24} color="#FFF" />
                    </LinearGradient>
                    <Text style={[styles.attachLabel, { color: colors.text }]}>Files</Text>
                  </TouchableOpacity>
                </Animated.View>

                <Animated.View entering={FadeInUp.delay(400).springify()}>
                  <TouchableOpacity style={styles.attachIconBtn} onPress={() => {}}>
                    <LinearGradient colors={['#FF9F43', '#F39C12']} style={styles.attachIconBg}>
                      <Ionicons name="location" size={24} color="#FFF" />
                    </LinearGradient>
                    <Text style={[styles.attachLabel, { color: colors.text }]}>Location</Text>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </Animated.View>
          </View>
        )}

        {/* Input */}
        <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderTopColor: colors.divider }]}>
          <TouchableOpacity style={styles.attachBtn} onPress={() => setShowAttachMenu(!showAttachMenu)}>
            <Animated.View style={{ transform: [{ rotate: showAttachMenu ? '45deg' : '0deg' }] }}>
              <Ionicons name="add" size={28} color={showAttachMenu ? Colors.primary : colors.textMuted} />
            </Animated.View>
          </TouchableOpacity>
          <AppInput
            placeholder="Type a message..."
            value={inputText}
            onChangeText={setInputText}
            multiline
            containerStyle={{ flex: 1, marginBottom: 0 }}
            style={{ maxHeight: 100 }}
          />
          <TouchableOpacity 
            style={[styles.sendBtn, { backgroundColor: inputText.trim() ? Colors.primary : colors.divider }]}
            onPress={() => handleSend(inputText)}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  doctorAvatar: { 
    width: 45, 
    height: 45, 
    borderRadius: 22.5, 
    backgroundColor: Colors.primary, 
    alignItems: 'center', 
    justifyContent: 'center',
    marginRight: 12
  },
  onlineStatus: { 
    position: 'absolute', 
    bottom: 2, 
    right: 2, 
    width: 10, 
    height: 10, 
    borderRadius: 5, 
    backgroundColor: '#4CD964',
    borderWidth: 2,
    borderColor: '#FFF'
  },
  headerIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },

  chatArea: { flex: 1 },
  chatContent: { padding: 20, gap: 15 },
  messageWrap: { maxWidth: '80%', marginBottom: 10 },
  userMsgWrap: { alignSelf: 'flex-end' },
  doctorMsgWrap: { alignSelf: 'flex-start' },
  messageBubble: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 20 },
  userBubble: { borderBottomRightRadius: 4 },
  doctorBubble: { borderBottomLeftRadius: 4 },
  messageText: { fontSize: 16, lineHeight: 22 },
  timeText: { fontSize: 11, marginTop: 4, alignSelf: 'flex-end' },

  inputContainer: { 
    flexDirection: 'row', 
    alignItems: 'flex-end', 
    paddingHorizontal: 15, 
    paddingVertical: 12, 
    borderTopWidth: 1,
    gap: 10
  },
  attachBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  sendBtn: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    alignItems: 'center', 
    justifyContent: 'center',
    marginBottom: 6
  },
  messageImage: {
    width: width * 0.6,
    height: 200,
    borderRadius: 12,
    marginBottom: 8,
  },
  fileBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 15,
    minWidth: 200,
    marginBottom: 5,
  },
  fileIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: { fontSize: 14, fontWeight: '600' },
  fileSize: { fontSize: 11, marginTop: 2 },
  
  attachMenu: {
    width: '90%',
    alignSelf: 'center',
    borderRadius: 25,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 20,
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    bottom: 80,
    left: 0,
    right: 0,
    justifyContent: 'flex-end',
    zIndex: 1000,
  },
  overlayClose: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  attachMenuTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 15,
    textAlign: 'center',
  },
  attachMenuGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  attachIconBtn: {
    alignItems: 'center',
    gap: 8,
  },
  attachIconBg: {
    width: 55,
    height: 55,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  attachLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
