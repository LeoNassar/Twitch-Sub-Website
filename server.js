/**
 * ==============================================================================
 * 🚀 TWITCH SUB NEXUS - SERVEUR EXPRESS & API HELIX HAUTE PERFORMANCE
 * ==============================================================================
 * Architecture Fullstack professionnelle :
 * - Twitch OAuth 2.0 & Helix API (Abonnements, Profils, Statut du Live)
 * - Cache intelligent en mémoire pour le statut Live (anti rate-limit)
 * - API REST interne pour vérification dynamique en AJAX sans rechargement
 * - Boîte à idées communautaire interactive exclusive aux abonnés
 * - Protection stricte de session et bypass automatique pour le streamer
 */

require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// Configurations d'environnement
const CLIENT_ID = process.env.TWITCH_CLIENT_ID || '';
const CLIENT_SECRET = process.env.TWITCH_CLIENT_SECRET || '';
const REDIRECT_URI = process.env.TWITCH_REDIRECT_URI || `http://localhost:${PORT}/auth/twitch/callback`;
const BROADCASTER_ID = process.env.TWITCH_BROADCASTER_ID || '';
const CHANNEL_NAME = process.env.TWITCH_CHANNEL_NAME || 'Streamer';
const DISCORD_INVITE_URL = process.env.DISCORD_INVITE_URL || 'https://discord.gg/';

// Configuration du moteur de templates EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares fondamentaux
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Configuration des cookies de session chiffrés
app.use(session({
  name: 'nexus_session_id',
  secret: process.env.SESSION_SECRET || 'nexus_ultra_secret_development_key_998877',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 14 // 14 jours de session
  }
}));

// ==============================================================================
// 💾 CACHE ET DONNÉES EN MÉMOIRE
// ==============================================================================

// Cache du statut Live pour économiser les requêtes Twitch Helix
let streamStatusCache = {
  isLive: false,
  title: '',
  game: '',
  viewerCount: 0,
  startedAt: null,
  thumbnailUrl: '',
  lastFetched: 0
};

// VODs et Rediffusions exclusives VIP
const sampleVods = [
  {
    id: 'vod-101',
    title: 'GTA RP FlashFar • Le Casse Ultime & Cavale Nocturne',
    category: 'GTA RP',
    duration: '04h 18m',
    date: '16 Septembre 2026',
    views: '1,420',
    badge: 'Son Intégral',
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&auto=format&fit=crop&q=80',
    description: 'Session complète sans coupure de bande-son avec tout le lore du personnage et la préparation du braquage.',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' // Exemple de vidéo HTML5 fluide
  },
  {
    id: 'vod-102',
    title: 'Minecraft Modpack Better MC • Exploration des Donjons Maudits',
    category: 'Minecraft',
    duration: '03h 45m',
    date: '14 Septembre 2026',
    views: '980',
    badge: '4K 60FPS',
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    description: 'Survie coopérative hardcore avec découverte des dimensions secrètes et constructions de forteresse.',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
  },
  {
    id: 'vod-103',
    title: 'Soirée Chill & Tier List Jeux Rétro Game Boy Color',
    category: 'Just Chatting',
    duration: '02h 30m',
    date: '11 Septembre 2026',
    views: '1,150',
    badge: 'Non-Censuré',
    thumbnail: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&auto=format&fit=crop&q=80',
    description: 'Discussion interactive avec le chat, analyse des émulateurs web et souvenirs gaming.',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
  }
];

// Fichiers et bonus du Coffre VIP
const sampleVaultItems = [
  {
    id: 'vault-1',
    title: 'Pack Config Modpack Better MC (Opti Shaders + Binds)',
    category: 'Configuration',
    size: '18.4 MB',
    downloads: 384,
    icon: 'cube',
    description: 'Toutes mes options graphiques, shaders légers et raccourcis pour une fluidité parfaite à 144+ FPS.'
  },
  {
    id: 'vault-2',
    title: 'Dossier Personnage & Macro Binds FlashFar (GTA RP)',
    category: 'RP Tools',
    size: '4.2 MB',
    downloads: 512,
    icon: 'file-text',
    description: 'Trame de backstory complète, templates de fiche d\'identité et macros clavier pour les emotes RP.'
  },
  {
    id: 'vault-3',
    title: 'Pack 10 Wallpapers 4K Cyber Streamer Edition',
    category: 'Graphismes',
    size: '124 MB',
    downloads: 890,
    icon: 'image',
    description: 'Fonds d\'écrans exclusifs haute résolution conçus spécialement pour la communauté Twitch.'
  }
];

