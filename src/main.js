import './style.css'
import '@iconify/iconify';

const sections = document.querySelectorAll('section, footer');
const navLinks = document.querySelectorAll('#main-nav a');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileNavLinks = document.querySelectorAll('#mobile-menu a');
const sideDots = document.querySelectorAll('#side-dots a');
const navPill = document.getElementById('nav-pill');
const scrollProgress = document.getElementById('scroll-progress');
const cursorGlow = document.getElementById('cursor-glow');
const modal = document.getElementById('project-modal');
const modalContent = document.getElementById('modal-content');
const modalBody = document.getElementById('modal-body');
const backdrop = document.getElementById('modal-backdrop');
const closeBtn = document.getElementById('close-modal');
const projectCards = document.querySelectorAll('.project-card');
const glassCards = document.querySelectorAll('.glass-card');

// --- 1. Révélation fluide au scroll (IntersectionObserver) ---
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12,
  rootMargin: '0px 0px -40px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// --- 2. Pilule de navigation glissante & barre de progression ---
function moveNavPill(activeLink) {
  if (!activeLink || !navPill) return;
  navPill.style.width = `${activeLink.offsetWidth}px`;
  navPill.style.transform = `translateX(${activeLink.offsetLeft}px)`;
  navPill.style.opacity = '1';

  const nav = activeLink.parentElement;
  if (nav && nav.scrollWidth > nav.clientWidth) {
    const targetScroll = activeLink.offsetLeft - (nav.clientWidth - activeLink.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
  }
}

function updateScrollUI() {
  const scrollY = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;

  if (scrollProgress) {
    scrollProgress.style.transform = `scaleX(${progress})`;
  }

  let current = sections[0]?.getAttribute('id') || 'home';
  const viewportMid = scrollY + window.innerHeight * 0.4;

  sections.forEach(section => {
    if (viewportMid >= section.offsetTop) {
      current = section.getAttribute('id');
    }
  });

  // Si tout en bas de la page, activer le dernier lien (contact)
  if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
    current = sections[sections.length - 1]?.getAttribute('id') || current;
  }

  let activeLink = null;
  navLinks.forEach(link => {
    const isActive = link.getAttribute('href') === `#${current}`;
    link.classList.toggle('active-link', isActive);
    if (isActive) activeLink = link;
  });

  mobileNavLinks.forEach(link => {
    const isActive = link.getAttribute('href') === `#${current}`;
    link.classList.toggle('active-link', isActive);
  });

  sideDots.forEach(dotLink => {
    const dot = dotLink.querySelector('.side-dot');
    if (dot) {
      dot.classList.toggle('active', dotLink.getAttribute('href') === `#${current}`);
    }
  });

  moveNavPill(activeLink);
}

let isTicking = false;
let isMobileMenuOpen = false;
let menuOpenScrollY = 0;

function openMobileMenu() {
  if (!mobileMenu || !mobileMenuBtn) return;
  isMobileMenuOpen = true;
  menuOpenScrollY = window.scrollY;
  mobileMenuBtn.setAttribute('aria-expanded', 'true');
  mobileMenu.classList.remove('opacity-0', '-translate-y-3', 'scale-95', 'pointer-events-none');
  mobileMenu.classList.add('opacity-100', 'translate-y-0', 'scale-100', 'pointer-events-auto');
}

function closeMobileMenu() {
  if (!mobileMenu || !mobileMenuBtn || !isMobileMenuOpen) return;
  isMobileMenuOpen = false;
  mobileMenuBtn.setAttribute('aria-expanded', 'false');
  mobileMenu.classList.remove('opacity-100', 'translate-y-0', 'scale-100', 'pointer-events-auto');
  mobileMenu.classList.add('opacity-0', '-translate-y-3', 'scale-95', 'pointer-events-none');
}

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isMobileMenuOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => closeMobileMenu());
  });

  document.addEventListener('click', (e) => {
    if (isMobileMenuOpen && !mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMobileMenuOpen) {
      closeMobileMenu();
    }
  });
}

window.addEventListener('scroll', () => {
  if (isMobileMenuOpen && Math.abs(window.scrollY - menuOpenScrollY) > 12) {
    closeMobileMenu();
  }

  if (!isTicking) {
    window.requestAnimationFrame(() => {
      updateScrollUI();
      isTicking = false;
    });
    isTicking = true;
  }
}, { passive: true });

window.addEventListener('resize', () => {
  const activeLink = document.querySelector('#main-nav a.active-link');
  moveNavPill(activeLink);
});

// Position initiale de la pilule après chargement des polices
window.addEventListener('load', updateScrollUI);
updateScrollUI();

