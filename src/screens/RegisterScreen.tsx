import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { useAuth } from '../AuthContext';
import { Bouton, Champ } from '../components';
import { colors } from '../theme';
import { GROUPES, GroupeSanguin } from '../models';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [telephone, setTelephone] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [groupe, setGroupe] = useState<GroupeSanguin | null>(null);
  const [poids, setPoids] = useState('');
  const [dateNaissance, setDateNaissance] = useState('');
  const [region, setRegion] = useState('');
  const [ville, setVille] = useState('');
  const [commune, setCommune] = useState('');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const geolocaliser = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Position refusée', "Impossible d'accéder à votre position.");
      return;
    }
    const pos = await Location.getCurrentPositionAsync({});
    setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    Alert.alert('Position enregistrée', `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
  };

  const submit = async () => {
    setError('');
    if (!nom || !prenom || !email || !telephone || !motDePasse) {
      setError('Veuillez remplir tous les champs du compte.');
      return;
    }
    if (!groupe || !poids || !dateNaissance) {
      setError('Groupe sanguin, poids et date de naissance sont obligatoires.');
      return;
    }
    setLoading(true);
    try {
      await register({
        nom, prenom, email: email.trim(), telephone, motDePasse,
        groupeSanguin: groupe,
        poids: parseFloat(poids),
        dateNaissance,
        region: region || null, ville: ville || null, commune: commune || null,
        latitude: coords?.lat ?? null, longitude: coords?.lng ?? null,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Inscription impossible');
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <Text style={styles.titre}>Devenir donneur</Text>
        {error ? <Text style={styles.erreur}>{error}</Text> : null}

        <Champ label="Nom *" value={nom} onChangeText={setNom} placeholder="Ouédraogo" />
        <Champ label="Prénom *" value={prenom} onChangeText={setPrenom} placeholder="Awa" />
        <Champ label="Email *" value={email} onChangeText={setEmail}
               autoCapitalize="none" keyboardType="email-address" />
        <Champ label="Téléphone *" value={telephone} onChangeText={setTelephone} keyboardType="phone-pad" />
        <Champ label="Mot de passe * (8 caractères min.)" value={motDePasse}
               onChangeText={setMotDePasse} secureTextEntry />

        <Text style={styles.label}>Groupe sanguin *</Text>
        <View style={styles.groupes}>
          {GROUPES.map(g => (
            <Pressable key={g.value}
                       style={[styles.groupe, groupe === g.value && styles.groupeOn]}
                       onPress={() => setGroupe(g.value)}>
              <Text style={[styles.groupeTexte, groupe === g.value && { color: '#fff' }]}>{g.label}</Text>
            </Pressable>
          ))}
        </View>

        <Champ label="Poids (kg) * — 50 kg minimum" value={poids} onChangeText={setPoids} keyboardType="numeric" />
        <Champ label="Date de naissance * (AAAA-MM-JJ)" value={dateNaissance}
               onChangeText={setDateNaissance} placeholder="1995-06-15" />
        <Champ label="Région" value={region} onChangeText={setRegion} placeholder="Centre" />
        <Champ label="Ville" value={ville} onChangeText={setVille} placeholder="Ouagadougou" />
        <Champ label="Commune" value={commune} onChangeText={setCommune} placeholder="Ouagadougou" />

        <Bouton variante="contour"
                titre={coords ? `📍 Position OK (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})` : '📍 Utiliser ma position GPS'}
                onPress={geolocaliser} />
        <Bouton titre="Créer mon compte" onPress={submit} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, backgroundColor: colors.surface },
  titre: { fontSize: 22, fontWeight: '800', marginBottom: 16, color: colors.texte },
  erreur: { color: colors.critical, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', color: colors.texteSecondaire, marginBottom: 6 },
  groupes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  groupe: {
    borderWidth: 1.5, borderColor: colors.rouge, borderRadius: 8,
    paddingVertical: 8, paddingHorizontal: 14, backgroundColor: '#fff',
  },
  groupeOn: { backgroundColor: colors.rouge },
  groupeTexte: { fontWeight: '800', color: colors.rouge },
});
