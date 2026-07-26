import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Badge, Bouton, Carte } from '../components';
import { colors } from '../theme';
import { Donneur, labelGroupe } from '../models';

export default function ProfileScreen({ navigation }: any) {
  const { logout } = useAuth();
  const [donneur, setDonneur] = useState<Donneur | null>(null);

  const charger = useCallback(async () => {
    try { setDonneur(await api.monProfil()); } catch { /* silencieux */ }
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const basculer = async (valeur: boolean) => {
    if (!donneur) return;
    setDonneur({ ...donneur, disponible: valeur });
    try { await api.majDisponibilite(valeur); } catch { charger(); }
  };

  if (!donneur) {
    return <View style={styles.centre}><Text style={{ color: colors.texteMuted }}>Chargement…</Text></View>;
  }

  return (
    <ScrollView style={{ backgroundColor: colors.surface }} contentContainerStyle={styles.wrap}>
      <View style={styles.entete}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 28 }}>🩸</Text>
        </View>
        <Text style={styles.nom}>{donneur.prenom} {donneur.nom}</Text>
        <Badge texte={`Groupe ${labelGroupe(donneur.groupeSanguin)}`} />
      </View>

      <Carte>
        <View style={styles.ligne}>
          <Text style={styles.label}>Disponible pour un don</Text>
          <Switch value={donneur.disponible} onValueChange={basculer}
                  trackColor={{ true: colors.rouge }} />
        </View>
      </Carte>

      <Carte>
        <Info label="Email" valeur={donneur.email} />
        <Info label="Téléphone" valeur={donneur.telephone} />
        <Info label="Âge" valeur={`${donneur.age} ans`} />
        <Info label="Poids" valeur={`${donneur.poids} kg`} />
        <Info label="Dernier don"
              valeur={donneur.dernierDon ? new Date(donneur.dernierDon).toLocaleDateString('fr-FR') : 'Jamais'} />
        <Info label="Prochain don possible"
              valeur={donneur.prochainDon ? new Date(donneur.prochainDon).toLocaleDateString('fr-FR') : 'Dès maintenant'} />
        <Info label="Localité"
              valeur={[donneur.commune, donneur.ville, donneur.region].filter(Boolean).join(', ') || '—'} />
      </Carte>

      <Bouton titre="Modifier mon profil" variante="contour"
              onPress={() => navigation.navigate('ModifierProfil', { donneur })} />
      <Bouton titre="Se déconnecter" variante="contour" onPress={logout} />
    </ScrollView>
  );
}

function Info({ label, valeur }: { label: string; valeur: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.valeur}>{valeur}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  entete: { alignItems: 'center', marginBottom: 18, gap: 6 },
  avatar: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: colors.rougePale,
    alignItems: 'center', justifyContent: 'center',
  },
  nom: { fontSize: 20, fontWeight: '800', color: colors.texte },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  info: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7 },
  label: { color: colors.texteSecondaire, fontSize: 14 },
  valeur: { color: colors.texte, fontWeight: '600', fontSize: 14, flexShrink: 1, textAlign: 'right' },
});
