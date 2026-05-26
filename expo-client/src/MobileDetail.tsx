import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, ImageBackground, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getSafeImageUri } from './mobileImages';
import { premiumPOIs } from './poiCatalog';
import { createTourismBookingInquiry } from './tourismApi';
import { MobileAuthUser } from './mobileFirebaseAuth';

export type MobileDetailItem = {
  id?: string;
  title: string;
  subtitle: string;
  image: string;
  rating: string;
  type?: string;
};

export function MobileDetail({ item, user, saved, onBack, onSave }: { item: MobileDetailItem; user?: MobileAuthUser | null; saved: boolean; onBack: () => void; onSave: () => void }) {
  const poi = premiumPOIs.find((entry) => entry.id === item.id || entry.title === item.title);
  const safeImage = getSafeImageUri(item.image);
  const [showInquiry, setShowInquiry] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [message, setMessage] = useState(`I am interested in ${item.title}. Please send details.`);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('');

  const submitInquiry = async () => {
    if (!customerName.trim() || !phone.trim()) {
      setStatus('Name and WhatsApp number are required.');
      return;
    }

    setIsSubmitting(true);
    setStatus('Sending inquiry...');
    const result = await createTourismBookingInquiry({
      customerName,
      phone,
      preferredDate: travelDate || undefined,
      message,
      source: item.type || 'mobile-detail',
      itemId: item.id,
      itemTitle: item.title,
      itemSubtitle: item.subtitle,
      userId: user?.uid,
      userEmail: user?.email,
      authMode: user?.mode || 'guest',
      createdFrom: 'expo-client',
    });

    if (result) {
      setStatus('Inquiry sent. Our booking team will contact you soon.');
      setCustomerName('');
      setPhone('');
      setTravelDate('');
      setMessage(`I am interested in ${item.title}. Please send details.`);
    } else {
      setStatus('Could not send inquiry now. Please try again later or use WhatsApp.');
    }
    setIsSubmitting(false);
  };

  return (
    <View style={styles.card}>
      <Pressable onPress={onBack} style={styles.back}>
        <Ionicons name="arrow-back" size={18} color="#fff" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <ImageBackground source={{ uri: safeImage }} style={styles.image} imageStyle={styles.imageRadius}>
        <View style={styles.overlay} />
        <Pressable onPress={onSave} style={styles.heart}>
          <Ionicons name="heart" size={20} color={saved ? '#d4af37' : '#fff'} />
        </Pressable>
        <View style={styles.rating}><Ionicons name="star" size={13} color="#d4af37" /><Text style={styles.ratingText}>{item.rating}</Text></View>
      </ImageBackground>

      <Text style={styles.kicker}>{poi?.category || 'Premium Detail'}</Text>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>

      {poi && (
        <View style={styles.metaWrap}>
          <MetaPill icon="location" text={`${poi.location}, ${poi.district}`} />
          <MetaPill icon="time" text={poi.bestTime} />
          <MetaPill icon="hourglass" text={poi.duration} />
          <MetaPill icon="diamond" text={poi.luxuryTag} />
          <MetaPill icon="people" text={poi.familyFriendly ? 'Family Friendly' : 'Adults Preferred'} />
          <MetaPill icon="git-branch" text={`${poi.category} Route`} />
        </View>
      )}

      {['Private travel planning', 'Luxury hotel and route support', 'Vehicle matching available', 'AI itinerary ready'].map((point) => (
        <View key={point} style={styles.bullet}><Ionicons name="checkmark-circle" size={18} color="#d4af37" /><Text style={styles.bulletText}>{point}</Text></View>
      ))}

      <View style={styles.actionRow}>
        <Pressable onPress={onSave} style={styles.secondaryButton}><Text style={styles.secondaryText}>{saved ? 'Saved' : 'Save'}</Text></Pressable>
        <Pressable onPress={() => setShowInquiry((value) => !value)} style={styles.goldButton}><Text style={styles.goldText}>{showInquiry ? 'Hide inquiry' : 'Request quote'}</Text></Pressable>
      </View>

      {showInquiry && (
        <View style={styles.inquiryBox}>
          <Text style={styles.inquiryTitle}>Booking inquiry</Text>
          {!!user?.email && <Text style={styles.accountText}>Signed in as {user.email}</Text>}
          <TextInput value={customerName} onChangeText={setCustomerName} placeholder="Your name" placeholderTextColor="rgba(255,255,255,0.35)" style={styles.input} />
          <TextInput value={phone} onChangeText={setPhone} placeholder="WhatsApp / phone" placeholderTextColor="rgba(255,255,255,0.35)" keyboardType="phone-pad" style={styles.input} />
          <TextInput value={travelDate} onChangeText={setTravelDate} placeholder="Preferred date optional" placeholderTextColor="rgba(255,255,255,0.35)" style={styles.input} />
          <TextInput value={message} onChangeText={setMessage} multiline placeholder="Message" placeholderTextColor="rgba(255,255,255,0.35)" style={[styles.input, styles.messageInput]} />
          {status ? <Text style={styles.status}>{status}</Text> : null}
          <Pressable onPress={submitInquiry} disabled={isSubmitting} style={[styles.submitButton, isSubmitting && styles.disabledButton]}>
            {isSubmitting ? <ActivityIndicator color="#080705" /> : <Text style={styles.submitText}>Send inquiry</Text>}
          </Pressable>
        </View>
      )}
    </View>
  );
}

