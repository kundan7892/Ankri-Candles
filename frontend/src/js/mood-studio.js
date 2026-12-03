/**
 * ANKRI CANDLE — Interactive Mood & Scent Pairing Studio
 * Allows visitors to explore moods, preview live room glow & fragrance pyramids,
 * calculate burn duration by daily usage, and add the matched candle directly to cart.
 */

(function initMoodStudio() {
  const MOOD_PRESETS = {
    festive: {
      badge: 'Holiday & Cozy',
      timeLabel: 'Winter Evening • 7:30 PM',
      quote: '"Warm spiced cinnamon and creamy vanilla wrapping the room in holiday cheer."',
      stageBg: 'radial-gradient(circle at 50% 42%, #3a1f16 0%, #170f0c 85%)',
      orbBg: 'radial-gradient(circle, rgba(255, 130, 65, 0.45) 0%, rgba(212, 175, 55, 0.16) 45%, transparent 72%)',
      waxBg: 'linear-gradient(180deg, #fff5e6 0%, #f2d5b8 100%)',
      notes: [
        { label: 'Top', name: 'Spiced Orange & Cinnamon', pct: 85 },
        { label: 'Heart', name: 'Clove Bud & Warm Honey', pct: 92 },
        { label: 'Base', name: 'Creamy Vanilla & Frosted Fir', pct: 78 },
      ],
      product: {
        id: 'christmas-reindeer',
        name: 'Christmas Reindeer Candle',
        price: 449,
        burnHours: 35,
        image: '/images/christmas-reindeer-candle.jpg',
        jar: 'Clear Glass Tumbler',
      },
    },
    focus: {
      badge: 'Deep Study & Calm',
      timeLabel: 'Midnight Study • 11:00 PM',
      quote: '"Quiet cedarwood and warm sandalwood for unhurried late-night focus."',
      stageBg: 'radial-gradient(circle at 50% 42%, #2c2419 0%, #111312 85%)',
      orbBg: 'radial-gradient(circle, rgba(212, 175, 55, 0.42) 0%, rgba(182, 125, 61, 0.15) 45%, transparent 72%)',
      waxBg: 'linear-gradient(180deg, #f9f1e3 0%, #dec49e 100%)',
      notes: [
        { label: 'Top', name: 'Black Pepper & Cardamom', pct: 76 },
        { label: 'Heart', name: 'Sandalwood & Papyrus', pct: 95 },
        { label: 'Base', name: 'Cedarwood, Vanilla & Amber', pct: 88 },
      ],
      product: {
        id: 'santal-noir',
        name: 'Santal Noir',
        price: 1299,
        burnHours: 50,
        image: '/images/luxury_candles_banner.png',
        jar: 'Frosted Amber Glass',
      },
    },
    unwind: {
      badge: 'Evening Unwind',
      timeLabel: 'Twilight Lounge • 8:45 PM',
      quote: '"Ripe midnight fig and velvety dark musk that soften every edge of the day."',
      stageBg: 'radial-gradient(circle at 50% 42%, #2a1929 0%, #110d14 85%)',
      orbBg: 'radial-gradient(circle, rgba(224, 130, 175, 0.36) 0%, rgba(212, 175, 55, 0.14) 45%, transparent 72%)',
      waxBg: 'linear-gradient(180deg, #f8eef4 0%, #d8bfd0 100%)',
      notes: [
        { label: 'Top', name: 'Blackcurrant & Fig Leaf', pct: 80 },
        { label: 'Heart', name: 'Ripe Fig & Plum', pct: 90 },
        { label: 'Base', name: 'Dark Musk & Vetiver', pct: 84 },
      ],
      product: {
        id: 'midnight-fig',
        name: 'Midnight Fig',
        price: 1099,
        burnHours: 45,
        image: '/images/luxury_candles_banner.png',
        jar: 'Dark Violet Glass',
      },
    },
    morning: {
      badge: 'Crisp & Airy',
      timeLabel: 'Sunday Morning • 9:00 AM',
      quote: '"Sun-warmed white linen and coastal breeze for a fresh, unhurried morning."',
      stageBg: 'radial-gradient(circle at 50% 42%, #1d2c2b 0%, #0f1617 85%)',
      orbBg: 'radial-gradient(circle, rgba(162, 210, 200, 0.38) 0%, rgba(255, 235, 190, 0.15) 45%, transparent 72%)',
      waxBg: 'linear-gradient(180deg, #ffffff 0%, #eae6df 100%)',
      notes: [
        { label: 'Top', name: 'Clean Aldehydes & Bergamot', pct: 88 },
        { label: 'Heart', name: 'White Rose & Jasmine', pct: 82 },
        { label: 'Base', name: 'Soft Musks & Cedar', pct: 72 },
      ],
      product: {
        id: 'white-linen',
        name: 'White Linen',
        price: 999,
        burnHours: 40,
        image: '/images/luxury_candles_banner.png',
        jar: 'Matte White Ceramic',
      },
    },
    energize: {
      badge: 'Citrus & Smoky',
      timeLabel: 'Golden Hour • 5:30 PM',
      quote: '"Bright bergamot meeting smoky vetiver—layered, vibrant, and uplifting."',
      stageBg: 'radial-gradient(circle at 50% 42%, #292c1b 0%, #12150e 85%)',
      orbBg: 'radial-gradient(circle, rgba(245, 190, 75, 0.42) 0%, rgba(145, 175, 95, 0.15) 45%, transparent 72%)',
      waxBg: 'linear-gradient(180deg, #fcf6e1 0%, #e4d49c 100%)',
      notes: [
        { label: 'Top', name: 'Bergamot & Pink Pepper', pct: 94 },
        { label: 'Heart', name: 'Earthy Vetiver & Tobacco', pct: 86 },
        { label: 'Base', name: 'Oakmoss & Patchouli', pct: 80 },
      ],
      product: {
        id: 'bergamot-vetiver',
        name: 'Bergamot Vetiver',
        price: 1199,
        burnHours: 48,
        image: '/images/luxury_candles_banner.png',
        jar: 'Smoked Amber Glass',
      },
    },
  };

  let activeMoodKey = 'festive';
  let isStageLit = true;

  function renderMood(key) {
    const preset = MOOD_PRESETS[key];
    if (!preset) return;
    activeMoodKey = key;

    // Update pills
    document.querySelectorAll('.mood-pill-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mood === key);
    });

    // Update room stage visuals
    const stage = document.getElementById('mood-room-stage');
    const orb = document.getElementById('mood-room-orb');
    const wax = document.getElementById('mood-candle-wax');
    const badge = document.getElementById('mood-room-badge');
    const timeEl = document.getElementById('mood-room-time');
    const quoteEl = document.getElementById('mood-room-quote');
    const labelNameEl = document.getElementById('mood-vessel-label-name');

    if (stage) stage.style.background = preset.stageBg;
    if (orb) orb.style.background = preset.orbBg;
    if (wax) wax.style.background = preset.waxBg;
    if (badge) badge.textContent = preset.badge;
    if (timeEl) timeEl.textContent = preset.timeLabel;
    if (quoteEl) quoteEl.textContent = preset.quote;
    if (labelNameEl) labelNameEl.textContent = preset.product.name;

    // Update fragrance pyramid bars
    const pyramidWrap = document.getElementById('mood-pyramid-notes');
    if (pyramidWrap) {
      pyramidWrap.innerHTML = preset.notes
        .map(
          n => `
          <div class="mood-note-row">
            <div class="mood-note-meta">
              <span><strong>${n.label}:</strong> ${n.name}</span>
              <span>${n.pct}%</span>
            </div>
            <div class="mood-note-track">
              <div class="mood-note-fill" style="width: ${n.pct}%"></div>
            </div>
          </div>
        `
        )
        .join('');
    }

    // Update matched product card
    const imgEl = document.getElementById('mood-match-img');
    const nameEl = document.getElementById('mood-match-name');
    const priceEl = document.getElementById('mood-match-price');
    if (imgEl) {
      imgEl.src = preset.product.image;
      imgEl.alt = preset.product.name;
    }
    if (nameEl) nameEl.textContent = preset.product.name;
    if (priceEl) priceEl.textContent = `₹${preset.product.price.toLocaleString('en-IN')}`;

    updateBurnCalculator();
  }

  function updateBurnCalculator() {
    const slider = document.getElementById('mood-burn-slider');
    const hoursLabel = document.getElementById('mood-daily-hours');
    const daysEl = document.getElementById('mood-total-days');
    const totalHoursEl = document.getElementById('mood-total-hours');
    const preset = MOOD_PRESETS[activeMoodKey];
    if (!slider || !preset) return;

    const dailyHrs = parseFloat(slider.value) || 2;
    const totalHrs = preset.product.burnHours;
    const days = Math.max(1, Math.round(totalHrs / dailyHrs));

    if (hoursLabel) hoursLabel.textContent = `${dailyHrs} hr${dailyHrs > 1 ? 's' : ''}/day`;
    if (totalHoursEl) totalHoursEl.textContent = `~${totalHrs} hrs`;
    if (daysEl) daysEl.textContent = `~${days} evenings`;
  }

  function attachListeners() {
    document.querySelectorAll('.mood-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => renderMood(btn.dataset.mood));
    });

    const slider = document.getElementById('mood-burn-slider');
    if (slider) {
      slider.addEventListener('input', updateBurnCalculator);
    }

    const flame = document.getElementById('mood-live-flame');
    if (flame) {
      flame.addEventListener('click', () => {
        isStageLit = !isStageLit;
        flame.classList.toggle('extinguished', !isStageLit);
        const orb = document.getElementById('mood-room-orb');
        if (orb) orb.style.opacity = isStageLit ? '1' : '0.12';
      });
    }

    const viewBtn = document.getElementById('mood-view-btn');
    if (viewBtn) {
      viewBtn.addEventListener('click', () => {
        const preset = MOOD_PRESETS[activeMoodKey];
        if (preset && typeof window.openPDP === 'function') {
          window.openPDP(preset.product.id);
        }
      });
    }

    const addBtn = document.getElementById('mood-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const preset = MOOD_PRESETS[activeMoodKey];
        if (!preset) return;
        if (typeof window.addToCart === 'function') {
          window.addToCart({
            name: preset.product.name,
            price: preset.product.price,
            quantity: 1,
            jar: preset.product.jar,
            image: preset.product.image,
          });
        } else if (typeof window.openPDP === 'function') {
          window.openPDP(preset.product.id);
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      attachListeners();
      renderMood('festive');
    });
  } else {
    attachListeners();
    renderMood('festive');
  }
})();
