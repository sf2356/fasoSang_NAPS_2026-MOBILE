import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors } from './theme';

export function Bouton({ titre, onPress, disabled, loading, variante = 'plein' }: {
  titre: string; onPress: () => void; disabled?: boolean; loading?: boolean;
  variante?: 'plein' | 'contour';
}) {
  const plein = variante === 'plein';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        plein ? styles.btnPlein : styles.btnContour,
        (disabled || loading) && { opacity: 0.55 },
        pressed && { opacity: 0.8 },
      ]}
    >
      {loading
        ? <ActivityIndicator color={plein ? '#fff' : colors.rouge} />
        : <Text style={[styles.btnTexte, { color: plein ? '#fff' : colors.rouge }]}>{titre}</Text>}
    </Pressable>
  );
}

export function Champ({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.texteMuted}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

export function Badge({ texte, couleur = colors.rouge, fond = colors.rougePale }: {
  texte: string; couleur?: string; fond?: string;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: fond }]}>
      <Text style={{ color: couleur, fontWeight: '700', fontSize: 12 }}>{texte}</Text>
    </View>
  );
}

export function Carte({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.carte, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 8, paddingVertical: 13, paddingHorizontal: 20,
    alignItems: 'center', marginVertical: 6,
  },
  btnPlein: { backgroundColor: colors.rouge },
  btnContour: { borderWidth: 1.5, borderColor: colors.rouge, backgroundColor: 'transparent' },
  btnTexte: { fontWeight: '700', fontSize: 15 },
  label: { fontSize: 13, fontWeight: '600', color: colors.texteSecondaire, marginBottom: 5 },
  input: {
    borderWidth: 1, borderColor: colors.bordure, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 15,
    backgroundColor: '#fff', color: colors.texte,
  },
  badge: {
    alignSelf: 'flex-start', borderRadius: 999,
    paddingHorizontal: 10, paddingVertical: 3,
  },
  carte: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: colors.bordure, marginBottom: 12,
  },
});