// --- 3. Transition fluide de la couleur de fond par section ---
const colorObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const color = entry.target.getAttribute('data-color');
      if (color) {
        document.body.style.backgroundColor = color;
      }
    }
  });
}, { threshold: 0.25 });

sections.forEach(sec => colorObserver.observe(sec));

// --- 4. Effet Spotlight interactif & Halo global du curseur ---
if (cursorGlow) {
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = `${e.clientX}px`;
    cursorGlow.style.top = `${e.clientY}px`;
    cursorGlow.classList.remove('opacity-0');
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    cursorGlow.classList.add('opacity-0');
  });
}

glassCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});

// --- 4b. Constellation interactive dans le Hero ---
const heroCanvas = document.getElementById('hero-canvas');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (heroCanvas && !prefersReducedMotion) {
  const ctx = heroCanvas.getContext('2d');
  let particles = [];
  let mouse = { x: null, y: null };
  let animFrameId = null;

  function resizeCanvas() {
    heroCanvas.width = heroCanvas.offsetWidth;
    heroCanvas.height = heroCanvas.offsetHeight;
    const count = Math.min(55, Math.floor((heroCanvas.width * heroCanvas.height) / 22000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * heroCanvas.width,
      y: Math.random() * heroCanvas.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: Math.random() * 1.6 + 0.8
    }));
  }

  window.addEventListener('mousemove', (e) => {
    const rect = heroCanvas.getBoundingClientRect();
    if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    } else {
      mouse.x = null;
      mouse.y = null;
    }
  }, { passive: true });

  function drawParticles() {
    ctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > heroCanvas.width) p.vx *= -1;
      if (p.y < 0 || p.y > heroCanvas.height) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(96, 165, 250, 0.55)';
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.hypot(dx, dy);

        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(96, 165, 250, ${(1 - dist / 130) * 0.18})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      if (mouse.x !== null && mouse.y !== null) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 160) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 160) * 0.35})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    animFrameId = requestAnimationFrame(drawParticles);
  }

  resizeCanvas();
  drawParticles();
  window.addEventListener('resize', resizeCanvas);
}

// --- 5. Modale Projets avec transition fluide ---
function sanitizeExternalUrl(rawUrl) {
  if (!rawUrl || rawUrl === '#') return '#';
  try {
    const parsed = new URL(rawUrl, window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch {
    // URL invalide
  }
  return '#';
}

function sanitizeToken(value, pattern, fallback) {
  return typeof value === 'string' && pattern.test(value) ? value : fallback;
}

function openModal(card) {
  const data = card.dataset;
  const githubLabel = data.linkLabel || translations[currentLang]?.['modal-github'] || 'Voir le dépôt GitHub';
  const safeColor = sanitizeToken(data.color, /^text-[a-z]+-\d{2,3}$/, 'text-blue-400');
  const safeIcon = sanitizeToken(data.icon, /^[a-z0-9-]+:[a-z0-9-]+$/i, 'lucide:folder');
  const safeGithubUrl = sanitizeExternalUrl(data.github);

  const header = document.createElement('div');
  header.className = 'flex items-center gap-4 mb-6';

  const iconWrapper = document.createElement('div');
  iconWrapper.className = 'p-3.5 rounded-2xl bg-white/5 border border-white/10';
  const iconSpan = document.createElement('span');
  iconSpan.className = `iconify text-4xl ${safeColor}`;
  iconSpan.setAttribute('data-icon', safeIcon);
  iconWrapper.appendChild(iconSpan);

  const titleEl = document.createElement('h3');
  titleEl.className = 'text-3xl md:text-4xl font-extrabold tracking-tight text-white';
  titleEl.textContent = data.title || '';

  header.append(iconWrapper, titleEl);

  const tagsContainer = document.createElement('div');
  tagsContainer.className = 'flex flex-wrap gap-2 mb-6';
  (data.tags || '').split(',').forEach(rawTag => {
    const trimmed = rawTag.trim();
    if (!trimmed) return;
    const tagEl = document.createElement('span');
    tagEl.className = 'text-[10px] font-mono font-bold uppercase tracking-widest text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-md';
    tagEl.textContent = trimmed;
    tagsContainer.appendChild(tagEl);
  });

  const prose = document.createElement('div');
  prose.className = 'prose prose-invert';
  const descEl = document.createElement('p');
  descEl.className = 'text-slate-300 text-base md:text-lg leading-relaxed mb-8 whitespace-pre-line';
  descEl.textContent = data.full || '';
  prose.appendChild(descEl);

  const footer = document.createElement('div');
  footer.className = 'pt-6 border-t border-white/10 flex justify-between items-center';
  const githubLink = document.createElement('a');
  githubLink.href = safeGithubUrl;
  githubLink.target = '_blank';
  githubLink.rel = 'noopener noreferrer';
  githubLink.className = 'inline-flex items-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-6 py-3 rounded-xl transition-all duration-300 font-semibold shadow-lg shadow-blue-500/25 hover:-translate-y-0.5';

  const linkIcon = document.createElement('span');
  linkIcon.className = 'iconify text-xl';
  linkIcon.setAttribute('data-icon', 'lucide:github');
  const linkText = document.createElement('span');
  linkText.textContent = githubLabel;
  githubLink.append(linkIcon, linkText);
  footer.appendChild(githubLink);

  modalBody.replaceChildren(header, tagsContainer, prose, footer);

  document.body.classList.add('modal-open');
  modal.classList.remove('opacity-0', 'pointer-events-none');
  requestAnimationFrame(() => {
    modalContent.classList.remove('scale-95', 'opacity-0');
    modalContent.classList.add('scale-100', 'opacity-100');
  });
}

function closeModal() {
  modalContent.classList.remove('scale-100', 'opacity-100');
  modalContent.classList.add('scale-95', 'opacity-0');
  modal.classList.add('opacity-0', 'pointer-events-none');

  setTimeout(() => {
    document.body.classList.remove('modal-open');
  }, 350);
}

projectCards.forEach(card => {
  card.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    openModal(card);
  });
});

