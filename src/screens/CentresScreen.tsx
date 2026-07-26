import React, { useCallback, useState } from 'react';
import { FlatList, Linking, RefreshControl, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { Carte } from '../components';
import { colors } from '../theme';
import { Centre } from '../models';

export default function CentresScreen() {
  const [centres, setCentres] = useState<Centre[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const charger = useCallback(async () => {
    try {
      const c = await api.centres();
      setCentres(c.sort((a, b) => a.nom.localeCompare(b.nom)));
    } catch { /* réseau indisponible : on garde l'état courant */ }
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const itineraire = (c: Centre) => {
    if (c.latitude == null || c.longitude == null) return;
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${c.latitude},${c.longitude}`);
  };

  return (
    <FlatList
      style={{ backgroundColor: colors.surface }}
      contentContainerStyle={styles.wrap}
      data={centres}
      keyExtractor={c => String(c.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
        setRefreshing(true); await charger(); setRefreshing(false);
      }} />}
      ListEmptyComponent={<Text style={styles.vide}>Aucun centre disponible pour le moment.</Text>}
      renderItem={({ item }) => (
        <Carte>
          <Text style={styles.nom}>{item.nom}</Text>
          <Text style={styles.sousTexte}>{item.adresse}</Text>
          {(item.ville || item.region) ? (
            <Text style={styles.sousTexte}>{[item.ville, item.region].filter(Boolean).join(', ')}</Text>
          ) : null}
          {item.telephone ? <Text style={styles.sousTexte}>📞 {item.telephone}</Text> : null}
          {item.latitude != null && item.longitude != null ? (
            <Text style={styles.lien} onPress={() => itineraire(item)}>Voir l'itinéraire →</Text>
          ) : null}
        </Carte>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  nom: { fontWeight: '800', fontSize: 15, color: colors.texte },
  sousTexte: { color: colors.texteSecondaire, fontSize: 13, marginTop: 2 },
  lien: { color: colors.rouge, fontWeight: '700', fontSize: 13, marginTop: 8 },
  vide: { color: colors.texteMuted, fontStyle: 'italic', textAlign: 'center', marginTop: 30 },
});
