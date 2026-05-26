import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { BookingRequest, loadBookingRequests } from './BookingStorage';

const avatar = 'https://i.pravatar.cc/120?img=12';

export function ProfileBookingsScreen() {
  const [bookings, setBookings] = useState<BookingRequest[]>([]);

  useEffect(() => {
    let active = true;
    loadBookingRequests().then((items) => {
      if (active) setBookings(items);
    });
    return () => { active = false; };
  }, []);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Image source={{ uri: avatar }} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>Yasiru</Text>
          <Text style={styles.member}>Premium Member</Text>
        </View>
        <Ionicons name="settings-outline" size={22} color="#fff" />
      </View>

      <View style={styles.stats}>
        <Stat value={String(bookings.length)} label="Bookings" />
        <Stat value="47" label="Favorites" />
        <Stat value="12" label="Reviews" />
      </View>

      <Text style={styles.sectionTitle}>My Bookings</Text>
      <View style={styles.bookingList}>
        {bookings.length ? bookings.slice(0, 5).map((booking) => (
          <View key={booking.id} style={styles.bookingRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bookingTitle}>{booking.itemTitle}</Text>
              <Text style={styles.bookingMeta}>{booking.date} · {booking.travelers}</Text>
              {booking.price ? <Text style={styles.bookingPrice}>{booking.price}</Text> : null}
            </View>
            <Text style={styles.pending}>Pending</Text>
          </View>
        )) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No booking requests yet</Text>
            <Text style={styles.emptyText}>Submit a hotel, package, vehicle, or destination request and it will appear here.</Text>
          </View>
        )}
      </View>

      <View style={styles.menuBox}>
        {['Favorites', 'Payment Methods', 'Notifications', 'Settings', 'Help & Support'].map((item, index) => (
          <View key={item} style={[styles.menuRow, index === 4 && { borderBottomWidth: 0 }]}>
            <Text style={styles.menuText}>{item}</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.55)" />
          </View>
        ))}
      </View>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 120 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
  avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#f4b744' },
  name: { color: '#fff', fontSize: 20, fontWeight: '900' },
  member: { color: '#f4b744', marginTop: 3, fontSize: 12 },
  stats: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 24 },
  stat: { alignItems: 'center' },
  statValue: { color: '#fff', fontSize: 19, fontWeight: '900' },
  statLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 11, marginTop: 4 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginBottom: 12 },
  bookingList: { gap: 10, marginBottom: 18 },
  bookingRow: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 10 },
  bookingTitle: { color: '#fff', fontWeight: '900' },
  bookingMeta: { color: 'rgba(255,255,255,0.58)', fontSize: 11, marginTop: 4 },
  bookingPrice: { color: '#f4b744', fontSize: 12, marginTop: 5, fontWeight: '900' },
  pending: { color: '#071512', backgroundColor: '#f4b744', borderRadius: 999, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6, fontSize: 11, fontWeight: '900' },
  emptyBox: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 15 },
  emptyTitle: { color: '#fff', fontWeight: '900' },
  emptyText: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 18, marginTop: 6 },
  menuBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)' },
  menuRow: { minHeight: 49, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  menuText: { color: '#fff', flex: 1 },
});
