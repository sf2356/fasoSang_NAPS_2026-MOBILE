# FasoSang Mobile — Guide de test

Application mobile **donneur** (Expo / React Native). Les comptes CENTRE et
ADMIN restent réservés au site web (`fasoSang_FRONT`) — l'app mobile refuse
volontairement leur connexion (`AuthContext.tsx`, message *"Cette
application est réservée aux donneurs"*).

## Ce qui a été complété dans cette version

- `CentresScreen.tsx` (nouvel onglet **Centres**) : liste des centres de
  collecte actifs, avec lien "Voir l'itinéraire" vers Google Maps.
- `EditProfileScreen.tsx` (nouvel écran, accessible depuis l'onglet
  **Profil** → *Modifier mon profil*) : formulaire complet (identité,
  groupe sanguin, poids, date de naissance, localisation + GPS), aligné sur
  le formulaire équivalent du site web.
- `App.tsx` restructuré : un `Stack.Navigator` englobe désormais les onglets
  pour permettre la navigation vers l'écran d'édition de profil.

Le reste (connexion, inscription avec géolocalisation, accueil avec
éligibilité/besoins urgents/campagnes, historique des dons, notifications)
existait déjà et n'a pas été modifié.

## 1. Prérequis

- Node.js 18+ et npm installés sur votre machine.
- L'application Expo Go sur votre téléphone (Android : Play Store, iOS : App
  Store) **ou** un émulateur Android Studio / simulateur Xcode.
- Le backend Spring Boot (`fasoSang_BACK`) démarré et accessible sur le
  réseau local — voir étape 3.

## 2. Installation

```bash
cd fasoSang_MOBILE
npm install
```

(Le sandbox où j'ai travaillé n'a pas accès au registre npm, donc je n'ai
pas pu exécuter `npm install` ni `expo start` ici — j'ai seulement pu
vérifier la syntaxe TypeScript de chaque fichier de façon isolée. Il faudra
donc faire cette installation sur votre poste.)

## 3. Démarrer le backend et trouver l'IP à utiliser

```bash
cd fasoSang_BACK
mvn spring-boot:run
```

Chargez si besoin `data-test-complet.sql` pour avoir des donneurs/centres
de démo. Le backend écoute sur `http://localhost:8080/api`.

**Important** : sur un téléphone physique ou un émulateur, `localhost` pointe
vers l'appareil lui-même, pas vers votre PC. Il faut donc utiliser l'adresse
IP locale de votre ordinateur :

- **Téléphone physique via Expo Go** : votre PC et votre téléphone doivent
  être sur le **même réseau Wi-Fi**. Trouvez l'IP de votre PC :
  - Windows : `ipconfig` → ligne "Adresse IPv4"
  - macOS/Linux : `ifconfig` ou `ip addr` → ex. `192.168.1.23`
- **Émulateur Android Studio** : utilisez l'IP spéciale `10.0.2.2` (elle
  redirige automatiquement vers `localhost` de votre PC).
- **Simulateur iOS (Xcode, sur Mac)** : `localhost` fonctionne directement.

Modifiez `src/config.ts` en conséquence :

```ts
export const API_URL = 'http://192.168.1.23:8080/api'; // votre IP réelle
```

Vérifiez aussi que le pare-feu de votre PC autorise les connexions entrantes
sur le port 8080, et que `cors.allowed.origins` (dans
`application.properties` du backend) n'a pas besoin d'être modifié pour
l'app mobile : CORS est une restriction de navigateur web, elle ne
s'applique pas aux requêtes `fetch()` d'une app native. Elle ne compte que
si vous testez avec `expo start --web`.

## 4. Lancer l'application mobile

```bash
cd fasoSang_MOBILE
npx expo start
```

Un QR code s'affiche dans le terminal (et sur `http://localhost:19002` si
Expo Dev Tools s'ouvre dans le navigateur) :

- **Android (téléphone physique)** : ouvrez l'app Expo Go et scannez le QR
  code directement depuis son onglet "Scan QR code".
