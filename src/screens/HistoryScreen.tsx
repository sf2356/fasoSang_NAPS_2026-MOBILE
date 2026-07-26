import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { Carte } from '../components';
import { colors } from '../theme';
import { Don } from '../models';

const LABELS: Record<string, string> = {
  REALISE: 'Réalisé', ANNULE: 'Annulé', REPORTE: 'Reporté', EN_ATTENTE: 'En attente',
};

export default function HistoryScreen() {
  const [dons, setDons] = useState<Don[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const charger = useCallback(async () => {
    try {
      const d = await api.mesDons();
      setDons(d.sort((a, b) => b.dateDon.localeCompare(a.dateDon)));
    } catch { /* silencieux */ }
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const total = dons.filter(d => d.statut === 'REALISE').length;

  return (
    <FlatList
      style={{ backgroundColor: colors.surface }}
      contentContainerStyle={styles.wrap}
      data={dons}
      keyExtractor={d => String(d.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
        setRefreshing(true); await charger(); setRefreshing(false);
      }} />}
      ListHeaderComponent={
        <View style={styles.entete}>
          <View style={styles.stat}>
            <Text style={styles.statValeur}>{total}</Text>
            <Text style={styles.statLabel}>Dons réalisés</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValeur}>{total * 3}</Text>
            <Text style={styles.statLabel}>Vies potentiellement sauvées</Text>
          </View>
        </View>
      }
      ListEmptyComponent={<Text style={styles.vide}>Aucun don enregistré pour le moment.</Text>}
      renderItem={({ item }) => (
        <Carte>
          <View style={styles.ligne}>
            <Text style={styles.date}>{new Date(item.dateDon).toLocaleDateString('fr-FR')}</Text>
            <Text style={[styles.statut, item.statut === 'REALISE' && { color: colors.good }]}>
              {LABELS[item.statut] ?? item.statut}
            </Text>
          </View>
          <Text style={styles.centre}>{item.centreNom}</Text>
          <Text style={styles.sousTexte}>
            {item.volumeMl} ml{item.campagneTitre ? ` — Campagne : ${item.campagneTitre}` : ''}
          </Text>
        </Carte>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  entete: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  stat: {
    flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: colors.bordure, alignItems: 'center',
  },
  statValeur: { fontSize: 26, fontWeight: '800', color: colors.rouge },
  statLabel: { fontSize: 11, color: colors.texteSecondaire, textAlign: 'center', marginTop: 2 },
  ligne: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontWeight: '700', color: colors.texte },
  statut: { fontWeight: '700', fontSize: 12, color: colors.texteMuted },
  centre: { color: colors.texte, marginTop: 4, fontWeight: '600' },
  sousTexte: { color: colors.texteSecondaire, fontSize: 13, marginTop: 2 },
  vide: { color: colors.texteMuted, fontStyle: 'italic', textAlign: 'center', marginTop: 30 },
});
