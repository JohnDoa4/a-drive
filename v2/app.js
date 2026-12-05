document.addEventListener('DOMContentLoaded', () => {
  // Discipline pills toggle
  const pills = document.querySelectorAll('.discipline-pill');
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('is-active'));
      pill.classList.add('is-active');
    });
  });

  // Battle filter toggle (Авто / Пілоти)
  const battleToggleBtns = document.querySelectorAll('.battle-toggle__btn');
  battleToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      battleToggleBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
    });
  });

  // Battle card vote selection
  const battleCards = document.querySelectorAll('.battle-card');
  battleCards.forEach((card) => {
    const likeBtn = card.querySelector('.battle-card__like');
    if (likeBtn) {
      likeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        battleCards.forEach((c) => c.classList.remove('is-selected'));
        card.classList.add('is-selected');
      });
    }
  });

  // Like buttons in feed/news cards
  const likeButtons = document.querySelectorAll('[data-like-btn]');
  likeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const countEl = btn.querySelector('[data-like-count]');
      const isLiked = btn.classList.toggle('is-liked');
      if (countEl) {
        const current = parseInt(countEl.textContent, 10) || 0;
        countEl.textContent = isLiked ? current + 1 : Math.max(0, current - 1);
      }
    });
  });

  // Bottom navigation active state
  const navItems = document.querySelectorAll('.bottom-nav__item');
  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      navItems.forEach((n) => n.classList.remove('is-active'));
      item.classList.add('is-active');
    });
  });

  // Dismissible cards (smooth collapse so content below shifts up)
  document.querySelectorAll('[data-dismiss-target]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const target = document.querySelector(btn.getAttribute('data-dismiss-target'));
      if (target) {
        target.style.height = `${target.offsetHeight}px`;
        requestAnimationFrame(() => {
          target.classList.add('is-dismissed');
        });
      }
    });
  });

  // Live search filter on Messages page
  const dialogSearch = document.querySelector('[data-dialog-search]');
  if (dialogSearch) {
    const items = document.querySelectorAll('[data-dialogs-list] .dialog-item');
    dialogSearch.addEventListener('input', () => {
      const query = dialogSearch.value.trim().toLowerCase();
      items.forEach((item) => {
        const text = item.textContent.toLowerCase();
        item.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  // Scale 375x812 phone frame proportionally to fit laptop/desktop viewport height
  let phoneScale = 1;
  function updatePhoneScale() {
    if (window.innerWidth >= 440) {
      const scaleY = (window.innerHeight - 24) / 812;
      const scaleX = (window.innerWidth - 24) / 375;
      phoneScale = Math.max(0.45, Math.min(scaleY, scaleX));
      document.documentElement.style.setProperty('--phone-scale', phoneScale.toFixed(4));
    } else {
      phoneScale = 1;
      document.documentElement.style.removeProperty('--phone-scale');
    }
  }
  updatePhoneScale();
  window.addEventListener('resize', updatePhoneScale);

  // Mouse drag-to-swipe for desktop preview (horizontal carousels & vertical phone frame)
  function enableDragScroll(el, axis) {
    let isDown = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let startScrollTop = 0;

    el.addEventListener('dragstart', (e) => e.preventDefault());

    el.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      if (e.target.closest('input, textarea, select')) return;
      if (axis === 'y' && e.target.closest('.carousel-track, .disciplines-wrap, [data-banner-carousel]')) return;
      isDown = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      startScrollLeft = el.scrollLeft;
      startScrollTop = el.scrollTop;
      el.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      const dx = (e.clientX - startX) / phoneScale;
      const dy = (e.clientY - startY) / phoneScale;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        moved = true;
      }
      if (axis === 'x') {
        el.scrollLeft = startScrollLeft - dx;
      } else {
        el.scrollTop = startScrollTop - dy;
      }
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      el.classList.remove('is-dragging');
      if (moved) {
        const preventClick = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        el.addEventListener('click', preventClick, { capture: true, once: true });
        setTimeout(() => el.removeEventListener('click', preventClick, { capture: true }), 0);
      }
    });
  }

  document.querySelectorAll('.carousel-track, .disciplines-wrap').forEach((el) => {
    enableDragScroll(el, 'x');
  });

  // Edge fade ("fog") for discipline chips when overflowing
  document.querySelectorAll('.disciplines-wrap').forEach((wrap) => {
    function updateChipsFade() {
      const maxScroll = wrap.scrollWidth - wrap.clientWidth;
      if (maxScroll <= 2) {
        wrap.classList.remove('has-fade-both', 'has-fade-left');
        return;
      }
      const atStart = wrap.scrollLeft <= 2;
      const atEnd = wrap.scrollLeft >= maxScroll - 2;
      wrap.classList.toggle('has-fade-both', !atStart && !atEnd);
      wrap.classList.toggle('has-fade-left', !atStart && atEnd);
    }
    wrap.addEventListener('scroll', updateChipsFade, { passive: true });
    window.addEventListener('resize', updateChipsFade);
    updateChipsFade();
  });

  const appShell = document.querySelector('.app-shell');
  if (appShell) {
    enableDragScroll(appShell, 'y');
  }

  // Infinite auto-playing promo banner carousel (2s interval + dots + swipe)
  document.querySelectorAll('[data-banner-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('.banners-track');
    const dots = carousel.parentElement.querySelectorAll('.banners-dot');
    if (!track) return;

    const originalSlides = Array.from(track.children);
    const count = originalSlides.length;
    if (count < 2) return;

    const firstClone = originalSlides[0].cloneNode(true);
    const lastClone = originalSlides[count - 1].cloneNode(true);
    track.appendChild(firstClone);
    track.insertBefore(lastClone, originalSlides[0]);

    let index = 1;
    let isTransitioning = false;
    let timerId = null;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const transitionValue = prefersReduced ? 'none' : 'transform 0.42s cubic-bezier(0.23, 1, 0.32, 1)';

    function updateDots(activeIdx) {
      const realIndex = ((activeIdx - 1) % count + count) % count;
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === realIndex);
      });
    }

    function setTranslate(percent, animate) {
      track.style.transition = animate ? transitionValue : 'none';
      track.style.transform = `translateX(${percent}%)`;
    }

    setTranslate(-index * 100, false);
    updateDots(index);

    function goTo(newIndex) {
      if (isTransitioning) return;
      index = newIndex;
      isTransitioning = !prefersReduced;
      setTranslate(-index * 100, true);
      updateDots(index);
      if (prefersReduced) {
        normalizeLoop();
      }
    }

    function normalizeLoop() {
      isTransitioning = false;
      if (index === 0) {
        index = count;
        setTranslate(-index * 100, false);
      } else if (index === count + 1) {
        index = 1;
        setTranslate(-index * 100, false);
      }
    }

    track.addEventListener('transitionend', normalizeLoop);

    function startAutoplay() {
      stopAutoplay();
      timerId = setInterval(() => {
        goTo(index + 1);
      }, 2000);
    }

    function stopAutoplay() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goTo(i + 1);
        startAutoplay();
      });
    });

    // Swipe / drag support (mouse & touch)
    let startX = 0;
    let deltaX = 0;
    let dragging = false;

    function onDragStart(clientX) {
      if (isTransitioning) normalizeLoop();
      dragging = true;
      startX = clientX;
      deltaX = 0;
      stopAutoplay();
      carousel.classList.add('is-dragging');
      track.style.transition = 'none';
    }

    function onDragMove(clientX) {
      if (!dragging) return;
      deltaX = (clientX - startX) / phoneScale;
      const width = carousel.clientWidth || 351;
      const offsetPercent = -index * 100 + (deltaX / width) * 100;
      track.style.transform = `translateX(${offsetPercent}%)`;
    }

    function onDragEnd() {
      if (!dragging) return;
      dragging = false;
      carousel.classList.remove('is-dragging');
      const threshold = 40;
      if (deltaX < -threshold) {
        goTo(index + 1);
      } else if (deltaX > threshold) {
        goTo(index - 1);
      } else {
        goTo(index);
      }
      startAutoplay();
    }

    carousel.addEventListener('dragstart', (e) => e.preventDefault());
    carousel.addEventListener('mousedown', (e) => {
      if (e.button === 0) onDragStart(e.clientX);
    });
    window.addEventListener('mousemove', (e) => onDragMove(e.clientX));
    window.addEventListener('mouseup', onDragEnd);

    carousel.addEventListener('touchstart', (e) => onDragStart(e.touches[0].clientX), { passive: true });
    carousel.addEventListener('touchmove', (e) => onDragMove(e.touches[0].clientX), { passive: true });
    carousel.addEventListener('touchend', onDragEnd);

    startAutoplay();
  });

  // "Що нового?" new post page (05-new-post.html) & bottom-sheet popups
  const newPostPage = document.querySelector('[data-new-post-page]');
  if (newPostPage) {
    const chipsContainer = newPostPage.querySelector('[data-post-chips]');
    const photosContainer = newPostPage.querySelector('[data-post-photos]');
    const fileInput = newPostPage.querySelector('[data-post-file-input]');
    const selectedChips = [
      { kind: 'car', label: 'Nissan GT-R R35 “Matador”' },
      { kind: 'category', label: 'Тюнінг та доопрацювання' },
      { kind: 'category', label: 'Шини та диски' }
    ];

    function syncSheetSelection() {
      const labels = new Set(selectedChips.map((c) => c.label));
      document.querySelectorAll('[data-select-car]').forEach((btn) => {
        btn.classList.toggle('is-selected', labels.has(btn.getAttribute('data-select-car')));
      });
      document.querySelectorAll('[data-select-category]').forEach((btn) => {
        btn.classList.toggle('is-selected', labels.has(btn.getAttribute('data-select-category')));
      });
    }

    function renderChips() {
      chipsContainer.innerHTML = selectedChips
        .map(
          (c, idx) =>
            `<span class="new-post-chip">${c.label}<button type="button" class="new-post-chip__remove" data-remove-chip="${idx}" aria-label="Видалити"><img src="assets/icon-close-circle.svg" alt="" width="16" height="16"></button></span>`
        )
        .join('');
      syncSheetSelection();
    }

    renderChips();

    chipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-chip]');
      if (!btn) return;
      const idx = parseInt(btn.getAttribute('data-remove-chip'), 10);
      selectedChips.splice(idx, 1);
      renderChips();
    });

    photosContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-photo]');
      if (!btn) return;
      const item = btn.closest('.new-post-photo');
      if (item) item.remove();
    });

    newPostPage.querySelector('[data-trigger-photo]').addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', () => {
      if (!fileInput.files) return;
      Array.from(fileInput.files).forEach((file) => {
        const url = URL.createObjectURL(file);
        const card = document.createElement('div');
        card.className = 'new-post-photo';
        card.innerHTML = `<img class="new-post-photo__img" src="${url}" alt="${file.name}"><button type="button" class="new-post-photo__remove" aria-label="Видалити фото" data-remove-photo><img src="assets/icon-close-circle.svg" alt="" width="16" height="16"></button>`;
        photosContainer.appendChild(card);
      });
      fileInput.value = '';
    });

    function openSheet(id) {
      const sheet = document.getElementById(id);
      if (sheet) sheet.hidden = false;
    }

    function closeAllSheets() {
      document.querySelectorAll('.sheet-backdrop').forEach((s) => {
        s.hidden = true;
      });
    }

    newPostPage.querySelectorAll('[data-open-sheet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openSheet(btn.getAttribute('data-open-sheet'));
      });
    });

    document.querySelectorAll('.sheet-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop || e.target.closest('[data-close-sheet]')) {
          closeAllSheets();
        }
      });
    });

    document.querySelectorAll('[data-select-car]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const label = btn.getAttribute('data-select-car');
        const existingIdx = selectedChips.findIndex((c) => c.label === label);
        if (existingIdx >= 0) {
          selectedChips.splice(existingIdx, 1);
        } else {
          selectedChips.push({ kind: 'car', label });
        }
        renderChips();
        closeAllSheets();
      });
    });

    document.querySelectorAll('[data-select-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const label = btn.getAttribute('data-select-category');
        const existingIdx = selectedChips.findIndex((c) => c.label === label);
        if (existingIdx >= 0) {
          selectedChips.splice(existingIdx, 1);
        } else {
          selectedChips.push({ kind: 'category', label });
        }
        renderChips();
      });
    });
  }

  // Smooth content reveal across all pages (strict top-to-bottom order)
  const revealTargets = document.querySelectorAll(
    '.app-shell > *:not(.status-bar):not(.subpage-header):not(.bottom-nav-wrap):not(.menu-top-spacer):not(.feed-list):not(.dialogs-list):not([hidden]), .feed-list > *, .dialogs-list > *'
  );

  if (revealTargets.length > 0) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => el.classList.add('is-visible'));
    } else {
      let nextRevealAt = 0;

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort(
              (a, b) =>
                a.boundingClientRect.top - b.boundingClientRect.top ||
                a.boundingClientRect.left - b.boundingClientRect.left
            );

          const now = performance.now();
          visible.forEach((entry) => {
            const el = entry.target;
            const startAt = Math.max(now, nextRevealAt);
            const delay = Math.min(startAt - now, 360);
            nextRevealAt = now + delay + 45;

            setTimeout(() => {
              el.classList.add('is-visible');
            }, delay);
            observer.unobserve(el);
          });
        },
        {
          root: window.innerWidth >= 440 && appShell ? appShell : null,
          threshold: 0.01,
        }
      );

      revealTargets.forEach((el) => observer.observe(el));
    }
  }

  // Feed sticky header, category tabs, and animated "What's new" icon reveal
  const feedHeader = document.querySelector('[data-feed-header]');
  if (feedHeader) {
    const whatsNewCard = document.querySelector('.post-composer-wrap .whats-new-card');
    const feedTabs = document.querySelector('.feed-tabs--sticky');
    const headerNewPostBtn = feedHeader.querySelector('.feed-header__new-post-btn');

    const updateFeedHeaderState = () => {
      const scrolled = (appShell ? appShell.scrollTop : 0) > 2 || window.scrollY > 2;
      feedHeader.classList.toggle('is-scrolled', scrolled);

      const headerBottom = feedHeader.getBoundingClientRect().bottom;

      if (whatsNewCard && headerNewPostBtn) {
        const showHeaderNewPost = whatsNewCard.getBoundingClientRect().bottom <= headerBottom - 2;
        feedHeader.classList.toggle('has-new-post', showHeaderNewPost);
        headerNewPostBtn.setAttribute('aria-hidden', showHeaderNewPost ? 'false' : 'true');
        headerNewPostBtn.setAttribute('tabindex', showHeaderNewPost ? '0' : '-1');
      }

      if (feedTabs) {
        const tabsStuck = scrolled && feedTabs.getBoundingClientRect().top <= headerBottom + 1;
        feedTabs.classList.toggle('is-stuck', tabsStuck);
      }
    };

    updateFeedHeaderState();
    if (appShell) appShell.addEventListener('scroll', updateFeedHeaderState, { passive: true });
    window.addEventListener('scroll', updateFeedHeaderState, { passive: true });

    if (feedTabs) {
      feedTabs.addEventListener('click', (e) => {
        const pill = e.target.closest('.feed-tabs__pill');
        if (!pill) return;
        feedTabs.querySelectorAll('.feed-tabs__pill').forEach((btn) => {
          const active = btn === pill;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      });
    }
  }
});