// Boîte à idées communautaire (Sub Suggestion Box)
let communitySuggestions = [
  {
    id: 1,
    author: 'Alex_Gamer',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alex',
    title: 'Découvrir un nouveau serveur GTA RP Whitelist hardcore',
    votes: 48,
    badge: 'GTA RP',
    hasVoted: false
  },
  {
    id: 2,
    author: 'KiraStream',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Kira',
    title: 'Soirée Tournoi 1v1 avec les Subs sur un modpack personnalisé',
    votes: 35,
    badge: 'Minecraft',
    hasVoted: false
  },
  {
    id: 3,
    author: 'NeoPixel',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Neo',
    title: 'Review et tests de setup / bureaux des viewers en live',
    votes: 29,
    badge: 'Just Chatting',
    hasVoted: false
  }
];

// ==============================================================================
// 🛠️ FONCTIONS UTILITAIRES TWITCH API HELIX
// ==============================================================================

/**
 * Récupère le jeton App Access Token (Client Credentials) pour les données publiques (Live stream)
 */
let appAccessToken = null;
let appTokenExpiresAt = 0;

async function getAppAccessToken() {
  if (appAccessToken && Date.now() < appTokenExpiresAt - 60000) {
    return appAccessToken;
  }
  if (!CLIENT_ID || !CLIENT_SECRET) return null;

  try {
    const res = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: 'client_credentials'
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    appAccessToken = data.access_token;
    appTokenExpiresAt = Date.now() + (data.expires_in * 1000);
    return appAccessToken;
  } catch (err) {
    console.error('Erreur Twitch App Token:', err);
    return null;
  }
}

/**
 * Interroge l'API Twitch pour savoir si le streamer est actuellement en direct
 */
async function fetchStreamStatus() {
  const now = Date.now();
  // Cache de 60 secondes
  if (now - streamStatusCache.lastFetched < 60000) {
    return streamStatusCache;
  }

  if (!BROADCASTER_ID || !CLIENT_ID) {
    streamStatusCache.lastFetched = now;
    return streamStatusCache;
  }

  try {
    const token = await getAppAccessToken();
    if (!token) return streamStatusCache;

    const res = await fetch(`https://api.twitch.tv/helix/streams?user_id=${BROADCASTER_ID}`, {
      headers: {
        'Client-Id': CLIENT_ID,
        'Authorization': `Bearer ${token}`
      }
    });

    if (res.ok) {
      const data = await res.json();
      if (data.data && data.data.length > 0) {
        const stream = data.data[0];
        streamStatusCache = {
          isLive: true,
          title: stream.title,
          game: stream.game_name,
          viewerCount: stream.viewer_count,
          startedAt: stream.started_at,
          thumbnailUrl: stream.thumbnail_url.replace('{width}', '640').replace('{height}', '360'),
          lastFetched: now
        };
      } else {
        streamStatusCache = {
          isLive: false,
          title: 'Actuellement hors-ligne',
          game: 'Rendez-vous bientôt en stream !',
          viewerCount: 0,
          startedAt: null,
          thumbnailUrl: '',
          lastFetched: now
        };
      }
    }
  } catch (err) {
    console.error('Erreur fetchStreamStatus:', err);
  }

  return streamStatusCache;
}

// Variables globales partagées pour chaque vue EJS
app.use(async (req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.channelName = CHANNEL_NAME;
  res.locals.discordUrl = DISCORD_INVITE_URL;
  res.locals.liveStatus = await fetchStreamStatus();
  next();
});

// Middleware d'authentification et de protection Sub
function requireSub(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  if (!req.session.user.isSubscribed) {
    return res.redirect('/not-sub');
  }
  next();
}

// ==============================================================================
// 🌐 ROUTES PRINCIPALES
// ==============================================================================

// Accueil public avec vitrine interactive
app.get('/', (req, res) => {
  res.render('index', {
    vodsPreview: sampleVods.slice(0, 3),
    vaultPreview: sampleVaultItems.slice(0, 3)
  });
});

// Étape 1 : Déclencher la connexion Twitch OAuth 2.0
app.get('/login', (req, res) => {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    return res.render('error', {
      title: 'Configuration requise',
      message: 'Les identifiants TWITCH_CLIENT_ID ou TWITCH_CLIENT_SECRET ne sont pas renseignés dans le fichier .env.'
    });
  }

  const twitchAuthUrl = new URL('https://id.twitch.tv/oauth2/authorize');
  twitchAuthUrl.searchParams.set('client_id', CLIENT_ID);
  twitchAuthUrl.searchParams.set('redirect_uri', REDIRECT_URI);
  twitchAuthUrl.searchParams.set('response_type', 'code');
  twitchAuthUrl.searchParams.set('scope', 'user:read:subscriptions');
  twitchAuthUrl.searchParams.set('force_verify', 'false');

  res.redirect(twitchAuthUrl.toString());
});

