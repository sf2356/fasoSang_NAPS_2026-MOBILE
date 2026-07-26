import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api';
import { Bouton, Carte } from '../components';
import { colors } from '../theme';
import { AppNotification } from '../models';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const charger = useCallback(async () => {
    try {
      const n = await api.notifications();
      setNotifications(n.sort((a, b) => b.dateEnvoi.localeCompare(a.dateEnvoi)));
    } catch { /* silencieux */ }
  }, []);

  useFocusEffect(useCallback(() => { charger(); }, [charger]));

  const nonLues = notifications.filter(n => !n.lu).length;

  const marquerLue = async (n: AppNotification) => {
    if (n.lu) return;
    try {
      await api.marquerLue(n.id);
      setNotifications(list => list.map(x => x.id === n.id ? { ...x, lu: true } : x));
    } catch { /* silencieux */ }
  };

  const icone = (type: string) => type === 'URGENT' ? '🚨' : type === 'RAPPEL' ? '📅' : 'ℹ️';

  return (
    <FlatList
      style={{ backgroundColor: colors.surface }}
      contentContainerStyle={styles.wrap}
      data={notifications}
      keyExtractor={n => String(n.id)}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={async () => {
        setRefreshing(true); await charger(); setRefreshing(false);
      }} />}
      ListHeaderComponent={
        nonLues > 0 ? (
          <Bouton titre={`Tout marquer comme lu (${nonLues})`} variante="contour"
                  onPress={async () => { await api.toutLire(); charger(); }} />
        ) : null
      }
      ListEmptyComponent={<Text style={styles.vide}>Aucune notification.</Text>}
      renderItem={({ item }) => (
        <Pressable onPress={() => marquerLue(item)}>
          <Carte style={!item.lu ? { borderLeftWidth: 4, borderLeftColor: colors.rouge } : {}}>
            <View style={styles.ligne}>
              <Text style={styles.type}>{icone(item.type)} {item.type}</Text>
              <Text style={styles.date}>{new Date(item.dateEnvoi).toLocaleDateString('fr-FR')}</Text>
            </View>
            <Text style={styles.sujet}>{item.sujet}</Text>
            <Text style={styles.message}>{item.message}</Text>
          </Carte>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  ligne: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  type: { fontWeight: '800', fontSize: 12, color: colors.texteSecondaire },
  date: { fontSize: 12, color: colors.texteMuted },
  sujet: { fontWeight: '700', color: colors.texte },
  message: { color: colors.texteSecondaire, fontSize: 13, marginTop: 4 },
  vide: { color: colors.texteMuted, fontStyle: 'italic', textAlign: 'center', marginTop: 30 },
});
