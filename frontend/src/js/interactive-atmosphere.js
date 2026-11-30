/**
 * ANKRI CANDLE — Interactive Sensory Atmosphere & Candle Flame Engine
 * Adds:
 * 1. Hero Candle Atmosphere Mode (Golden candlelight ambient mode + realistic sound)
 * 2. Interactive SVG Flickering Flame on every Shop Candle
 * 3. Floating Golden Embers Particle System
 * 4. 3D Card Hover Physics
 * 5. Quick-access Floating Zen Sanctuary Pill
 */

(function initInteractiveAtmosphere() {
  let audioCtx = null;
  let crackleGain = null;
  let isAtmosphereLit = false;

  // ── Web Audio Crackle Sound Synthesizer ──────────────────────────────────
  function getAudioContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playMatchStrikeSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      // Noise buffer for strike sound
      const bufferSize = ctx.sampleRate * 0.15;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.05));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 3;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
    } catch (e) {
      console.warn('Audio effect unavailable:', e);
    }
  }

  function startAtmosphereCrackle() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      if (!crackleGain) {
        crackleGain = ctx.createGain();
        crackleGain.gain.setValueAtTime(0.001, ctx.currentTime);
        crackleGain.connect(ctx.destination);

        // Continuous subtle wood-wick crackle simulation
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
          // Occasional sharp crackle pop
          if (Math.random() < 0.0035) {
            data[i] = (Math.random() * 2 - 1) * 0.7;
          } else {
            data[i] = (Math.random() * 2 - 1) * 0.015;
          }
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 2200;
        filter.Q.value = 1.2;

        source.connect(filter);
        filter.connect(crackleGain);
        source.start();
      }

      // Fade in gently
      crackleGain.gain.cancelScheduledValues(ctx.currentTime);
      crackleGain.gain.setValueAtTime(crackleGain.gain.value, ctx.currentTime);
      crackleGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.2);
    } catch (e) {
      console.warn('Audio crackle unavailable:', e);
    }
  }

  function stopAtmosphereCrackle() {
    if (crackleGain && audioCtx) {
      try {
        crackleGain.gain.cancelScheduledValues(audioCtx.currentTime);
        crackleGain.gain.setValueAtTime(crackleGain.gain.value, audioCtx.currentTime);
        crackleGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.8);
      } catch (e) {}
    }
  }

  // ── Floating Embers Particle Canvas ──────────────────────────────────────
  let canvas, ctx, particles = [], animationId;

  function initEmbersCanvas() {
    canvas = document.getElementById('ambient-embers-canvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    particles = [];
    const count = Math.min(window.innerWidth < 768 ? 25 : 55, 60);
    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }
  }

  function createParticle() {
    return {
      x: Math.random() * (canvas?.width || window.innerWidth),
      y: (canvas?.height || window.innerHeight) + Math.random() * 100,
      radius: Math.random() * 2.2 + 0.8,
      speedY: Math.random() * 0.9 + 0.35,
      speedX: (Math.random() - 0.5) * 0.6,
      opacity: Math.random() * 0.7 + 0.3,
      fadeRate: Math.random() * 0.004 + 0.002,
      pulse: Math.random() * Math.PI * 2,
    };
  }

  function animateEmbers() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y -= p.speedY;
      p.x += p.speedX;
      p.pulse += 0.03;
      p.opacity -= p.fadeRate;

      if (p.opacity <= 0 || p.y < -20) {
        particles[i] = createParticle();
        particles[i].y = canvas.height + 10;
        continue;
      }

      const glow = Math.sin(p.pulse) * 0.25 + 0.75;
      const currentAlpha = Math.max(0, p.opacity * glow);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 185, 55, ${currentAlpha})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(255, 140, 20, 0.8)';
      ctx.fill();
    }

    if (isAtmosphereLit) {
      animationId = requestAnimationFrame(animateEmbers);
    }
  }

  // ── Global Card Flame Toggle ─────────────────────────────────────────────
  window.toggleCardFlame = function (btn) {
    playMatchStrikeSound();
    const cardWrap = btn.closest('.shop-card-image-wrap');
    if (!cardWrap) return;

    const flame = cardWrap.querySelector('.card-flame-overlay');
    const isLit = flame?.classList.contains('lit');

    if (isLit) {
      // Extinguish
      flame.classList.remove('lit');
      cardWrap.classList.remove('card-lit');
      btn.classList.remove('active');
      btn.innerHTML = '<span>🔥</span> <span>Light</span>';
    } else {
      // Light
      flame?.classList.add('lit');
      cardWrap.classList.add('card-lit');
      btn.classList.add('active');
      btn.innerHTML = '<span>💨</span> <span>Extinguish</span>';

      // Subtle toast or notification
      if (typeof window.showToast === 'function') {
        const name = cardWrap.closest('.shop-card')?.querySelector('.shop-card-name')?.textContent || 'Candle';
        window.showToast(`🔥 "${name}" is now glowing!`);
      }
    }
  };

  // ── Setup Hero Atmosphere & Interactive Listeners ────────────────────────
  function setupAtmosphereControls() {
    const heroBtn = document.getElementById('hero-light-atmosphere-btn');
    const heroBtnText = document.getElementById('hero-flame-btn-text');
    const heroFlameEmoji = document.getElementById('hero-flame-emoji');

    if (heroBtn) {
      heroBtn.addEventListener('click', () => {
        isAtmosphereLit = !isAtmosphereLit;
        playMatchStrikeSound();

        if (isAtmosphereLit) {
          document.body.classList.add('candle-atmosphere-active');
          heroBtn.classList.add('active');
          if (heroBtnText) heroBtnText.textContent = 'Extinguish Atmosphere';
          if (heroFlameEmoji) heroFlameEmoji.textContent = '💨';

          startAtmosphereCrackle();
          if (!canvas) initEmbersCanvas();
          cancelAnimationFrame(animationId);
          animateEmbers();

          // Light all visible product cards in the shop grid for a magical effect!
          document.querySelectorAll('.card-flame-overlay').forEach(f => f.classList.add('lit'));
          document.querySelectorAll('.shop-card-image-wrap').forEach(w => w.classList.add('card-lit'));
          document.querySelectorAll('.shop-card-light-btn').forEach(b => {
            b.classList.add('active');
            b.innerHTML = '<span>💨</span> <span>Extinguish</span>';
          });

          if (typeof window.showToast === 'function') {
            window.showToast('🕯️ Evening Candlelight Ambiance Activated');
          }
        } else {
          document.body.classList.remove('candle-atmosphere-active');
          heroBtn.classList.remove('active');
          if (heroBtnText) heroBtnText.textContent = 'Light Sanctuary Flame';
          if (heroFlameEmoji) heroFlameEmoji.textContent = '🕯️';

          stopAtmosphereCrackle();
          if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Extinguish shop cards
          document.querySelectorAll('.card-flame-overlay').forEach(f => f.classList.remove('lit'));
          document.querySelectorAll('.shop-card-image-wrap').forEach(w => w.classList.remove('card-lit'));
          document.querySelectorAll('.shop-card-light-btn').forEach(b => {
            b.classList.remove('active');
            b.innerHTML = '<span>🔥</span> <span>Light</span>';
          });
        }
      });
    }

    // ── Floating Zen Sanctuary Trigger ──
    const floatingZenBtn = document.getElementById('floating-zen-trigger-btn');
    if (floatingZenBtn) {
      floatingZenBtn.addEventListener('click', () => {
        const mainZenBtn = document.getElementById('enter-zen-space-btn');
        if (mainZenBtn) {
          mainZenBtn.click();
        } else {
          const overlay = document.getElementById('zen-space-overlay');
          if (overlay) overlay.classList.remove('hidden');
        }
      });
    }

    // ── 3D Card Hover Perspective ──
    const cards = document.querySelectorAll('.shop-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ── Inject Card Flames to all Shop Cards ─────────────────────────────────
  function injectCardFlames() {
    const cardWraps = document.querySelectorAll('.shop-card-image-wrap');
    cardWraps.forEach(wrap => {
      if (!wrap.querySelector('.card-flame-overlay')) {
        const flame = document.createElement('div');
        flame.className = 'card-flame-overlay';
        flame.innerHTML = `
          <div class="card-flame-outer"></div>
          <div class="card-flame-inner"></div>
        `;
        wrap.appendChild(flame);

        const lightBtn = document.createElement('button');
        lightBtn.type = 'button';
        lightBtn.className = 'shop-card-light-btn';
        lightBtn.setAttribute('aria-label', 'Light candle preview');
        lightBtn.innerHTML = '<span>🔥</span> <span>Light</span>';
        lightBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          window.toggleCardFlame(lightBtn);
        });
        wrap.appendChild(lightBtn);
      }
    });
  }

  // ── Auto-init when DOM ready ─────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectCardFlames();
      setupAtmosphereControls();
      initEmbersCanvas();
    });
  } else {
    injectCardFlames();
    setupAtmosphereControls();
    initEmbersCanvas();
  }
})();