// Étape 2 : Callback OAuth2 avec traitement Helix API
app.get('/auth/twitch/callback', async (req, res) => {
  const { code, error, error_description } = req.query;

  if (error) {
    return res.render('error', {
      title: 'Autorisation refusée',
      message: `Twitch a retourné une erreur : ${error_description || error}`
    });
  }

  if (!code) {
    return res.redirect('/');
  }

  try {
    // 2.1 Échange du code temporaire contre le jeton utilisateur
    const tokenRes = await fetch('https://id.twitch.tv/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI
      })
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) {
      throw new Error(tokenData.message || 'Échec de l\'obtention du token Twitch.');
    }

    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;

    // 2.2 Récupération du profil utilisateur
    const userRes = await fetch('https://api.twitch.tv/helix/users', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Client-Id': CLIENT_ID
      }
    });

    const userData = await userRes.json();
    if (!userRes.ok || !userData.data || userData.data.length === 0) {
      throw new Error('Impossible de récupérer le profil Twitch de l\'utilisateur.');
    }

    const twitchUser = userData.data[0];

    // 2.3 Vérification de l'abonnement
    let isSubscribed = false;
    let subDetails = null;

    // Si l'utilisateur connecté est le créateur lui-même
    if (BROADCASTER_ID && twitchUser.id === String(BROADCASTER_ID)) {
      isSubscribed = true;
      subDetails = {
        tier: '3000',
        tierLabel: 'Tier 3 (Fondateur/Streamer)',
        isGift: false,
        streak: 'Créateur Officiel'
      };
    } else if (BROADCASTER_ID) {
      const subUrl = `https://api.twitch.tv/helix/subscriptions/user?broadcaster_id=${BROADCASTER_ID}&user_id=${twitchUser.id}`;
      const subRes = await fetch(subUrl, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Client-Id': CLIENT_ID
        }
      });

      if (subRes.ok) {
        const subData = await subRes.json();
        if (subData.data && subData.data.length > 0) {
          isSubscribed = true;
          const sub = subData.data[0];
          const tierLabels = { '1000': 'Sub Tier 1', '2000': 'Sub Tier 2', '3000': 'Sub Tier 3' };
          subDetails = {
            tier: sub.tier,
            tierLabel: tierLabels[sub.tier] || `Sub Tier ${sub.tier}`,
            isGift: sub.is_gift || false,
            streak: 'Abonné Fidèle'
          };
        }
      } else if (subRes.status === 404) {
        isSubscribed = false;
      }
    }

    // 2.4 Sauvegarde de la session enrichie
    req.session.user = {
      id: twitchUser.id,
      login: twitchUser.login,
      displayName: twitchUser.display_name,
      profileImageUrl: twitchUser.profile_image_url,
      accessToken,
      refreshToken,
      isSubscribed,
      subDetails,
      isBroadcaster: BROADCASTER_ID && twitchUser.id === String(BROADCASTER_ID),
      joinedAt: new Date().toLocaleDateString('fr-FR')
    };

    if (isSubscribed) {
      res.redirect('/vip?welcome=1');
    } else {
      res.redirect('/not-sub');
    }

  } catch (err) {
    console.error('Erreur OAuth Twitch :', err);
    res.render('error', {
      title: 'Erreur d\'authentification',
      message: err.message || 'Une anomalie est survenue lors de la connexion.'
    });
  }
});

// Étape 3 : Le Grand Hub VIP (Réservé aux abonnés)
app.get('/vip', requireSub, (req, res) => {
  res.render('vip', {
    vods: sampleVods,
    vaultItems: sampleVaultItems,
    suggestions: communitySuggestions,
    isFirstVisit: req.query.welcome === '1'
  });
});

// Étape 4 : Page de restriction esthétique pour non-abonnés
app.get('/not-sub', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  if (req.session.user.isSubscribed) {
    return res.redirect('/vip');
  }
  res.render('not-sub', {
    vodsPreview: sampleVods.slice(0, 2),
    vaultPreview: sampleVaultItems.slice(0, 2)
  });
});

// ==============================================================================
// ⚡ ROUTES API AJAX HAUTE VITESSE (POUR LES MICRO-INTERACTIONS FRONTEND)
// ==============================================================================

