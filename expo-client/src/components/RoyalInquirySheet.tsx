import { Ionicons } from '@expo/vector-icons';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { RoyalButton } from './RoyalButton';
import { royalFonts } from '../theme/royalFonts';
import { royalTheme } from '../theme/royalTheme';

type RoyalInquirySheetProps = {
  visible: boolean;
  title: string;
  summary: string;
  onClose: () => void;
};

export function RoyalInquirySheet({ visible, title, summary, onClose }: RoyalInquirySheetProps) {
  const openWhatsApp = () => {
    const text = encodeURIComponent(`Ceylon Royal Travels quote request\n${title}\n${summary}`);
    Linking.openURL(`https://wa.me/?text=${text}`).catch(() => undefined);
    onClose();
  };

  const openEmail = () => {
    const subject = encodeURIComponent(`Quote request: ${title}`);
    const body = encodeURIComponent(`${summary}\n\nPlease share a quote-ready Sri Lanka plan. No confirmed booking yet.`);
    Linking.openURL(`mailto:?subject=${subject}&body=${body}`).catch(() => undefined);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
          <View style={styles.handle} />
          <Text style={styles.kicker}>INQUIRY-READY ONLY</Text>
          <Text style={styles.title}>Request Royal quote details</Text>
          <Text style={styles.text}>
            Share your plan with our concierge team. This is not in-app booking or payment — we prepare a quote-ready route for you.
          </Text>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>{title}</Text>
            <Text style={styles.summaryText}>{summary}</Text>
          </View>
          <RoyalButton label="WhatsApp concierge" icon="logo-whatsapp" onPress={openWhatsApp} />
          <Pressable onPress={openEmail} style={styles.emailBtn}>
            <Ionicons name="mail-outline" size={18} color={royalTheme.colors.gold} />
            <Text style={styles.emailText}>Email quote request</Text>
          </Pressable>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>Not now</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.72)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    backgroundColor: royalTheme.colors.backgroundDeep,
    borderWidth: 1,
    borderColor: royalTheme.colors.borderStrong,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 12,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.18)',
    marginBottom: 4,
  },
  kicker: { color: royalTheme.colors.goldSoft, fontSize: 10, fontFamily: royalFonts.uiBlack, letterSpacing: 1.6, textAlign: 'center' },
  title: { color: royalTheme.colors.text, fontSize: 22, fontFamily: royalFonts.display, textAlign: 'center' },
  text: { color: royalTheme.colors.textMuted, fontSize: 12, lineHeight: 18, fontFamily: royalFonts.ui, textAlign: 'center' },
  summaryBox: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    backgroundColor: royalTheme.colors.surface,
    padding: 14,
    gap: 6,
  },
  summaryTitle: { color: royalTheme.colors.text, fontFamily: royalFonts.uiExtraBold, fontSize: 14 },
  summaryText: { color: royalTheme.colors.textMuted, fontFamily: royalFonts.ui, fontSize: 12, lineHeight: 17 },
  emailBtn: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: royalTheme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emailText: { color: royalTheme.colors.gold, fontFamily: royalFonts.uiExtraBold, fontSize: 13 },
  closeBtn: { alignItems: 'center', paddingVertical: 8 },
  closeText: { color: royalTheme.colors.textFaint, fontFamily: royalFonts.uiBold, fontSize: 12 },
});
