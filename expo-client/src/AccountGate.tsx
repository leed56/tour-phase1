import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { createPreviewUser, saveMobileUser } from './AuthStorage';

export function AccountGate({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('Yasiru');
  const [contact, setContact] = useState('yasiru@example.com');
  const [phone, setPhone] = useState('');

  async function continueAsPremium() {
    await saveMobileUser(createPreviewUser(name, contact, phone));
    onDone();
  }

  return (
    <View style={styles.screen}>
      <View style={styles.mark}><Ionicons name="diamond" size={32} color="#071512" /></View>
      <Text style={styles.title}>Welcome to Ceylon Royal</Text>
      <Text style={styles.subtitle}>Create your premium travel profile to save bookings, favorites, and itineraries.</Text>
      <Field label="Name" value={name} onChangeText={setName} />
      <Field label="Email or phone" value={contact} onChangeText={setContact} />
      <Field label="WhatsApp number" value={phone} onChangeText={setPhone} />
      <Pressable onPress={continueAsPremium} style={styles.button}><Text style={styles.buttonText}>Continue</Text></Pressable>
      <Text style={styles.note}>Connected to local account state now. Firebase Auth can replace this screen without changing the app flow.</Text>
    </View>
  );
}

function Field({ label, value, onChangeText }: { label: string; value: string; onChangeText: (value: string) => void }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={onChangeText} style={styles.input} placeholderTextColor="rgba(255,255,255,0.35)" /></View>;
}

const styles = StyleSheet.create({
  screen: { padding: 22, paddingTop: 76, paddingBottom: 120 },
  mark: { width: 74, height: 74, borderRadius: 37, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  title: { color: '#fff', fontSize: 28, lineHeight: 34, fontWeight: '900', textAlign: 'center', marginTop: 22 },
  subtitle: { color: 'rgba(255,255,255,0.65)', textAlign: 'center', lineHeight: 21, marginTop: 8, marginBottom: 28 },
  field: { marginBottom: 14 },
  label: { color: 'rgba(255,255,255,0.72)', fontSize: 12, fontWeight: '800', marginBottom: 7 },
  input: { height: 52, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.055)', color: '#fff', paddingHorizontal: 15 },
  button: { height: 54, borderRadius: 14, backgroundColor: '#f4b744', alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  buttonText: { color: '#071512', fontSize: 15, fontWeight: '900' },
  note: { color: 'rgba(255,255,255,0.42)', textAlign: 'center', lineHeight: 19, marginTop: 18, fontSize: 12 },
});
