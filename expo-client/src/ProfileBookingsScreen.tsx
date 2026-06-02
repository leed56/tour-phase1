import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { clearMobileUser, loadMobileUser, type MobileUser } from './AuthStorage';
import { BookingRequest, loadBookingRequests } from './BookingStorage';
import { MobileFavorite } from './favorites';
import { loadMobileFavorites, saveMobileFavorites } from './MobileStorage';
import { saveMobileLanguage, type MobileLanguage } from './mobileI18n';
import { deleteSavedItinerary, loadSavedItineraries, type SavedItinerary } from './savedItineraries';
import { getSubscriptionStatus, setSubscriptionStatus, type SubStatus } from './SubscriptionState';
import { SubscriptionPaywallScreen } from './SubscriptionPaywallScreen';
import { getVerifiedPoiCoverImage } from './VerifiedPoiImageRegistry';

type ProfileView = 'main' | 'trips' | 'tripDetail' | 'favorites' | 'payments' | 'notifications' | 'settings' | 'help';

const defaultAvatar = 'https://i.pravatar.cc/120?img=12';

export function ProfileBookingsScreen() {
  const [view, setView] = useState<ProfileView>('main');
  const [user, setUser] = useState<MobileUser | null>(null);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [favorites, setFavorites] = useState<MobileFavorite[]>([]);
  const [savedTrips, setSavedTrips] = useState<SavedItinerary[]>([]);
  const [selectedTrip, setSelectedTrip] = useState<SavedItinerary | null>(null);
  const [subStatus, setSubStatus] = useState<SubStatus>('free');
  const [showPaywall, setShowPaywall] = useState(false);
  const [editName, setEditName] = useState('');
  const [editContact, setEditContact] = useState('');
  const [supportMsg, setSupportMsg] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  const loadData = async () => {
    const loadedUser = await loadMobileUser();
    setUser(loadedUser);
    if (loadedUser) {
      setEditName(loadedUser.name);
      setEditContact(loadedUser.contact);
    }
    setBookings(await loadBookingRequests());
    setFavorites(await loadMobileFavorites(loadedUser?.id));
    setSavedTrips(await loadSavedItineraries());
    setSubStatus(await getSubscriptionStatus());
  };

  useEffect(() => { void loadData(); }, []);

  const handleSaveSettings = async () => {
    if (user) {
      await saveMobileFavorites(favorites, user.id);
      setUser({ ...user, name: editName.trim() || user.name, contact: editContact.trim() || user.contact });
    }
    setView('main');
  };

  const handleLogout = async () => {
    await clearMobileUser();
    setUser(null);
    setEditName('');
    setEditContact('');
    setBookings([]);
    setFavorites([]);
    setSavedTrips([]);
    setSubStatus('free');
    setView('main');
  };

  const handleRemoveFavorite = async (id: string) => {
    const nextFavorites = favorites.filter((f) => f.id !== id);
    setFavorites(nextFavorites);
    await saveMobileFavorites(nextFavorites, user?.id);
  };

  const handleDeleteTrip = async (id: string) => {
    await deleteSavedItinerary(id);
    const next = await loadSavedItineraries();
    setSavedTrips(next);
    setSelectedTrip(null);
    setView('trips');
  };

  if (showPaywall) {
    return <SubscriptionPaywallScreen onSubscribe={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }} onSkip={() => setShowPaywall(false)} onRestore={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); setShowPaywall(false); }} />;
  }

  if (view === 'trips') {
    return (
      <View style={styles.screen}>
        <TopBar title="My Trips" onBack={() => setView('main')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          <View style={styles.tripsHero}>
            <Text style={styles.kicker}>SAVED ITINERARIES</Text>
            <Text style={styles.tripsHeroTitle}>Your private Sri Lanka proposals</Text>
            <Text style={styles.tripsHeroText}>Saved AI itineraries live here until full booking, payments and CRM sync are added later.</Text>
          </View>
          {savedTrips.length ? savedTrips.map((trip) => <TripRow key={trip.id} trip={trip} onPress={() => { setSelectedTrip(trip); setView('tripDetail'); }} />) : <EmptyState icon="map-outline" title="No saved trips yet" text="Generate an AI itinerary and tap Save. Your proposal will appear here as a reusable My Trip card." />}
        </ScrollView>
      </View>
    );
  }

  if (view === 'tripDetail' && selectedTrip) {
    const days = selectedTrip.days || [];
    return (
      <View style={styles.screen}>
        <TopBar title="Trip Detail" onBack={() => setView('trips')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          <LinearGradient colors={['#fff0cf', '#f7dfaa']} style={styles.tripDetailHero}>
            <Text style={styles.tripDetailKicker}>{selectedTrip.source.toUpperCase()} PROPOSAL</Text>
            <Text style={styles.tripDetailTitle}>{selectedTrip.title || 'Saved Sri Lanka Route'}</Text>
            <Text style={styles.tripDetailText}>{selectedTrip.summary || 'Premium Sri Lanka itinerary proposal saved for later review.'}</Text>
            <View style={styles.tripMetaRow}>
              <MetaBox label="Style" value={selectedTrip.style || 'Luxury'} />
              <MetaBox label="Days" value={String(days.length || 1)} />
              <MetaBox label="Saved" value={new Date(selectedTrip.createdAt).toLocaleDateString()} />
            </View>
          </LinearGradient>

          <Text style={styles.sectionTitle}>Journey Timeline</Text>
          {days.length ? days.map((day, index) => <TripDay key={`${selectedTrip.id}-${index}`} index={index} day={day} />) : <EmptyState icon="calendar-outline" title="Timeline unavailable" text="This saved proposal has summary details only." />}

          <View style={styles.tripActions}>
            <Pressable style={styles.goldAction}><Ionicons name="mail" size={18} color="#071512" /><Text style={styles.goldActionText}>Request quote later</Text></Pressable>
            <Pressable onPress={() => handleDeleteTrip(selectedTrip.id)} style={styles.deleteAction}><Ionicons name="trash-outline" size={18} color="#ff8a8a" /><Text style={styles.deleteActionText}>Delete trip</Text></Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  if (view === 'favorites') {
    return (
      <View style={styles.screen}>
        <TopBar title="My Favorites" onBack={() => setView('main')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          {favorites.length ? favorites.map((fav) => {
            const cover = fav.type === 'poi' ? getVerifiedPoiCoverImage(fav.id) : null;
            return <View key={fav.id} style={styles.favRow}>{cover ? <Image source={cover.source} style={styles.favThumb} /> : <View style={styles.favIconPlaceholder}><Ionicons name="heart" size={20} color="#f4b744" /></View>}<View style={{ flex: 1 }}><Text style={styles.favTitle}>{fav.title}</Text><Text style={styles.favType}>{fav.type.toUpperCase()}</Text></View><Pressable onPress={() => handleRemoveFavorite(fav.id)} style={styles.removeBtn}><Ionicons name="trash-outline" size={18} color="#ff7b7b" /></Pressable></View>;
          }) : <EmptyState icon="heart-outline" title="Your collection is empty" text="Tap the heart on POIs, hotels, packages, or vehicles to build your custom Sri Lanka list." />}
        </ScrollView>
      </View>
    );
  }

  if (view === 'payments') {
    return <View style={styles.screen}><TopBar title="Payment Methods" onBack={() => setView('main')} /><LinearGradient colors={['#ffd275', '#f4b744', '#b58525']} style={styles.royalCard}><Text style={styles.cardBrand}>CEYLON ROYAL</Text><Text style={styles.cardTier}>{subStatus === 'royal' ? 'PLATINUM MEMBER' : 'PREMIUM GUEST'}</Text><Text style={styles.cardNumber}>••••  ••••  ••••  8824</Text><Text style={styles.cardValue}>Booking payments will be added when the app scales.</Text></LinearGradient></View>;
  }

  if (view === 'notifications') {
    return <View style={styles.screen}><TopBar title="Notifications" onBack={() => setView('main')} /><ScrollView style={styles.subScroll}><Notification title="Royal Concierge Ready" desc="Your personalized AI itinerary assistant is ready for Sri Lanka route planning." /><Notification title="Saved Trips Added" desc="AI itinerary proposals now appear in My Trips for later review." /></ScrollView></View>;
  }

  if (view === 'settings') {
    return (
      <View style={styles.screen}>
        <TopBar title="Profile Settings" onBack={() => setView('main')} />
        <ScrollView showsVerticalScrollIndicator={false} style={styles.subScroll}>
          <Text style={styles.fieldLabel}>Profile Name</Text><TextInput value={editName} onChangeText={setEditName} style={styles.inputField} placeholder="Your Name" placeholderTextColor="rgba(255,255,255,0.4)" />
          <Text style={styles.fieldLabel}>Email Address</Text><TextInput value={editContact} onChangeText={setEditContact} style={styles.inputField} placeholder="Your Email" placeholderTextColor="rgba(255,255,255,0.4)" />
          <Text style={styles.fieldLabel}>Subscription Tier</Text><View style={styles.tierToggle}><Pressable onPress={async () => { await setSubscriptionStatus('free'); setSubStatus('free'); }} style={[styles.tierBtn, subStatus === 'free' && styles.tierBtnActive]}><Text style={[styles.tierBtnText, subStatus === 'free' && styles.tierBtnTextActive]}>Free Tier</Text></Pressable><Pressable onPress={async () => { await setSubscriptionStatus('royal'); setSubStatus('royal'); }} style={[styles.tierBtn, subStatus === 'royal' && styles.tierBtnActive]}><Text style={[styles.tierBtnText, subStatus === 'royal' && styles.tierBtnTextActive]}>Royal Plan</Text></Pressable></View>
          <Text style={styles.fieldLabel}>Switch App Language</Text><View style={styles.langRow}>{(['en', 'si', 'ar'] as MobileLanguage[]).map((lang) => <Pressable key={lang} onPress={() => saveMobileLanguage(lang)} style={styles.langBtn}><Text style={styles.langText}>{lang.toUpperCase()}</Text></Pressable>)}</View>
          <Pressable onPress={handleSaveSettings} style={styles.saveBtn}><Text style={styles.saveBtnText}>Save Changes</Text></Pressable>
          <Pressable onPress={handleLogout} style={styles.logoutBtn}><Ionicons name="log-out-outline" size={18} color="#ff7b7b" /><Text style={styles.logoutBtnText}>Logout / Sign Out</Text></Pressable>
        </ScrollView>
      </View>
    );
  }

  if (view === 'help') {
    return <View style={styles.screen}><TopBar title="Help & Support" onBack={() => setView('main')} /><ScrollView style={styles.subScroll}><Text style={styles.helpTitle}>Elite Travel Concierge support</Text><Text style={styles.helpText}>For now, use inquiries and saved trips. Full booking/payment support will be added when scaling.</Text><TextInput value={supportMsg} onChangeText={setSupportMsg} placeholder="Describe your itinerary adjustments..." placeholderTextColor="rgba(255,255,255,0.4)" multiline style={[styles.inputField, { height: 110, paddingTop: 12, textAlignVertical: 'top' }]} />{supportSent ? <Text style={styles.successText}>Message prepared. Concierge follow-up flow comes later.</Text> : <Pressable onPress={() => { setSupportSent(true); setSupportMsg(''); }} style={styles.saveBtn}><Text style={styles.saveBtnText}>Prepare Message</Text></Pressable>}</ScrollView></View>;
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}><Image source={{ uri: user ? defaultAvatar : 'https://i.pravatar.cc/120?img=9' }} style={styles.avatar} /><View style={{ flex: 1 }}><Text style={styles.name}>{user?.name || 'Guest Explorer'}</Text><Text style={styles.member}>{subStatus === 'royal' ? 'Royal Member ✓' : 'Free Plan Member'}</Text></View><Pressable onPress={() => setView('settings')}><Ionicons name="settings-outline" size={22} color="#fff" /></Pressable></View>
      <View style={styles.stats}><Stat value={String(savedTrips.length)} label="Trips" onPress={() => setView('trips')} /><Stat value={String(favorites.length)} label="Favorites" onPress={() => setView('favorites')} /><Stat value={String(bookings.length)} label="Inquiries" onPress={() => setView('main')} /></View>
      <Pressable onPress={() => setView('trips')} style={styles.myTripsPreview}><View><Text style={styles.kicker}>MY TRIPS</Text><Text style={styles.previewTitle}>{savedTrips.length ? `${savedTrips.length} saved itinerary proposal${savedTrips.length > 1 ? 's' : ''}` : 'Save your first itinerary'}</Text><Text style={styles.previewText}>Review AI proposals later. Booking/payment flow will be added during scaling.</Text></View><Ionicons name="chevron-forward" color="#ffd275" size={22} /></Pressable>
      {subStatus === 'free' ? <Pressable onPress={() => setShowPaywall(true)} style={styles.upgradeCard}><LinearGradient colors={['#f4b744', '#ffd275']} style={styles.upgradeCardGradient}><View style={styles.upgradeCardContent}><Ionicons name="ribbon" size={24} color="#00120f" /><View style={{ flex: 1 }}><Text style={styles.upgradeCardTitle}>Ceylon Royal — $1.99/mo</Text><Text style={styles.upgradeCardText}>Unlock unlimited AI travel concierge and saved proposal tools.</Text></View></View></LinearGradient></Pressable> : null}
      <Text style={styles.sectionTitle}>Recent Inquiries</Text>
      <View style={styles.bookingList}>{bookings.length ? bookings.slice(0, 3).map((booking) => <View key={booking.id} style={styles.bookingRow}><View style={{ flex: 1 }}><Text style={styles.bookingTitle}>{booking.itemTitle}</Text><Text style={styles.bookingMeta}>{booking.date} · {booking.travelers}</Text></View><Text style={styles.pending}>Inquiry</Text></View>) : <EmptyState icon="receipt-outline" title="No inquiries yet" text="For now this app supports quote/inquiry flows only. Booking payments can come later when scaling." />}</View>
      <View style={styles.menuBox}>{[{ label: 'My Trips', icon: 'map', action: () => setView('trips') }, { label: 'Favorites', icon: 'heart', action: () => setView('favorites') }, { label: 'Payment Methods', icon: 'card', action: () => setView('payments') }, { label: 'Notifications', icon: 'notifications', action: () => setView('notifications') }, { label: 'Settings', icon: 'settings', action: () => setView('settings') }, { label: 'Help & Support', icon: 'help-circle', action: () => setView('help') }].map((item, index) => <Pressable key={item.label} onPress={item.action} style={[styles.menuRow, index === 5 && { borderBottomWidth: 0 }]}><Ionicons name={item.icon as any} size={18} color="#f4b744" style={{ marginRight: 10 }} /><Text style={styles.menuText}>{item.label}</Text><Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.55)" /></Pressable>)}</View>
    </View>
  );
}

function Stat({ value, label, onPress }: { value: string; label: string; onPress: () => void }) { return <Pressable onPress={onPress} style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></Pressable>; }
function TopBar({ title, onBack }: { title: string; onBack: () => void }) { return <View style={styles.topBar}><Pressable onPress={onBack} style={styles.backBtn}><Ionicons name="chevron-back" size={22} color="#fff" /></Pressable><Text style={styles.topTitle}>{title}</Text><View style={{ width: 38 }} /></View>; }
function EmptyState({ icon, title, text }: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }) { return <View style={styles.emptyBox}><Ionicons name={icon} size={32} color="#f4b744" style={{ alignSelf: 'center', marginBottom: 10 }} /><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyText}>{text}</Text></View>; }
function Notification({ title, desc }: { title: string; desc: string }) { return <View style={styles.notifCard}><Ionicons name="sparkles" size={20} color="#f4b744" /><View style={{ flex: 1 }}><Text style={styles.notifTitle}>{title}</Text><Text style={styles.notifDesc}>{desc}</Text></View></View>; }
function MetaBox({ label, value }: { label: string; value: string }) { return <View style={styles.metaBox}><Text style={styles.metaBoxLabel}>{label}</Text><Text style={styles.metaBoxValue}>{value}</Text></View>; }
function TripRow({ trip, onPress }: { trip: SavedItinerary; onPress: () => void }) { return <Pressable onPress={onPress} style={styles.tripRow}><View style={styles.tripIcon}><Ionicons name="map" size={22} color="#f4b744" /></View><View style={{ flex: 1 }}><Text style={styles.tripTitle}>{trip.title || 'Saved Sri Lanka Route'}</Text><Text style={styles.tripMeta}>{trip.style} · {trip.days?.length || 1} days · {new Date(trip.createdAt).toLocaleDateString()}</Text><Text numberOfLines={2} style={styles.tripSummary}>{trip.summary || 'Private Sri Lanka itinerary proposal.'}</Text></View><Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.55)" /></Pressable>; }
function TripDay({ index, day }: { index: number; day: any }) { return <View style={styles.tripDay}><Text style={styles.tripDayKicker}>DAY {String(day.day || index + 1).padStart(2, '0')}</Text><Text style={styles.tripDayTitle}>{day.title || 'Curated travel day'}</Text>{day.morning ? <Text style={styles.tripDayText}>Morning: {day.morning}</Text> : null}{day.afternoon ? <Text style={styles.tripDayText}>Afternoon: {day.afternoon}</Text> : null}{day.evening ? <Text style={styles.tripDayText}>Evening: {day.evening}</Text> : null}{day.hotelSuggestion ? <Text style={styles.tripDayGold}>Hotel: {day.hotelSuggestion}</Text> : null}{day.chauffeurNote ? <Text style={styles.tripDayGold}>Chauffeur: {day.chauffeurNote}</Text> : null}</View>; }

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 120 }, header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 }, avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#f4b744' }, name: { color: '#fff', fontSize: 20, fontWeight: '900' }, member: { color: '#f4b744', marginTop: 3, fontSize: 12 }, stats: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: 24 }, stat: { alignItems: 'center' }, statValue: { color: '#fff', fontSize: 19, fontWeight: '900' }, statLabel: { color: 'rgba(255,255,255,0.55)', fontSize: 11, marginTop: 4 }, sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginBottom: 12 }, subScroll: { flex: 1 }, topBar: { height: 44, flexDirection: 'row', alignItems: 'center', marginBottom: 20 }, backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' }, topTitle: { color: '#fff', flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '900' }, kicker: { color: '#f4b744', fontSize: 10, fontWeight: '900', letterSpacing: 2 }, myTripsPreview: { borderRadius: 22, borderWidth: 1, borderColor: 'rgba(244,183,68,0.22)', backgroundColor: 'rgba(244,183,68,0.08)', padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 18 }, previewTitle: { color: '#fff', fontSize: 18, fontWeight: '900', marginTop: 6 }, previewText: { color: 'rgba(255,255,255,0.62)', fontSize: 12, lineHeight: 18, marginTop: 6 }, tripsHero: { borderRadius: 24, borderWidth: 1, borderColor: 'rgba(244,183,68,0.26)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 18, marginBottom: 14 }, tripsHeroTitle: { color: '#fff', fontSize: 22, fontWeight: '900', marginTop: 7 }, tripsHeroText: { color: 'rgba(255,255,255,0.62)', fontSize: 13, lineHeight: 20, marginTop: 7 }, tripRow: { borderRadius: 20, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 }, tripIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(244,183,68,0.10)', alignItems: 'center', justifyContent: 'center' }, tripTitle: { color: '#fff', fontSize: 15, fontWeight: '900' }, tripMeta: { color: '#f4b744', fontSize: 11, fontWeight: '800', marginTop: 4 }, tripSummary: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 17, marginTop: 5 }, tripDetailHero: { borderRadius: 26, padding: 18, marginBottom: 20, borderWidth: 1, borderColor: '#e4b94e' }, tripDetailKicker: { color: '#8a5b10', fontSize: 10, fontWeight: '900', letterSpacing: 2 }, tripDetailTitle: { color: '#120d05', fontSize: 24, fontWeight: '900', marginTop: 8 }, tripDetailText: { color: '#2d1f0b', fontSize: 13, lineHeight: 20, fontWeight: '800', marginTop: 7 }, tripMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 }, metaBox: { flexGrow: 1, borderRadius: 15, backgroundColor: 'rgba(18,13,5,0.10)', padding: 10 }, metaBoxLabel: { color: '#7a5316', fontSize: 9, fontWeight: '900', textTransform: 'uppercase' }, metaBoxValue: { color: '#120d05', fontSize: 12, fontWeight: '900', marginTop: 3 }, tripDay: { borderRadius: 20, borderWidth: 1, borderColor: 'rgba(244,183,68,0.18)', backgroundColor: 'rgba(255,255,255,0.055)', padding: 15, marginBottom: 12 }, tripDayKicker: { color: '#f4b744', fontSize: 10, fontWeight: '900', letterSpacing: 2 }, tripDayTitle: { color: '#fff', fontSize: 17, fontWeight: '900', marginTop: 6 }, tripDayText: { color: 'rgba(255,255,255,0.72)', fontSize: 12, lineHeight: 18, marginTop: 8, fontWeight: '700' }, tripDayGold: { color: '#ffd275', fontSize: 12, lineHeight: 18, marginTop: 8, fontWeight: '900' }, tripActions: { gap: 10, marginBottom: 40 }, goldAction: { height: 52, borderRadius: 16, backgroundColor: '#f4b744', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, goldActionText: { color: '#071512', fontWeight: '900' }, deleteAction: { height: 52, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,123,123,0.30)', backgroundColor: 'rgba(255,123,123,0.08)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }, deleteActionText: { color: '#ff8a8a', fontWeight: '900' }, bookingList: { gap: 10, marginBottom: 18 }, bookingRow: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 10 }, bookingTitle: { color: '#fff', fontWeight: '900' }, bookingMeta: { color: 'rgba(255,255,255,0.58)', fontSize: 11, marginTop: 4 }, pending: { color: '#071512', backgroundColor: '#f4b744', borderRadius: 999, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6, fontSize: 11, fontWeight: '900' }, emptyBox: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 15, marginBottom: 12 }, emptyTitle: { color: '#fff', fontWeight: '900', textAlign: 'center' }, emptyText: { color: 'rgba(255,255,255,0.58)', fontSize: 12, lineHeight: 18, marginTop: 6, textAlign: 'center' }, menuBox: { borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', backgroundColor: 'rgba(255,255,255,0.055)', marginTop: 15 }, menuRow: { minHeight: 49, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)' }, menuText: { color: '#fff', flex: 1, fontSize: 14, fontWeight: '800' }, upgradeCard: { borderRadius: 16, overflow: 'hidden', marginBottom: 20 }, upgradeCardGradient: { padding: 14 }, upgradeCardContent: { flexDirection: 'row', alignItems: 'center', gap: 12 }, upgradeCardTitle: { color: '#00120f', fontWeight: '900', fontSize: 15 }, upgradeCardText: { color: 'rgba(0,18,15,0.7)', fontSize: 11, fontWeight: '700', marginTop: 3 }, favRow: { borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.055)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)', padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 }, favThumb: { width: 52, height: 52, borderRadius: 14 }, favIconPlaceholder: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(244,183,68,0.10)' }, favTitle: { color: '#fff', fontWeight: '900' }, favType: { color: '#f4b744', fontSize: 10, fontWeight: '900', marginTop: 4 }, removeBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,123,123,0.08)' }, fieldLabel: { color: 'rgba(255,255,255,0.65)', fontSize: 11, fontWeight: '900', letterSpacing: 1.5, marginTop: 15, marginBottom: 8 }, inputField: { minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', color: '#fff', paddingHorizontal: 15, fontSize: 13, marginBottom: 5 }, tierToggle: { flexDirection: 'row', gap: 10, marginTop: 5 }, tierBtn: { flex: 1, height: 45, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center' }, tierBtnActive: { borderColor: '#f4b744', backgroundColor: 'rgba(244,183,68,0.15)' }, tierBtnText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, fontWeight: '800' }, tierBtnTextActive: { color: '#f4b744', fontWeight: '900' }, langRow: { flexDirection: 'row', gap: 8, marginTop: 5 }, langBtn: { flex: 1, height: 45, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center' }, langText: { color: '#fff', fontSize: 12, fontWeight: '900' }, saveBtn: { height: 52, borderRadius: 14, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', marginTop: 30 }, saveBtnText: { color: '#071512', fontWeight: '900', fontSize: 15 }, logoutBtn: { height: 52, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,123,123,0.3)', backgroundColor: 'rgba(255,123,123,0.08)', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 15, marginBottom: 50 }, logoutBtnText: { color: '#ff7b7b', fontSize: 13, fontWeight: '900' }, royalCard: { width: '100%', height: 210, borderRadius: 20, padding: 22, justifyContent: 'space-between', marginBottom: 25 }, cardBrand: { color: '#00120f', fontWeight: '900', letterSpacing: 2, fontSize: 15 }, cardTier: { color: 'rgba(0,18,15,0.6)', fontWeight: '800', fontSize: 11 }, cardNumber: { color: '#00120f', fontSize: 20, fontWeight: '800', letterSpacing: 3, alignSelf: 'center', marginVertical: 10 }, cardValue: { color: '#00120f', fontSize: 13, fontWeight: '900', marginTop: 3 }, helpTitle: { color: '#fff', fontSize: 19, fontWeight: '900', marginBottom: 8 }, helpText: { color: 'rgba(255,255,255,0.65)', fontSize: 13, lineHeight: 20, marginBottom: 18 }, successText: { color: '#10b981', fontSize: 12, fontWeight: '800', marginTop: 20 }, notifCard: { borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', backgroundColor: 'rgba(255,255,255,0.04)', padding: 13, flexDirection: 'row', gap: 12, marginBottom: 10 }, notifTitle: { color: '#fff', fontSize: 14, fontWeight: '900' }, notifDesc: { color: 'rgba(255,255,255,0.62)', fontSize: 12, marginTop: 4, lineHeight: 18 },
});
