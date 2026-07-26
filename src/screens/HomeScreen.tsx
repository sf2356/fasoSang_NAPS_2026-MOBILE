import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { useAuth } from '../AuthContext';
import { Badge, Carte } from '../components';
import { colors } from '../theme';
import { BesoinUrgent, Campagne, Eligibilite, labelGroupe } from '../models';

export default function HomeScreen() {
  const { user } = useAuth();
  const [eligibilite, setEligibilite] = useState<Eligibilite | null>(null);
  const [besoins, setBesoins] = useState<BesoinUrgent[]>([]);
  const [campagnes, setCampagnes] = useState<Campagne[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const charger = useCallback(async () => {
    try {
      const [e, b, c] = await Promise.all([
        api.monEligibilite(),
        api.besoinsUrgents(),
        api.campagnesAVenir(),
      ]);
      setEligibilite(e);
      setBesoins(b.slice(0, 10));
      setCampagnes(c.slice(0, 10));
    } catch {
      /* réseau indisponible : on garde l'état courant */
    }
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const onRefresh = async () => { setRefreshing(true); await charger(); setRefreshing(false); };

  const couleurUrgence = (u: string) =>
    u === 'CRITIQUE' ? colors.critical : u === 'ELEVE' ? colors.serious : colors.texteMuted;

  return (
    <ScrollView
      style={{ backgroundColor: colors.surface }}
      contentContainerStyle={styles.wrap}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <Text style={styles.bonjour}>Bonjour {user?.prenom} 👋</Text>

      {eligibilite && (
        <Carte style={{ borderLeftWidth: 5, borderLeftColor: eligibilite.peutDonner ? colors.good : colors.warning }}>
          <Text style={styles.carteTitre}>
            {eligibilite.peutDonner ? '✅ Vous pouvez donner votre sang !' : '⏳ Don impossible pour le moment'}
          </Text>
          {!eligibilite.peutDonner &&
            Object.values(eligibilite.motifs).map((m, i) => (
              <Text key={i} style={styles.motif}>• {m}</Text>
            ))}
        </Carte>
      )}

      <Text style={styles.section}>🚨 Besoins urgents</Text>
      {besoins.length === 0 && <Text style={styles.vide}>Aucun besoin urgent actif.</Text>}
      {besoins.map(b => (
        <Carte key={b.id}>
          <View style={styles.ligne}>
            <Badge texte={labelGroupe(b.groupeSanguin)} />
            <Text style={{ color: couleurUrgence(b.urgence), fontWeight: '700', fontSize: 12 }}>
              {b.urgence}
            </Text>
          </View>
          <Text style={styles.carteTitre}>{b.centreNom}</Text>
          <Text style={styles.sousTexte}>
            {b.quantiteNecessaire} unité(s) — expire le {new Date(b.dateExpiration).toLocaleDateString('fr-FR')}
          </Text>
          {b.description ? <Text style={styles.sousTexte}>{b.description}</Text> : null}
        </Carte>
      ))}

      <Text style={styles.section}>📅 Campagnes à venir</Text>
      {campagnes.length === 0 && <Text style={styles.vide}>Aucune campagne planifiée.</Text>}
      {campagnes.map(c => (
        <Carte key={c.id}>
          <Text style={styles.carteTitre}>{c.titre}</Text>
          <Text style={styles.sousTexte}>
            {c.lieu || c.centreNom} — du {new Date(c.dateDebut).toLocaleDateString('fr-FR')} au{' '}
            {new Date(c.dateFin).toLocaleDateString('fr-FR')}
          </Text>
        </Carte>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  bonjour: { fontSize: 22, fontWeight: '800', marginBottom: 14, color: colors.texte },
  section: { fontSize: 15, fontWeight: '800', marginTop: 18, marginBottom: 8, color: colors.texte },
  carteTitre: { fontWeight: '700', fontSize: 15, color: colors.texte, marginTop: 4 },
  sousTexte: { color: colors.texteSecondaire, fontSize: 13, marginTop: 2 },
  motif: { color: colors.texteSecondaire, fontSize: 13, marginTop: 3 },
  vide: { color: colors.texteMuted, fontSize: 13, fontStyle: 'italic' },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
