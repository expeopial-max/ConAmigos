import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export interface Participant {
  _id: string;
  name: string;
  avatar?: string;
}

export interface EventData {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string;
  price: string;
  category: string;
  attendees?: number;
  description?: string;
  ageRestriction?: number;
  startTime?: string;
  endTime?: string;
  dateStr?: string;
  reminder?: string;
  organizer?: { _id: string; name: string; avatar?: string } | string;
  participants?: Participant[];
  maxParticipants?: number;
}

interface EventCardProps {
  event: EventData;
  onPress?: () => void;
  variant?: 'vertical' | 'horizontal';
}

const AVATAR_COLORS = ['#FFD54F', '#F48FB1', '#4DD0E1', '#CE93D8'];
const SCREEN_W = Dimensions.get('window').width;

const EventCard: React.FC<EventCardProps> = ({ event, onPress, variant = 'vertical' }) => {
  if (variant === 'horizontal') {
    return <HorizontalCard event={event} onPress={onPress} />;
  }
  return <VerticalCard event={event} onPress={onPress} />;
};

/* ──────── Horizontal Card ──────── */
const HorizontalCard: React.FC<{ event: EventData; onPress?: () => void }> = ({ event, onPress }) => (
  <TouchableOpacity style={hS.card} onPress={onPress} activeOpacity={0.92}>
    <View style={hS.imgWrap}>
      <Image source={{ uri: event.image }} style={hS.img} />
      <View style={hS.badge}>
        <Text style={hS.badgeTxt}>{event.category}</Text>
      </View>
      <View style={hS.avatars}>
        {Array.from({ length: Math.min(event.attendees || 3, 4) }).map((_, i) => (
          <View key={i} style={[hS.av, { backgroundColor: AVATAR_COLORS[i], marginLeft: i > 0 ? -6 : 0 }]} />
        ))}
      </View>
    </View>
    <View style={hS.body}>
      <Text style={hS.title} numberOfLines={1}>{event.title}</Text>
      <View style={hS.infoRow}>
        <Text style={hS.info}>{event.date}</Text>
        <Ionicons name="location-outline" size={12} color={colors.mediumGray} />
        <Text style={hS.info} numberOfLines={1}>{event.location}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const hS = StyleSheet.create({
  card: {
    width: SCREEN_W * 0.72,
    backgroundColor: colors.white,
    borderRadius: 20,
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  imgWrap: {
    height: 160,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeTxt: { color: '#fff', fontSize: 10, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
  avatars: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
  },
  av: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  body: { padding: 12, paddingTop: 8 },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    fontFamily: 'Montserrat_700Bold',
    marginBottom: 4,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  info: { fontSize: 11, color: colors.mediumGray, fontFamily: 'Roboto_400Regular' },
});

/* ──────── Vertical Card ──────── */
const VerticalCard: React.FC<{ event: EventData; onPress?: () => void }> = ({ event, onPress }) => (
  <TouchableOpacity style={vS.card} onPress={onPress} activeOpacity={0.92}>
    <View style={vS.imgWrap}>
      <Image source={{ uri: event.image }} style={vS.img} />
      <View style={vS.badge}>
        <Text style={vS.badgeTxt}>{event.category}</Text>
      </View>
      <View style={vS.avatars}>
        {Array.from({ length: Math.min(event.attendees || 3, 4) }).map((_, i) => (
          <View key={i} style={[vS.av, { backgroundColor: AVATAR_COLORS[i], marginLeft: i > 0 ? -6 : 0 }]} />
        ))}
      </View>
      <TouchableOpacity style={vS.dots} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Ionicons name="ellipsis-vertical" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
    <View style={vS.body}>
      <Text style={vS.title} numberOfLines={1}>{event.title}</Text>
      <View style={vS.infoRow}>
        <Text style={vS.info}>{event.date}</Text>
        <Ionicons name="location-outline" size={12} color={colors.mediumGray} />
        <Text style={vS.info} numberOfLines={1}>{event.location}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const vS = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    backgroundColor: colors.white,
    borderRadius: 20,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },
  imgWrap: {
    height: 170,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  img: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeTxt: { color: '#fff', fontSize: 10, fontWeight: '700', fontFamily: 'Montserrat_700Bold' },
  avatars: {
    position: 'absolute',
    top: 10,
    right: 40,
    flexDirection: 'row',
  },
  av: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  dots: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
  body: { padding: 12, paddingTop: 8 },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    fontFamily: 'Montserrat_700Bold',
    marginBottom: 4,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  info: { fontSize: 12, color: colors.mediumGray, fontFamily: 'Roboto_400Regular' },
});

export default EventCard;