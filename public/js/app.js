/**
 * ==============================================================================
 * 🌟 TWITCH SUB NEXUS - FRONTEND ENGINE & MICRO-INTERACTIONS
 * ==============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initAmbientCanvas();
  
  // Handlers pour les boutons VOD et Vault
  document.addEventListener('click', (e) => {
    const vodBtn = e.target.closest('.open-vod-btn');
    if (vodBtn) {
      const url = vodBtn.getAttribute('data-video-url');
      const title = vodBtn.getAttribute('data-video-title');
      if (window.openVideoModal) window.openVideoModal(url, title);
    }

    const dlBtn = e.target.closest('.download-vault-btn');
    if (dlBtn) {
      const title = dlBtn.getAttribute('data-item-title');
      showToast('Téléchargement démarré : ' + title, 'success');
    }
  });
initTabs();
  initVideoModal();
  initVodFilter();
  initSuggestionBox();
  initAjaxSubCheck();
  checkWelcomeConfetti();
});

// ==============================================================================
// 1. PARTICULES AMBIANTES EN ARRIÈRE-PLAN
// ==============================================================================
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const particles = [];
  const particleCount = Math.min(Math.floor(width / 25), 55);
  const colors = ['#9146ff', '#bf94ff', '#00f593', '#00e5ff'];

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2 + 0.8,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      alpha: Math.random() * 0.5 + 0.2
    });
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    for (let p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.fill();
    }

    requestAnimationFrame(render);
  }

  render();

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });
}

// ==============================================================================
// 2. SYSTÈME D'ONGLETS VIP HUB
// ==============================================================================
function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-content-panel');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabButtons.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const activePanel = document.getElementById(targetTab);
      if (activePanel) activePanel.classList.add('active');
    });
  });
}

// ==============================================================================
// 3. LECTEUR VIDÉO MODAL CINÉMA
// ==============================================================================
function initVideoModal() {
  const modal = document.getElementById('video-modal');
  const player = document.getElementById('modal-video-player');
  const titleElem = document.getElementById('modal-video-title');
  const closeBtn = document.getElementById('modal-close-btn');

  if (!modal || !player) return;

  window.openVideoModal = function (url, title) {
    if (player) {
      player.src = url;
      player.play();
    }
    if (titleElem) titleElem.textContent = title;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };

  function closeModal() {
    modal.classList.remove('is-open');
    if (player) {
      player.pause();
      player.src = '';
    }
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
}

// ==============================================================================
// 4. FILTRAGE ET RECHERCHE DES VODS
// ==============================================================================
function initVodFilter() {
  const searchInput = document.getElementById('vod-search-input');
  const filterPills = document.querySelectorAll('.vod-filter-pill');
  const vodCards = document.querySelectorAll('.vod-card');

  if (!vodCards.length) return;

  let activeCategory = 'all';

  function applyFilters() {
    const query = (searchInput ? searchInput.value : '').toLowerCase().trim();

    vodCards.forEach(card => {
      const title = card.getAttribute('data-title').toLowerCase();
      const category = card.getAttribute('data-category');

      const matchesSearch = title.includes(query);
      const matchesCategory = (activeCategory === 'all' || category === activeCategory);

      if (matchesSearch && matchesCategory) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.getAttribute('data-category');
      applyFilters();
    });
  });
}

// ==============================================================================
// 5. BOÎTE À IDÉES COMMUNAUTAIRE (AJAX SUB-ONLY)
// ==============================================================================
function initSuggestionBox() {
  const form = document.getElementById('suggestion-form');
  const list = document.getElementById('suggestions-list');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('suggestion-input');
      const select = document.getElementById('suggestion-category');
      const text = input.value.trim();
      const category = select.value;

      if (text.length < 5) {
        showToast('Veuillez décrire votre idée avec au moins 5 caractères.', 'warning');
        return;
      }

      try {
        const res = await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: text, category })
        });

        const data = await res.json();
        if (data.success) {
          input.value = '';
          showToast('Votre idée a été soumise avec succès aux abonnés !', 'success');
          // Insertion dans la liste
          if (list) {
            const card = createSuggestionNode(data.suggestion);
            list.prepend(card);
          }
        } else {
          showToast(data.message || 'Erreur lors de la soumission.', 'error');
        }
      } catch (err) {
        showToast('Erreur de connexion au serveur.', 'error');
      }
    });
  }

  // Gestion des votes
  document.addEventListener('click', async (e) => {
    const voteBtn = e.target.closest('.vote-box');
    if (!voteBtn) return;

    const id = voteBtn.getAttribute('data-id');
    try {
      const res = await fetch(`/api/suggestions/${id}/vote`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        const counter = voteBtn.querySelector('.vote-count');
        if (counter) counter.textContent = data.newVotes;
        showToast('+1 vote enregistré !', 'success');
        voteBtn.style.pointerEvents = 'none';
        voteBtn.style.opacity = '0.7';
      }
    } catch {
      showToast('Impossible d\'enregistrer le vote.', 'error');
    }
  });
}

function createSuggestionNode(s) {
  const div = document.createElement('div');
  div.className = 'suggestion-card';
  div.innerHTML = `
    <div class="vote-box" data-id="${s.id}">
      <span style="font-size: 1.2rem;">▲</span>
      <span class="vote-count">${s.votes}</span>
    </div>
    <div style="flex: 1;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
        <span class="badge badge-sub" style="font-size: 0.7rem;">${s.badge}</span>
        <span style="font-size: 0.8rem; color: var(--text-muted);">Proposé par <strong>${s.author}</strong></span>
      </div>
      <p style="font-weight: 600; font-size: 1rem; color: var(--text-main);">${s.title}</p>
    </div>
  `;
  return div;
}

// ==============================================================================
// 6. VÉRIFICATION AJAX SUB RAPIDE
// ==============================================================================
function initAjaxSubCheck() {
  const checkBtn = document.getElementById('ajax-check-sub-btn');
  if (!checkBtn) return;

  checkBtn.addEventListener('click', async () => {
    const originalText = checkBtn.innerHTML;
    checkBtn.innerHTML = `<span>⏳ Vérification Twitch en cours...</span>`;
    checkBtn.disabled = true;

    try {
      const res = await fetch('/api/check-sub');
      const data = await res.json();

      if (data.isSubscribed) {
        showToast('🎉 Abonnement vérifié avec succès ! Redirection...', 'success');
        setTimeout(() => {
          window.location.href = '/vip?welcome=1';
        }, 1200);
      } else {
        showToast('Aucun abonnement actif trouvé. Assurez-vous d\'être sub sur Twitch !', 'warning');
        checkBtn.innerHTML = originalText;
        checkBtn.disabled = false;
      }
    } catch (err) {
      showToast('Erreur lors de la vérification de statut.', 'error');
      checkBtn.innerHTML = originalText;
      checkBtn.disabled = false;
    }
  });
}

// ==============================================================================
// 7. SYSTÈME DE TOAST NOTIFICATIONS
// ==============================================================================
function showToast(message, type = 'info') {
  let container = document.getElementById('nexus-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'nexus-toast-container';
    container.className = 'nexus-toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'nexus-toast';

  const icons = {
    success: '✅',
    warning: '⚠️',
    error: '❌',
    info: '💜'
  };

  toast.innerHTML = `
    <span style="font-size: 1.2rem;">${icons[type] || '💜'}</span>
    <span style="font-size: 0.92rem; font-weight: 500;">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// ==============================================================================
// 8. EFFET CONFETTI DE BIENVENUE VIP
// ==============================================================================
function checkWelcomeConfetti() {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('welcome') === '1') {
    launchConfetti();
  }
}

function launchConfetti() {
  const canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = [];
  const colors = ['#9146ff', '#00f593', '#00e5ff', '#ffb800', '#ffffff'];

  for (let i = 0; i < 90; i++) {
    pieces.push({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.7) * 16,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      gravity: 0.35,
      rotation: Math.random() * 360,
      vRotation: (Math.random() - 0.5) * 10
    });
  }

  let frames = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.vRotation;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });

    frames++;
    if (frames < 140) {
      requestAnimationFrame(animate);
    } else {
      canvas.remove();
    }
  }

  animate();
  showToast('👑 Bienvenue dans votre Espace VIP Sub ! Accès débloqué.', 'success');
}
