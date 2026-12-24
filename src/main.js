import './style.css'
import '@iconify/iconify';

const sections = document.querySelectorAll('section, footer');
const navLinks = document.querySelectorAll('#main-nav a');
const navPill = document.getElementById('nav-pill');
const scrollProgress = document.getElementById('scroll-progress');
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

  moveNavPill(activeLink);
}

let isTicking = false;
window.addEventListener('scroll', () => {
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

// --- 4. Effet Spotlight interactif au survol des cartes ---
glassCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });
});

// --- 5. Modale Projets avec transition fluide ---
function openModal(card) {
  const data = card.dataset;
  const githubLabel = translations[currentLang]?.['modal-github'] || 'Voir le dépôt GitHub';

  modalBody.innerHTML = `
    <div class="flex items-center gap-4 mb-6">
      <div class="p-3.5 rounded-2xl bg-white/5 border border-white/10">
        <span class="iconify text-4xl ${data.color}" data-icon="${data.icon}"></span>
      </div>
      <h3 class="text-3xl md:text-4xl font-extrabold tracking-tight text-white">${data.title}</h3>
    </div>
    <div class="flex flex-wrap gap-2 mb-6">
      ${data.tags.split(',').map(tag => `<span class="text-[10px] font-mono font-bold uppercase tracking-widest text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-md">${tag.trim()}</span>`).join('')}
    </div>
    <div class="prose prose-invert">
      <p class="text-slate-300 text-base md:text-lg leading-relaxed mb-8">${data.full}</p>
    </div>
    <div class="pt-6 border-t border-white/10 flex justify-between items-center">
      <a href="${data.github}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-6 py-3 rounded-xl transition-all duration-300 font-semibold shadow-lg shadow-blue-500/25 hover:-translate-y-0.5">
        <span class="iconify text-xl" data-icon="lucide:github"></span>
        <span>${githubLabel}</span>
      </a>
    </div>
  `;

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
  card.addEventListener('click', () => openModal(card));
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
    "hero-location": "📍 Actuellement à Montréal, Canada",
    "hero-subtitle": "Étudiant en 4ème année à ",
    "hero-subtitle2": "Epitech Lyon",
    "hero-subtitle3": ", spécialisation Business Management à",
    "hero-subtitle4": " McGill Montréal",
    "hero-description": "Passionné par le code, l'IA et l'analyse de données.",
    "hero-btn": "Découvrir mon profil",
    "exp-title": "Expériences",
    "exp-date-rt1": "Mars - Juillet 2025",
    "exp-desc-rt1": "Recherche du client unique dans les bases de données, à partir de critères business, et création d'un script pour automatiser le processus.",
    "exp-date-rt2": "Septembre - Décembre 2024",
    "exp-desc-rt2": "Création de pages web optimisées SEO pour les véhicules, et amélioration continue du site.",
    "proj-title": "Projets",
    "edu-title": "Éducation",
    "tech-title": "Stack & Outils",
    "contact-title": "On travaille ensemble ?",
    "internship-title-rt1": "Stage Marketing Digital",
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
    "hero-location": "📍 Currently in Montreal, Canada",
    "hero-subtitle": "4th year student at ",
    "hero-subtitle2": "Epitech Lyon",
    "hero-subtitle3": ", specializing in Business Management at",
    "hero-subtitle4": " McGill Montreal",
    "hero-description": "Passionate about coding, AI, and data analysis.",
    "hero-btn": "View my profile",
    "exp-title": "Experiences",
    "exp-date-rt1": "March - July 2025",
    "exp-desc-rt1": "Customer data matching based on business criteria and script creation for process automation.",
    "exp-date-rt2": "September - December 2024",
    "exp-desc-rt2": "Creation of SEO-optimized web pages for vehicles and continuous website improvement.",
    "proj-title": "Projects",
    "edu-title": "Education",
    "tech-title": "Stack & Tools",
    "contact-title": "Let's work together!",
    "internship-title-rt1": "Digital Marketing Internship",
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