closeBtn.addEventListener('click', closeModal);
backdrop.addEventListener('click', closeModal);

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.classList.contains('opacity-0')) {
    closeModal();
  }
});

// --- 6. Traductions FR / EN ---
const translations = {
  fr: {
    "nav-home": "Accueil",
    "nav-experience": "Expériences",
    "nav-projects": "Projets",
    "nav-education": "Éducation",
    "nav-tech": "Technos",
    "nav-contact": "Contact",
    "hero-location": "📍 Actuellement à Lyon, France",
    "hero-subtitle": "Élève ingénieur en 5ème année à ",
    "hero-subtitle2": "Epitech Lyon",
    "hero-subtitle3": ", spécialisé en ",
    "hero-subtitle4": "Data & IA",
    "hero-description": "Diplômé du Certificate in Management à McGill (Montréal).\nCo-fondateur de plateformes web & mobile.\nRecherche un stage de fin d'études de 6 mois (Mars - Août 2027).",
    "hero-btn": "Découvrir mon profil",
    "hero-btn-projects": "Voir mes projets",
    "exp-title": "Expériences",
    "internship-title-al": "Stage Data / IA",
    "exp-date-al": "Sept. 2026 - Fév. 2027",
    "exp-desc-al-1": "Déploiement et affinage d'une IA de synthèse d'appels au service client pour automatiser les comptes rendus.",
    "exp-desc-al-2": "Analyse statistique de la performance (activité du service santé, taux de rappel, satisfaction client) via le suivi de KPI.",
    "exp-date-rt1": "Mars - Juillet 2025",
    "exp-desc-rt1-1": "Développement d'un système de sirétisation automatique de leads avec matching progressif (SIRET, SIREN, noms).",
    "exp-desc-rt1-2": "Mise en place de prétraitements avancés et de fuzzy/phonetic matching.",
    "exp-desc-rt1-3": "Rapprochement avec le référentiel client à partir des données INSEE SIRENE.",
    "exp-date-rt2": "Septembre - Décembre 2023",
    "exp-desc-rt2-1": "Pilotage et gestion des pages web pour les 35 sites marchés internationaux (échanges quotidiens en anglais).",
    "exp-desc-rt2-2": "Participation aux évolutions des interfaces et optimisation SEO.",
    "exp-desc-rt2-3": "Amélioration continue de l'expérience utilisateur (UX) sur les sites marchés.",
    "proj-title": "Projets",
    "proj-puply-short": "Co-fondateur et développeur principal : architecture logicielle, application mobile et plateforme web.",
    "proj-car-title": "Prédiction Valeur Auto · 2026",
    "proj-car-short": "IA d'estimation de la perte de valeur d'un véhicule avec 97% de précision (Keras & Pyplot).",
    "proj-inspire-short": "Co-fondateur d'une marketplace mettant en relation des conférenciers avec des entreprises et écoles.",
    "edu-title": "Éducation",
    "edu-epitech-desc": "Programme Grande École (Bac +5) - Spécialisation IA, Data & Cybersécurité",
    "edu-mcgill-desc": "Certificate in Management obtenu - Gestion de projet & management d'équipes (cursus en anglais)",
    "tech-title": "Stack & Outils",
    "contact-title": "On travaille ensemble ?",
    "internship-title-rt1": "Stage Webmaster",
    "internship-title-rt2": "Stage Data / IA",
    "exp-date-epitech": "Depuis Septembre 2022",
    "exp-date-sport": "Depuis Septembre 2022",
    "exp-title-sport": "Bénévole, Association sportive d'Epitech",
    "exp-descr-sport": "Organisation d'évènements divers et d'entrainements de basket.",
    "exp-title-epitech": "Ambassadeur Epitech",
    "exp-desc-epitech": "Promotion de l'école sur des salons et lors de journées portes ouvertes.",
    "modal-github": "Voir le dépôt GitHub",
  },
  en: {
    "nav-home": "Home",
    "nav-experience": "Experiences",
    "nav-projects": "Projects",
    "nav-education": "Education",
    "nav-tech": "Stack",
    "nav-contact": "Contact",
    "hero-location": "📍 Currently in Lyon, France",
    "hero-subtitle": "5th year engineering student at ",
    "hero-subtitle2": "Epitech Lyon",
    "hero-subtitle3": ", specializing in ",
    "hero-subtitle4": "Data & AI",
    "hero-description": "Certificate in Management graduate from McGill (Montreal).\nCo-founder of web & mobile platforms.\nSeeking a 6-month final-year internship (March - August 2027).",
    "hero-btn": "View my profile",
    "hero-btn-projects": "View projects",
    "exp-title": "Experiences",
    "internship-title-al": "Data / AI Internship",
    "exp-date-al": "Sept 2026 - Feb 2027",
    "exp-desc-al-1": "Deployment and fine-tuning of a call summarization AI in customer service to automate call reports.",
    "exp-desc-al-2": "Statistical performance analysis (healthcare service activity, callback rate, customer satisfaction) via KPI tracking.",
    "exp-date-rt1": "March - July 2025",
    "exp-desc-rt1-1": "Development of an automated lead SIRET enrichment system with progressive matching (SIRET, SIREN, company names).",
    "exp-desc-rt1-2": "Implementation of advanced preprocessing and fuzzy/phonetic matching.",
    "exp-desc-rt1-3": "Matching against the customer master database using INSEE SIRENE data.",
    "exp-date-rt2": "September - December 2023",
    "exp-desc-rt2-1": "Management of web pages across 35 international market websites (daily exchanges in English).",
    "exp-desc-rt2-2": "Contribution to UI updates and SEO optimization.",
    "exp-desc-rt2-3": "Continuous UX improvements across market websites.",
    "proj-title": "Projects",
    "proj-puply-short": "Co-founder & lead developer: software architecture, mobile app and web platform.",
    "proj-car-title": "Car Value Prediction AI · 2026",
    "proj-car-short": "AI model estimating vehicle depreciation with 97% accuracy (Keras & Pyplot).",
    "proj-inspire-short": "Co-founder of a marketplace connecting speakers with companies and schools.",
    "edu-title": "Education",
    "edu-epitech-desc": "Master's Degree in Computer Science (Bac +5) - AI, Data & Cybersecurity",
    "edu-mcgill-desc": "Certificate in Management obtained - Project & team management (taught in English)",
    "tech-title": "Stack & Tools",
    "contact-title": "Let's work together!",
    "internship-title-rt1": "Webmaster Internship",
    "internship-title-rt2": "Data / AI Internship",
    "exp-date-epitech": "Since September 2022",
    "exp-date-sport": "Since September 2022",
    "exp-title-sport": "Volunteer, Epitech Sports Association",
    "exp-descr-sport": "Organization of various events and basketball training sessions.",
    "exp-title-epitech": "Epitech Ambassador",
    "exp-desc-epitech": "Promotion of the school at fairs and during open house events.",
    "modal-github": "View GitHub Repository",
  }
};

let currentLang = localStorage.getItem('lang') || 'fr';

function updateText() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (translations[currentLang][key]) {
      el.innerText = translations[currentLang][key];
    }
  });
  const langText = document.getElementById('lang-text');
  if (langText) {
    langText.innerText = currentLang;
  }
  // Recalculer la taille de la pilule car les libellés changent de largeur
  requestAnimationFrame(() => {
    const activeLink = document.querySelector('#main-nav a.active-link');
    moveNavPill(activeLink);
  });
}

document.getElementById('lang-switch').addEventListener('click', () => {
  const langText = document.getElementById('lang-text');
  if (langText) langText.classList.add('opacity-0');
  setTimeout(() => {
    currentLang = currentLang === 'fr' ? 'en' : 'fr';
    localStorage.setItem('lang', currentLang);
    updateText();
    if (langText) langText.classList.remove('opacity-0');
  }, 150);
});

updateText();