function MetaPill({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return <View style={styles.metaPill}><Ionicons name={icon} size={12} color="#d4af37" /><Text style={styles.metaText}>{text}</Text></View>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 30, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 16 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  backText: { color: '#fff', fontWeight: '800' },
  image: { height: 260, borderRadius: 24, overflow: 'hidden' },
  imageRadius: { borderRadius: 24 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.20)' },
  heart: { position: 'absolute', top: 14, right: 14, width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center' },
  rating: { position: 'absolute', top: 14, left: 14, flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 99, backgroundColor: 'rgba(0,0,0,0.62)', paddingHorizontal: 11, paddingVertical: 7 },
  ratingText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  kicker: { color: '#d4af37', fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '900', marginTop: 18 },
  title: { color: '#fff', fontSize: 30, lineHeight: 36, fontWeight: '900', marginTop: 8 },
  subtitle: { color: 'rgba(255,255,255,0.62)', fontSize: 14, lineHeight: 22, marginTop: 8 },
  metaWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(212,175,55,0.14)', backgroundColor: 'rgba(255,255,255,0.04)', paddingHorizontal: 10, paddingVertical: 7 },
  metaText: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '800' },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  bulletText: { color: 'rgba(255,255,255,0.72)', fontSize: 14 },
  actionRow: { flexDirection: 'row', gap: 10, marginTop: 20 },
  secondaryButton: { flex: 0.7, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(212,175,55,0.25)', paddingVertical: 14, alignItems: 'center' },
  secondaryText: { color: '#d4af37', fontWeight: '900' },
  goldButton: { flex: 1, borderRadius: 18, backgroundColor: '#d4af37', paddingVertical: 14, alignItems: 'center' },
  goldText: { color: '#0b0905', fontWeight: '900' },
  inquiryBox: { marginTop: 16, borderRadius: 24, borderWidth: 1, borderColor: 'rgba(212,175,55,0.18)', backgroundColor: 'rgba(0,0,0,0.22)', padding: 14, gap: 10 },
  inquiryTitle: { color: '#fff', fontSize: 18, fontWeight: '900' },
  accountText: { color: 'rgba(255,255,255,0.55)', fontSize: 12, lineHeight: 18 },
  input: { minHeight: 46, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.05)', color: '#fff', paddingHorizontal: 12, paddingVertical: 10 },
  messageInput: { minHeight: 92, textAlignVertical: 'top' },
  status: { color: '#d4af37', fontSize: 12, lineHeight: 18 },
  submitButton: { borderRadius: 16, backgroundColor: '#d4af37', minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#080705', fontWeight: '900' },
  disabledButton: { opacity: 0.6 },
});