// Vérification de statut instantanée en arrière-plan (sans rechargement de page)
app.get('/api/check-sub', async (req, res) => {
  if (!req.session.user || !req.session.user.accessToken) {
    return res.status(401).json({ success: false, message: 'Non authentifié' });
  }

  const user = req.session.user;
  if (user.isBroadcaster) {
    user.isSubscribed = true;
    return res.json({ success: true, isSubscribed: true, subDetails: user.subDetails });
  }

  try {
    const subUrl = `https://api.twitch.tv/helix/subscriptions/user?broadcaster_id=${BROADCASTER_ID}&user_id=${user.id}`;
    const subRes = await fetch(subUrl, {
      headers: {
        'Authorization': `Bearer ${user.accessToken}`,
        'Client-Id': CLIENT_ID
      }
    });

    if (subRes.ok) {
      const subData = await subRes.json();
      if (subData.data && subData.data.length > 0) {
        user.isSubscribed = true;
        const sub = subData.data[0];
        const tierLabels = { '1000': 'Sub Tier 1', '2000': 'Sub Tier 2', '3000': 'Sub Tier 3' };
        user.subDetails = {
          tier: sub.tier,
          tierLabel: tierLabels[sub.tier] || `Sub Tier ${sub.tier}`,
          isGift: sub.is_gift || false,
          streak: 'Abonné Vérifié'
        };
        return res.json({ success: true, isSubscribed: true, subDetails: user.subDetails });
      }
    }

    user.isSubscribed = false;
    user.subDetails = null;
    return res.json({ success: true, isSubscribed: false });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// Endpoint pour rafraîchir en redirection classique
app.get('/refresh-status', async (req, res) => {
  if (!req.session.user) return res.redirect('/login');
  if (req.session.user.isBroadcaster) return res.redirect('/vip');

  try {
    const user = req.session.user;
    const subUrl = `https://api.twitch.tv/helix/subscriptions/user?broadcaster_id=${BROADCASTER_ID}&user_id=${user.id}`;
    const subRes = await fetch(subUrl, {
      headers: {
        'Authorization': `Bearer ${user.accessToken}`,
        'Client-Id': CLIENT_ID
      }
    });

    if (subRes.ok) {
      const subData = await subRes.json();
      if (subData.data && subData.data.length > 0) {
        user.isSubscribed = true;
        const sub = subData.data[0];
        const tierLabels = { '1000': 'Sub Tier 1', '2000': 'Sub Tier 2', '3000': 'Sub Tier 3' };
        user.subDetails = {
          tier: sub.tier,
          tierLabel: tierLabels[sub.tier] || `Sub Tier ${sub.tier}`,
          isGift: sub.is_gift || false,
          streak: 'Abonné Actif'
        };
        return res.redirect('/vip?welcome=1');
      }
    }
    user.isSubscribed = false;
    res.redirect('/not-sub');
  } catch {
    res.redirect('/login');
  }
});

// Récupération dynamique de l'état Live
app.get('/api/live-status', async (req, res) => {
  const status = await fetchStreamStatus();
  res.json(status);
});

// Boîte à idées : Soumettre une nouvelle idée (Sub-only)
app.post('/api/suggestions', requireSub, (req, res) => {
  const { title, category } = req.body;
  if (!title || title.trim().length < 5) {
    return res.status(400).json({ success: false, message: 'Le titre doit comporter au moins 5 caractères.' });
  }

  const newSuggestion = {
    id: Date.now(),
    author: req.session.user.displayName,
    avatar: req.session.user.profileImageUrl,
    title: title.trim(),
    votes: 1,
    badge: category || 'Général',
    hasVoted: true
  };

  communitySuggestions.unshift(newSuggestion);
  res.json({ success: true, suggestion: newSuggestion });
});

// Boîte à idées : Voter pour une idée (Sub-only)
app.post('/api/suggestions/:id/vote', requireSub, (req, res) => {
  const id = parseInt(req.params.id);
  const suggestion = communitySuggestions.find(s => s.id === id);
  if (!suggestion) {
    return res.status(404).json({ success: false, message: 'Idée non trouvée' });
  }
  suggestion.votes += 1;
  res.json({ success: true, newVotes: suggestion.votes });
});

// Déconnexion
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`=============================================================`);
  console.log(` 💜 TWITCH SUB NEXUS v2.0 READY`);
  console.log(` 🌐 Serveur actif sur : http://localhost:${PORT}`);
  console.log(` 🔗 Callback Twitch : ${REDIRECT_URI}`);
  console.log(`=============================================================`);
});
