import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Platform, ScrollView, Modal } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight, FadeOutLeft, Layout, FadeInDown } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

import { useNotifications, Notification } from '../src/contexts/NotificationContext';
import { useTheme } from '../src/contexts/ThemeContext';
import { useFamily } from '../src/contexts/FamilyContext';
import { Typography } from '../src/theme/typography';
import { Colors } from '../src/theme/colors';
import { Shadows } from '../src/theme/spacing';

const CATEGORIES = ['All', 'Family', 'Medication', 'Health'];

export default function NotificationsScreen() {
  const { colors, bigTextMode } = useTheme();
  const { notifications, removeNotification, markAsRead, markAllAsRead } = useNotifications();
  const { acceptRequest, declineRequest } = useFamily();
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const router = useRouter();

  const filteredNotifications = notifications.filter(n => {
    if (activeCategory === 'All') return true;
    if (activeCategory === 'Family') return n.type === 'family_request';
    if (activeCategory === 'Medication') return n.type.startsWith('medication');
    if (activeCategory === 'Health') return n.type === 'ai_insight';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'family_request': return { name: 'people', color: Colors.primary };
      case 'medication_missed': return { name: 'warning', color: Colors.healthRed };
      case 'medication_reminder': return { name: 'time', color: Colors.accent };
      case 'ai_insight': return { name: 'sparkles', color: Colors.moodHappy };
      default: return { name: 'notifications', color: colors.textSecondary };
    }
  };

  const renderNotification = ({ item, index }: { item: Notification, index: number }) => {
    const icon = getIcon(item.type);
    
    return (
      <Animated.View 
        entering={FadeInRight.delay(index * 100)}
        exiting={FadeOutLeft}
        layout={Layout.springify()}
        style={[
          styles.card, 
          { backgroundColor: colors.surface, borderLeftColor: icon.color },
          !item.read && styles.unreadCard
        ]}
      >
        <TouchableOpacity 
          style={styles.cardContent}
          onPress={() => {
            markAsRead(item.id);
            setSelectedNotification(item);
          }}
        >
          <View style={[styles.iconContainer, { backgroundColor: icon.color + '15' }]}>
            <Ionicons name={icon.name as any} size={22} color={icon.color} />
          </View>
          
          <View style={styles.textContainer}>
            <View style={styles.titleRow}>
              <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700' }]}>
                {item.title}
              </Text>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>
                {formatTime(item.timestamp)}
              </Text>
            </View>
            <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, marginTop: 4 }]} numberOfLines={2}>
              {item.message}
            </Text>

            {item.type === 'family_request' && (
              <View style={styles.actionRow}>
                <TouchableOpacity 
                  style={[styles.actionButton, { backgroundColor: Colors.primary }]}
                  onPress={() => {
                    acceptRequest(item.data?.familyMemberId);
                    removeNotification(item.id);
                  }}
                >
                  <Text style={styles.actionButtonText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.actionButton, { backgroundColor: colors.cardBorder }]}
                  onPress={() => {
                    declineRequest(item.data?.familyMemberId);
                    removeNotification(item.id);
                  }}
                >
                  <Text style={[styles.actionButtonText, { color: colors.text }]}>Decline</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.removeBtn}
          onPress={() => removeNotification(item.id)}
        >
          <Ionicons name="close-circle-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ 
        headerShown: false,
      }} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.divider }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Notifications</Text>
        <TouchableOpacity onPress={markAllAsRead}>
          <Text style={[Typography.bodySmall(bigTextMode), { color: Colors.primary, fontWeight: '600' }]}>Mark all read</Text>
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryContent}>
          {CATEGORIES.map(cat => (
            <TouchableOpacity 
              key={cat}
              onPress={() => setActiveCategory(cat)}
              style={[
                styles.categoryTab,
                { backgroundColor: activeCategory === cat ? Colors.primary : colors.surface, borderColor: colors.cardBorder },
                activeCategory === cat && Shadows.sm
              ]}
            >
              <Text style={[
                Typography.bodySmall(bigTextMode),
                { color: activeCategory === cat ? '#FFF' : colors.textSecondary, fontWeight: '600' }
              ]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {notifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="notifications-off-outline" size={80} color={colors.cardBorder} />
          <Text style={[Typography.h4(bigTextMode), { color: colors.textSecondary, marginTop: 16 }]}>
            All caught up!
          </Text>
          <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginTop: 8 }]}>
            We'll notify you when something important happens.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredNotifications}
          keyExtractor={item => item.id}
          renderItem={renderNotification}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Detail Modal */}
      <Modal
        visible={!!selectedNotification}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedNotification(null)}
      >
        <View style={styles.modalOverlay}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <Animated.View 
            entering={FadeInDown.springify()}
            style={[styles.modalContent, { backgroundColor: colors.surface }]}
          >
            {selectedNotification && (
              <>
                <View style={[styles.modalHeader, { borderBottomColor: colors.divider }]}>
                  <View style={[styles.iconContainer, { backgroundColor: getIcon(selectedNotification.type).color + '15' }]}>
                    <Ionicons 
                      name={getIcon(selectedNotification.type).name as any} 
                      size={28} 
                      color={getIcon(selectedNotification.type).color} 
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[Typography.h4(bigTextMode), { color: colors.text }]}>
                      {selectedNotification.title}
                    </Text>
                    <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>
                      {selectedNotification.timestamp.toLocaleString()}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedNotification(null)}>
                    <Ionicons name="close" size={24} color={colors.text} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalScroll}>
                  <Text style={[Typography.body(bigTextMode), { color: colors.text, lineHeight: 24 }]}>
                    {selectedNotification.message}
                  </Text>

                  {selectedNotification.type === 'family_request' && (
                    <View style={styles.modalActionRow}>
                      <TouchableOpacity 
                        style={[styles.modalActionButton, { backgroundColor: Colors.primary }]}
                        onPress={() => {
                          acceptRequest(selectedNotification.data?.familyMemberId);
                          removeNotification(selectedNotification.id);
                          setSelectedNotification(null);
                        }}
                      >
                        <Text style={styles.modalActionText}>Accept Request</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.modalActionButton, { backgroundColor: colors.cardBorder, marginTop: 10 }]}
                        onPress={() => {
                          declineRequest(selectedNotification.data?.familyMemberId);
                          removeNotification(selectedNotification.id);
                          setSelectedNotification(null);
                        }}
                      >
                        <Text style={[styles.modalActionText, { color: colors.text }]}>Decline</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {selectedNotification.type.startsWith('medication') && (
                    <TouchableOpacity 
                      style={[styles.modalActionButton, { backgroundColor: Colors.primary, marginTop: 20 }]}
                      onPress={() => {
                        setSelectedNotification(null);
                        router.push('/(tabs)/medication');
                      }}
                    >
                      <Text style={styles.modalActionText}>Go to Medicine Schedule</Text>
                    </TouchableOpacity>
                  )}
                </ScrollView>
              </>
            )}
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function formatTime(date: Date) {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return date.toLocaleDateString();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryContainer: {
    paddingVertical: 15,
  },
  categoryContent: {
    paddingHorizontal: 20,
  },
  categoryTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  card: {
    flexDirection: 'row',
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    ...Shadows.md,
  },
  unreadCard: {
    borderWidth: 1,
    borderColor: Colors.primary + '30',
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    padding: 16,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  actionButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 10,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  removeBtn: {
    padding: 10,
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderRadius: 24,
    maxHeight: '80%',
    overflow: 'hidden',
    ...Shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  modalScroll: {
    padding: 20,
  },
  modalActionRow: {
    marginTop: 30,
  },
  modalActionButton: {
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActionText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  }
});
