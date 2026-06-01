import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BookingRequest, loadBookingRequests } from './BookingStorage';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { loadMobileUser, clearMobileUser, type MobileUser } from './AuthStorage';
import { loadMobileFavorites, saveMobileFavorites } from './MobileStorage';
import { MobileFavorite } from './favorites';
import { getVerifiedPoiCoverImage } from './VerifiedPoiImageRegistry';
import { saveMobileLanguage, type MobileLanguage } from './mobileI18n';

const defaultAvatar = 'https://i.pravatar.cc/120?img=12';

type ProfileView = 'main' | 'favorites' | 'payments' | 'notifications' | 'settings' | 'help';

export function ProfileBookingsScreen() {
  const [view, setView] = useState<ProfileView>('main');
  const [user, setUser] = useState<MobileUser | null>(null);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [favorites, setFavorites] = useState<MobileFavorite[]>([]);
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);

  // Settings states
  const [editName, setEditName] = useState('');
  const [editContact, setEditContact] = useState('');
  
  // Help state
  const [supportMsg, setSupportMsg] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  const loadData = async () => {
    const loadedUser = await loadMobileUser();
    setUser(loadedUser);
    if (loadedUser) {
      setEditName(loadedUser.name);
      setEditContact(loadedUser.contact);
    }
    
    const loadedBookings = await loadBookingRequests();
    setBookings(loadedBookings);

    const loadedFavorites = await loadMobileFavorites(loadedUser?.id);
    setFavorites(loadedFavorites);

    const status = await getSubscriptionStatus();
    setSubStatus(status);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSaveSettings = async () => {
    if (user) {
      const updatedUser: MobileUser = {
        ...user,
        name: editName.trim() || user.name,
        contact: editContact.trim() || user.contact,
      };
      await saveMobileFavorites(favorites, user.id); // save active states
      setUser(updatedUser);
      setView('main');
    }
  };

  const handleLogout = async () => {
    await clearMobileUser();
    // Simple state reset as visual feedback. In a real navigation stack this pops the App gateway.
    setUser(null);
    setEditName('');
    setEditContact('');
    setBookings([]);
    setFavorites([]);
    setSubStatus('free');
    setView('main');
  };

  const handleRemoveFavorite = async (id: string) => {
    const nextFavorites = favorites.filter((f) => f.id !== id);
    setFavorites(nextFavorites);
    await saveMobileFavorites(nextFavorites, user?.id);
  };

  const handleLanguageChange = async (lang: MobileLanguage) => {
    await saveMobileLanguage(lang);
    // Visual indicator of saved lang
  };

  if (showPaywall) {
    return (
      <SubscriptionPaywallScreen
        onSubscribe={async () => {
          await setSubscriptionStatus('royal');
          setSubStatus('royal');
          setShowPaywall(false);
        }}
        onSkip={() => setShowPaywall(false)}
        onRestore={async () => {
          await setSubscriptionStatus('royal');
          setSubStatus('royal');
          setShowPaywall(false);
        }}
      />
    );
  }

  // --- Sub-View: Favorites ---
  if (view === 'favorites') {
    return (
      <View style={styles.screen}>
        <TopBar title="My Favorites" onBack={() => setView('main')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          {favorites.length ? (
            favorites.map((fav) => {
              const cover = fav.type === 'poi' ? getVerifiedPoiCoverImage(fav.id) : null;
              return (
                <View key={fav.id} style={styles.favRow}>
                  {cover ? (
                    <Image source={cover.source} style={styles.favThumb} />
                  ) : (
                    <View style={styles.favIconPlaceholder}>
                      <Ionicons name="heart" size={20} color="#f4b744" />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.favTitle}>{fav.title}</Text>
                    <Text style={styles.favType}>{fav.type.toUpperCase()}</Text>
                  </View>
                  <Pressable onPress={() => handleRemoveFavorite(fav.id)} style={styles.removeBtn}>
                    <Ionicons name="trash-outline" size={18} color="#ff7b7b" />
                  </Pressable>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyBox}>
              <Ionicons name="heart-outline" size={32} color="#f4b744" style={{ alignSelf: 'center', marginBottom: 10 }} />
              <Text style={styles.emptyTitle}>Your collection is empty</Text>
              <Text style={styles.emptyText}>Tap the heart on POIs, hotels, packages, or vehicles to build your custom Sri Lanka list.</Text>
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  // --- Sub-View: Payments ---
  if (view === 'payments') {
    return (
      <View style={styles.screen}>
        <TopBar title="Payment Methods" onBack={() => setView('main')} />
        <View style={styles.cardContainer}>
          <LinearGradient
            colors={['#ffd275', '#f4b744', '#b58525']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.royalCard}
          >
            <View style={styles.cardTop}>
              <Text style={styles.cardBrand}>CEYLON ROYAL</Text>
              <Ionicons name="diamond" size={24} color="#00120f" />
            </View>
            <Text style={styles.cardTier}>{subStatus === 'royal' ? 'PLATINUM MEMBER' : 'PREMIUM GUEST'}</Text>
            <Text style={styles.cardNumber}>••••  ••••  ••••  8824</Text>
            <View style={styles.cardBottom}>
              <View>
                <Text style={styles.cardLabel}>CARD HOLDER</Text>
                <Text style={styles.cardValue}>{user?.name || 'YASIRU'}</Text>
              </View>
              <View>
                <Text style={styles.cardLabel}>CREDIT LIMIT</Text>
                <Text style={styles.cardValue}>$15,000 USD</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
        <Text style={styles.sectionTitle}>Active Billing</Text>
        <View style={styles.billingRow}>
          <Ionicons name="shield-checkmark" size={22} color="#f4b744" />
          <View style={{ flex: 1 }}>
            <Text style={styles.billingTitle}>Royal Subscription Status</Text>
            <Text style={styles.billingSub}>{subStatus === 'royal' ? 'Active ($1.99) · Manual renewal only (No auto-charge)' : 'In-active · Free Tier limit applied'}</Text>
          </View>
        </View>
      </View>
    );
  }

  // --- Sub-View: Notifications ---
  if (view === 'notifications') {
    return (
      <View style={styles.screen}>
        <TopBar title="Notifications" onBack={() => setView('main')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          {[
            { id: '1', title: 'Royal Concierge Ready', desc: 'Your personalized AI itinerary assistant has mapped 5 new historical attractions near Sigiriya.', time: '10m ago', icon: 'sparkles' },
            { id: '2', title: 'Booking Inquiry Received', desc: 'We have received your premium booking request for Heritance Kandalama. A royal agent will reach out shortly.', time: '2h ago', icon: 'receipt' },
            { id: '3', title: 'Welcome to Ceylon Royal', desc: 'Welcome to Sri Lanka\'s most elite travel concierge application. Tap explore to begin.', time: '1d ago', icon: 'ribbon' }
          ].map((notif) => (
            <View key={notif.id} style={styles.notifCard}>
              <View style={styles.notifIconWrap}>
                <Ionicons name={notif.icon as any} size={20} color="#f4b744" />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.notifHeader}>
                  <Text style={styles.notifTitle}>{notif.title}</Text>
                  <Text style={styles.notifTime}>{notif.time}</Text>
                </View>
                <Text style={styles.notifDesc}>{notif.desc}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  }

  // --- Sub-View: Settings ---
  if (view === 'settings') {
    return (
      <View style={styles.screen}>
        <TopBar title="Profile Settings" onBack={() => setView('main')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          <Text style={styles.fieldLabel}>Profile Name</Text>
          <TextInput value={editName} onChangeText={setEditName} style={styles.inputField} placeholder="Your Name" placeholderTextColor="rgba(255,255,255,0.4)" />

          <Text style={styles.fieldLabel}>Email Address</Text>
          <TextInput value={editContact} onChangeText={setEditContact} style={styles.inputField} placeholder="Your Email" placeholderTextColor="rgba(255,255,255,0.4)" />

          <Text style={styles.fieldLabel}>Subscription Tier</Text>
          <View style={styles.tierToggle}>
            <Pressable onPress={async () => { await setSubscriptionStatus('free'); setSubStatus('free'); }} style={[styles.tierBtn, subStatus === 'free' && styles.tierBtnActive]}>
              <Text style={[styles.tierBtnText, subStatus === 'free' && styles.tierBtnTextActive]}>Free Tier</Text>
            </Pressable>
            <Pressable onPress={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); }} style={[styles.tierBtn, subStatus === 'royal' && styles.tierBtnActive]}>
              <Text style={[styles.tierBtnText, subStatus === 'royal' && styles.tierBtnTextActive]}>Royal Plan</Text>
            </Pressable>
          </View>

          <Text style={styles.fieldLabel}>Switch App Language</Text>
          <View style={styles.langRow}>
            {(['en', 'si', 'ar'] as MobileLanguage[]).map((lang) => (
              <Pressable key={lang} onPress={() => handleLanguageChange(lang)} style={styles.langBtn}>
                <Text style={styles.langText}>{lang.toUpperCase()}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable onPress={handleSaveSettings} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save Changes</Text>
          </Pressable>

          <Pressable onPress={handleLogout} style={styles.logoutBtn}>
            <Ionicons name="log-out-outline" size={18} color="#ff7b7b" />
            <Text style={styles.logoutBtnText}>Logout / Sign Out</Text>
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  // --- Sub-View: Help & Support ---
  if (view === 'help') {
    return (
      <View style={styles.screen}>
        <TopBar title="Help & Support" onBack={() => setView('main')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          <Text style={styles.helpTitle}>Elite Travel Concierge support</Text>
          <Text style={styles.helpText}>As a premium guest, you have 24/7 direct access to our Colombo headquarter booking office. Let us arrange your vehicles, boutique hotels, or custom itineraries.</Text>

          <View style={styles.supportContact}>
            <View style={styles.contactRow}>
              <Ionicons name="call" size={18} color="#f4b744" />
              <Text style={styles.contactText}>+94 11 234 5678 (Ceylon HQ)</Text>
            </View>
            <View style={styles.contactRow}>
              <Ionicons name="mail" size={18} color="#f4b744" />
              <Text style={styles.contactText}>concierge@ceylonroyaltravels.com</Text>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Send Message to Concierge</Text>
          <TextInput
            value={supportMsg}
            onChangeText={setSupportMsg}
            placeholder="Describe your requested itinerary adjustments, custom routes, or support queries..."
            placeholderTextColor="rgba(255,255,255,0.4)"
            multiline
            style={[styles.inputField, { height: 110, textAlignVertical: 'top', paddingTop: 12 }]}
          />

          {supportSent ? (
            <View style={styles.supportSuccess}>
              <Ionicons name="checkmark-circle" size={18} color="#10b981" />
              <Text style={styles.successText}>Message transmitted! An agent will message you shortly.</Text>
            </View>
          ) : (
            <Pressable onPress={() => { setSupportSent(true); setSupportMsg(''); }} style={styles.saveBtn}>
              <Text style={styles.saveBtnText}>Send Message</Text>
            </Pressable>
          )}
        </ScrollView>
      </View>
    );
  }

  // --- Main View ---
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Image source={{ uri: user ? defaultAvatar : 'https://i.pravatar.cc/120?img=9' }} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{user?.name || 'Guest Explorer'}</Text>
          <Text style={styles.member}>{subStatus === 'royal' ? 'Royal Member ✓' : 'Free Plan Member'}</Text>
        </View>
        <Pressable onPress={() => setView('settings')}>
          <Ionicons name="settings-outline" size={22} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.stats}>
        <Stat value={String(bookings.length)} label="Bookings" onPress={() => setView('main')} />
        <Stat value={String(favorites.length)} label="Favorites" onPress={() => setView('favorites')} />
        <Stat value="12" label="Reviews" onPress={() => {}} />
      </View>

      {subStatus === 'free' ? (
        <Pressable onPress={() => setShowPaywall(true)} style={styles.upgradeCard}>
          <LinearGradient
            colors={['#f4b744', '#ffd275']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.upgradeCardGradient}
          >
            <View style={styles.upgradeCardContent}>
              <Ionicons name="ribbon" size={24} color="#00120f" />
              <View style={{ flex: 1 }}>
                <Text style={styles.upgradeCardTitle}>Ceylon Royal — $1.99/mo</Text>
                <Text style={styles.upgradeCardText}>Unlock unlimited AI travel concierge, priority booking & more!</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#00120f" />
            </View>
          </LinearGradient>
        </Pressable>
      ) : null}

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
        {[
          { label: 'Favorites', icon: 'heart', action: () => setView('favorites') },
          { label: 'Payment Methods', icon: 'card', action: () => setView('payments') },
          { label: 'Notifications', icon: 'notifications', action: () => setView('notifications') },
          { label: 'Settings', icon: 'settings', action: () => setView('settings') },
          { label: 'Help & Support', icon: 'help-circle', action: () => setView('help') }
        ].map((item, index) => (
          <Pressable key={item.label} onPress={item.action} style={[styles.menuRow, index === 4 && { borderBottomWidth: 0 }]}>
            <Ionicons name={item.icon as any} size={18} color="#f4b744" style={{ marginRight: 10 }} />
            <Text style={styles.menuText}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.55)" />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Stat({ value, label, onPress }: { value: string; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

function TopBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.topBar}>
      <Pressable onPress={onBack} style={styles.backBtn}>
        <Ionicons name="chevron-back" size={22} color="#fff" />
      </Pressable>
      <Text style={styles.topTitle}>{title}</Text>
      <View style={{ width: 38 }} />
    </View>
  );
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
  emptyTitle: { color: '#fff', fontWeight: '900', textAlign: 'center' },
  emptyText: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 18, marginTop: 6, textAlign: 'center' },
  menuBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)', marginTop: 15 },
  menuRow: { minHeight: 49, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' },
  menuText: { color: '#fff', flex: 1, fontSize: 14, fontWeight: '800' },
  upgradeCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
  upgradeCardGradient: { padding: 14 },
  upgradeCardContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  upgradeCardTitle: { color: '#00120f', fontWeight: '900', fontSize: 15 },
  upgradeCardText: { color: 'rgba(0,18,15,0.7)', fontSize: 11, fontWeight: '700', marginTop: 3 },
  
  // Custom views styles
  topBar: { height: 44, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' },
  topTitle: { color: '#fff', flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '900' },
  subScroll: { flex: 1 },
  
  // Settings view
  fieldLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 11, fontWeight: '900', letterSpacing: 1.5, marginTop: 15, marginBottom: 8 },
  inputField: { height: 50, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', color: '#fff', paddingHorizontal: 15, fontSize: 13, marginBottom: 5 },
  tierToggle: { flexDirection: 'row', gap: 10, marginTop: 5 },
  tierBtn: { flex: 1, height: 45, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center' },
  tierBtnActive: { borderColor: '#f4b744', backgroundColor: 'rgba(244,183,68,0.15)' },
  tierBtnText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, fontWeight: '800' },
  tierBtnTextActive: { color: '#f4b744', fontWeight: '900' },
  langRow: { flexDirection: 'row', gap: 8, marginTop: 5 },
  langBtn: { flex: 1, height: 45, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center' },
  langText: { color: '#fff', fontSize: 12, fontWeight: '900' },
  saveBtn: { height: 52, borderRadius: 14, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', marginTop: 30 },
  saveBtnText: { color: '#071512', fontWeight: '900', fontSize: 15 },
  logoutBtn: { height: 52, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,123,123,0.3)', backgroundColor: 'rgba(255,123,123,0.08)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 15, marginBottom: 50 },
  logoutBtnText: { color: '#ff7b7b', fontSize: 13, fontWeight: '900' },

  // Payments view
  cardContainer: { alignItems: 'center', marginBottom: 25 },
  royalCard: { width: '100%', height: 210, borderRadius: 20, padding: 22, justifyContent: 'space-between', shadowColor: '#f4b744', shadowOpacity: 0.25, shadowRadius: 15, elevation: 8 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardBrand: { color: '#00120f', fontWeight: '900', letterSpacing: 2, fontSize: 15 },
  cardTier: { color: 'rgba(0,18,15,0.6)', fontWeight: '800', fontSize: 11, marginTop: -20 },
  cardNumber: { color: '#00120f', fontSize: 20, fontWeight: '800', letterSpacing: 3, alignSelf: 'center', marginVertical: 10 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  cardLabel: { color: 'rgba(0,18,15,0.5)', fontSize: 9, fontWeight: '900', letterSpacing: 1.5 },
  cardValue: { color: '#00120f', fontSize: 13, fontWeight: '900', marginTop: 3 },
  billingRow: { borderRadius: 15, borderStyle: 'solid', borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)', backgroundColor: 'rgba(244,183,68,0.06)', padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12 },
  billingTitle: { color: '#fff', fontSize: 14, fontWeight: '900' },
  billingSub: { color: 'rgba(255,255,255,0.58)', fontSize: 11, marginTop: 4 },

  // Help view
  helpTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginBottom: 8 },
  helpText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, lineHeight: 20 },
  supportContact: { gap: 12, marginVertical: 20, padding: 15, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.04)', borderStyle: 'solid', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  contactText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  supportSuccess: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, padding: 12, borderRadius: 12, backgroundColor: 'rgba(16,185,129,0.1)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.2)' },
  successText: { color: '#10b981', fontSize: 12, fontWeight: '800' },

  // Notifications view
  notifCard: { borderRadius: 15, borderStyle: 'solid', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.04)', padding: 13, flexDirection: 'row', gap: 12, marginBottom: 10 },
  notifIconWrap: { width: 42, height: 42, borderRadius: 21, backgroundColor: 'rgba(244,183,68,0.1)', alignItems: 'center', justifyContent: 'center' },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  notifTitle: { color: '#fff', fontSize: 14, fontWeight: '900' },
  notifTime: { color: 'rgba(255,255,255,0.4)', fontSize: 10 },
  notifDesc: { color: 'rgba(255,255,255,0.6)', fontSize: 11, lineHeight: 16, marginTop: 4 },

  // Favorites view
  favRow: { minHeight: 74, borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.04)', padding: 9, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  favThumb: { width: 68, height: 56, borderRadius: 10 },
  favIconPlaceholder: { width: 68, height: 56, borderRadius: 10, backgroundColor: 'rgba(244,183,68,0.1)', alignItems: 'center', justifyContent: 'center' },
  favTitle: { color: '#fff', fontSize: 14, fontWeight: '900' },
  favType: { color: '#f4b744', fontSize: 9, fontWeight: '900', letterSpacing: 1, marginTop: 3 },
  removeBtn: { padding: 10 },
});