- **iOS (téléphone physique)** : scannez le QR code avec l'app **Appareil
  photo** native ; elle proposera d'ouvrir le lien dans Expo Go.
- **Émulateur Android** (Android Studio déjà ouvert avec un appareil virtuel
  lancé) : appuyez sur `a` dans le terminal où tourne `expo start`.
- **Simulateur iOS** (Mac + Xcode) : appuyez sur `i`.
- **Navigateur** (dépannage rapide, rendu approximatif) : appuyez sur `w`.

## 5. Scénario de test complet

1. **Inscription** : sur l'écran de connexion, "Créer un compte donneur" →
   remplissez le formulaire (groupe sanguin, poids ≥ 50 kg, date de
   naissance), testez le bouton GPS (autorisez la localisation), validez.
   Vous êtes automatiquement connecté et redirigé vers les onglets.
2. **Accueil** : vérifiez que la bannière d'éligibilité s'affiche, ainsi que
   les besoins urgents actifs et les campagnes à venir (créés au préalable
   côté centre via le site web ou la collection Bruno). Tirez vers le bas
   pour rafraîchir.
3. **Centres** : vérifiez que les centres actifs s'affichent avec leur
   adresse ; testez "Voir l'itinéraire" (ouvre Google Maps si le centre a
   des coordonnées GPS).
4. **Mes dons** : au départ vide. Enregistrez un don pour ce donneur depuis
   l'espace centre du site web (`Centre → Dons → Enregistrer un don`), puis
   revenez sur l'onglet et tirez pour rafraîchir : le don doit apparaître.
5. **Notifications** : créez un besoin urgent compatible avec le groupe
   sanguin du donneur de test depuis l'espace centre — une notification
   doit apparaître dans l'onglet ; testez "Marquer comme lu" et "Tout
   marquer comme lu".
6. **Profil** : basculez le switch "Disponible pour un don" (vérifiez côté
   web/API que `disponible` change) ; ouvrez "Modifier mon profil", changez
   un champ (ex. la ville), enregistrez, revenez en arrière et confirmez
   que la fiche affiche la nouvelle valeur. Terminez par "Se déconnecter".
7. **Connexion refusée pour CENTRE/ADMIN** : essayez de vous connecter avec
   un compte centre ou admin existant — l'app doit refuser avec le message
   dédié, sans planter.

## 6. Dépannage

- **"Network request failed" / rien ne se charge** : l'IP dans
  `src/config.ts` est probablement fausse, ou le téléphone n'est pas sur le
  même Wi-Fi que le PC, ou le pare-feu bloque le port 8080. Testez d'abord
  l'IP choisie depuis le navigateur du téléphone :
  `http://VOTRE_IP:8080/api/centres` doit répondre un JSON.
  - Notez que `/centres` répond même sans être connecté (endpoint public
    et cette requête n'a pas besoin de rôle spécifique), c'est donc un bon
    test de connectivité brut.
- **Erreur 401 partout après connexion** : le token JWT n'est peut-être pas
  transmis — vérifiez qu'`AsyncStorage` fonctionne (relancez l'app en
  effaçant le cache Expo Go : secouez le téléphone → "Reload").
- **Emulateur Android ne trouve pas le serveur alors que `10.0.2.2` est
  bien configuré** : redémarrez `mvn spring-boot:run` en écoutant sur
  `0.0.0.0` (comportement par défaut de Spring Boot, donc normalement déjà
  le cas).
- **Rien ne s'affiche après `npx expo start` sur téléphone physique** :
  vérifiez que le mode "Tunnel" n'est pas nécessaire (réseaux Wi-Fi
  d'entreprise/invité isolant les appareils) : `npx expo start --tunnel`
  (plus lent, mais contourne l'isolement réseau).
- **TypeScript / build** : pour une vérification rapide sans lancer
  l'app, `npx tsc --noEmit` (après `npm install`) doit passer sans erreur.
