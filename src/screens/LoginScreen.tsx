import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../AuthContext';
import { Bouton, Champ } from '../components';
import { colors } from '../theme';

export default function LoginScreen({ navigation }: any) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError('');
    setLoading(true);
    try {
      await login(email.trim(), motDePasse);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connexion impossible');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>🩸</Text>
        <Text style={styles.titre}>FasoSang</Text>
        <Text style={styles.sousTitre}>Donnez votre sang, sauvez des vies</Text>

        {error ? <Text style={styles.erreur}>{error}</Text> : null}

        <View style={{ width: '100%', marginTop: 24 }}>
          <Champ label="Email" value={email} onChangeText={setEmail}
                 autoCapitalize="none" keyboardType="email-address" placeholder="vous@exemple.bf" />
          <Champ label="Mot de passe" value={motDePasse} onChangeText={setMotDePasse}
                 secureTextEntry placeholder="••••••••" />
          <Bouton titre="Se connecter" onPress={submit} loading={loading}
                  disabled={!email || !motDePasse} />
          <Bouton titre="Créer un compte donneur" variante="contour"
                  onPress={() => navigation.navigate('Inscription')} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.surface },
  logo: { fontSize: 56 },
  titre: { fontSize: 30, fontWeight: '800', color: colors.rouge },
  sousTitre: { color: colors.texteSecondaire, marginTop: 4 },
  erreur: { color: colors.critical, marginTop: 16, textAlign: 'center' },
});
