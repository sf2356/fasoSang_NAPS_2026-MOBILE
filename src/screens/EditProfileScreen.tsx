import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { api } from '../api';
import { Bouton, Champ } from '../components';
import { colors } from '../theme';
import { Donneur, GROUPES, GroupeSanguin } from '../models';

export default function EditProfileScreen({ route, navigation }: any) {
  const donneur: Donneur = route.params.donneur;

  const [nom, setNom] = useState(donneur.nom);
  const [prenom, setPrenom] = useState(donneur.prenom);
  const [telephone, setTelephone] = useState(donneur.telephone);
  const [groupe, setGroupe] = useState<GroupeSanguin | null>(donneur.groupeSanguin);
  const [poids, setPoids] = useState(donneur.poids != null ? String(donneur.poids) : '');
  const [dateNaissance, setDateNaissance] = useState(donneur.dateNaissance ?? '');
  const [region, setRegion] = useState(donneur.region ?? '');
  const [province, setProvince] = useState(donneur.province ?? '');
  const [ville, setVille] = useState(donneur.ville ?? '');
  const [commune, setCommune] = useState(donneur.commune ?? '');
  const [adresse, setAdresse] = useState(donneur.adresse ?? '');
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    donneur.latitude != null && donneur.longitude != null
      ? { lat: donneur.latitude, lng: donneur.longitude }
      : null
  );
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
  };

  const submit = async () => {
    setError('');
    if (!nom || !prenom || !telephone) {
      setError('Nom, prénom et téléphone sont obligatoires.');
      return;
    }
    setLoading(true);
    try {
      await api.majProfil({
        nom, prenom, telephone,
        groupeSanguin: groupe,
        poids: poids ? parseFloat(poids) : undefined,
        dateNaissance: dateNaissance || undefined,
        region: region || null, province: province || null,
        ville: ville || null, commune: commune || null, adresse: adresse || null,
        latitude: coords?.lat ?? null, longitude: coords?.lng ?? null,
      });
      Alert.alert('Profil mis à jour', 'Vos informations ont été enregistrées.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Mise à jour impossible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        {error ? <Text style={styles.erreur}>{error}</Text> : null}

        <Champ label="Nom *" value={nom} onChangeText={setNom} />
        <Champ label="Prénom *" value={prenom} onChangeText={setPrenom} />
        <Champ label="Téléphone *" value={telephone} onChangeText={setTelephone} keyboardType="phone-pad" />

        <Text style={styles.label}>Groupe sanguin</Text>
        <View style={styles.groupes}>
          {GROUPES.map(g => (
            <Pressable key={g.value}
                       style={[styles.groupe, groupe === g.value && styles.groupeOn]}
                       onPress={() => setGroupe(g.value)}>
              <Text style={[styles.groupeTexte, groupe === g.value && { color: '#fff' }]}>{g.label}</Text>
            </Pressable>
          ))}
        </View>

        <Champ label="Poids (kg)" value={poids} onChangeText={setPoids} keyboardType="numeric" />
        <Champ label="Date de naissance (AAAA-MM-JJ)" value={dateNaissance} onChangeText={setDateNaissance} />
        <Champ label="Région" value={region} onChangeText={setRegion} />
        <Champ label="Province" value={province} onChangeText={setProvince} />
        <Champ label="Ville" value={ville} onChangeText={setVille} />
        <Champ label="Commune" value={commune} onChangeText={setCommune} />
        <Champ label="Adresse" value={adresse} onChangeText={setAdresse} />

        <Bouton variante="contour"
                titre={coords ? `📍 Position OK (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)})` : '📍 Mettre à jour ma position GPS'}
                onPress={geolocaliser} />
        <Bouton titre="Enregistrer les modifications" onPress={submit} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, backgroundColor: colors.surface },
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
