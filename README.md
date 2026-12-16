# 🟣 TWITCH SUB NEXUS v2.0 - PLATEFORME ÉLITE POUR COMMUNAUTÉ TWITCH

Bienvenue sur le projet **Twitch Sub Nexus**, une plateforme web haut de gamme conçue sur mesure pour les streamers et leurs abonnés.

---

## 🌟 Nouvelles Fonctionnalités & Design UX/UI v2.0

1. **Design Cyber-Glassmorphism & Thème Sombre Twitch** :
   - Fond dynamique avec particules ambiantes interactives.
   - Effets de cartes en verre fumé, néons Twitch violets (`#9146ff`) et accents émeraude (`#00f593`).
   - Animations soignées et typographie moderne Inter.

2. **🔴 Statut Live Twitch en Temps Réel** :
   - Détection automatique si vous êtes en direct sur Twitch avec mise en cache anti-rate-limit.
   - Badge clignotant pulsé avec nombre de spectateurs en direct dans la barre de navigation.

3. **🎬 Hub Vidéo VOD & Replay Intégral** :
   - Lecteur vidéo cinéma intégré (plein écran / modal avec fermeture par touche Échap).
   - Filtrage dynamique par catégorie (GTA RP, Minecraft, Just Chatting) et recherche instantanée.
   - Badges de qualité (4K, Son Intégral sans coupure copyright).

4. **📦 Le Coffre des Abonnés (VIP Vault)** :
   - Espace de téléchargement exclusif pour vos modpacks (Better MC), dossiers de personnage GTA RP, configs de shaders et fonds d'écran 4K.
   - Carte d'intégration avec le serveur Discord de la chaîne.

5. **💡 Boîte à Idées & Sondages Interactifs (Sub-Only)** :
   - Les abonnés peuvent soumettre des propositions de jeux ou de concepts de live en AJAX.
   - Système de vote instantané (+1) avec mise à jour en temps réel sans rechargement de page.

6. **🎖️ Passeport Sub Numérique & Animation de Victoire** :
   - Carte de membre stylisée avec photo de profil Twitch, pseudo, ID et palier de sub (Tier 1/2/3, Prime, Créateur).
   - Explosion de confettis personnalisée lors du premier déblocage de l'espace VIP.

7. **⚡ Vérification Sub Ultra-Rapide en AJAX** :
   - Bouton de revérification avec spinner dynamique pour les viewers qui viennent tout juste d'utiliser leur sub Prime ou de s'abonner.

---

## 🚀 Démarrage Rapide

### 1. Installer les dépendances
```bash
npm install
```

### 2. Configurer `.env`
Dupliquez `.env.example` en `.env` :
```bash
cp .env.example .env
```
Renseignez vos clés obtenues sur la [Console Développeur Twitch](https://dev.twitch.tv/console/apps) :
- `TWITCH_CLIENT_ID`
- `TWITCH_CLIENT_SECRET`
- `TWITCH_REDIRECT_URI` (ex: `http://localhost:3000/auth/twitch/callback`)
- `TWITCH_BROADCASTER_ID` (l'identifiant numérique de votre chaîne)
- `TWITCH_CHANNEL_NAME` (votre pseudo Twitch)

### 3. Lancer le serveur
```bash
npm start
```
Ouvrez votre navigateur sur : **`http://localhost:3000`**

---

## 🔒 Sécurité et Bonnes Pratiques
- **Bypass Streamer Automatique** : Le créateur (`TWITCH_BROADCASTER_ID`) dispose d'un accès VIP complet sans avoir à s'auto-abonner.
- **Protection côté serveur** : Toutes les routes sensibles (`/vip`, `/api/suggestions`, etc.) sont gardées par le middleware `requireSub`.
