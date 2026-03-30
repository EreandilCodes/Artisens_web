/* ===== NAVBAR SCROLL ===== */
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

/* ===== MOBILE MENU ===== */
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navMenu.classList.toggle('open');
  document.body.style.overflow = navMenu.classList.contains('open') ? 'hidden' : '';
});

navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navToggle.classList.remove('active');
    navMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ===== LANGUAGE SWITCH ===== */
const langSwitch = document.getElementById('langSwitch');
let currentLang = localStorage.getItem('artisens-lang') || 'cs';

function setLang(lang) {
  currentLang = lang;
  localStorage.setItem('artisens-lang', lang);
  document.documentElement.setAttribute('data-lang', lang);
  langSwitch.textContent = lang === 'cs' ? 'EN' : 'CZ';

  // Update page title & meta
  document.title = lang === 'cs'
    ? 'Artisens — Webové stránky, které prodávají'
    : 'Artisens — Websites that sell';

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.content = lang === 'cs'
      ? 'Tvoříme moderní weby, e-shopy a digitální řešení na míru. Od návrhu po nasazení.'
      : 'We build modern websites, e-shops and custom digital solutions. From design to deployment.';
  }

  // Translate all elements with data-cs/data-en
  document.querySelectorAll('[data-cs][data-en]').forEach(el => {
    const text = el.getAttribute(`data-${lang}`);
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return;
    el.textContent = text;
  });

  // Translate placeholders
  document.querySelectorAll('[data-cs-placeholder][data-en-placeholder]').forEach(el => {
    el.placeholder = el.getAttribute(`data-${lang}-placeholder`);
  });
}

langSwitch.addEventListener('click', () => {
  setLang(currentLang === 'cs' ? 'en' : 'cs');
});

// Init language
if (currentLang !== 'cs') setLang(currentLang);

/* ===== SCROLL REVEAL ===== */
const revealElements = document.querySelectorAll('[data-reveal]');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('revealed');
      }, i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

revealElements.forEach(el => revealObserver.observe(el));

/* ===== SMOOTH ANCHOR SCROLLING ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/* ===== CONFIGURATOR ===== */
const configApp = document.getElementById('configuratorApp');
const configPriceEl = document.getElementById('configPrice');
const configItemsEl = document.getElementById('configSummaryItems');
const configMonthlyEl = document.getElementById('configMonthly');

const featureLabels = {
  cs: {
    cms: 'Vlastní CMS', blog: 'Blog', gallery: 'Galerie', multilang: 'Vícejazyčnost',
    mailing: 'Mailing', eshop: 'E-shop', gopay: 'GoPay', zasilkovna: 'Zásilkovna',
    admin: 'Admin panel', chatbot: 'AI Chatbot', logo: 'Tvorba loga',
    copy: 'Copywriting', domain: 'Doména', maintenance: 'Údržba',
    responsive: 'Responzivní design', seo: 'SEO optimalizace', contact: 'Kontaktní formulář'
  },
  en: {
    cms: 'Custom CMS', blog: 'Blog', gallery: 'Gallery', multilang: 'Multilingual',
    mailing: 'Mailing', eshop: 'E-shop', gopay: 'GoPay', zasilkovna: 'Zásilkovna',
    admin: 'Admin Panel', chatbot: 'AI Chatbot', logo: 'Logo Design',
    copy: 'Copywriting', domain: 'Domain', maintenance: 'Maintenance',
    responsive: 'Responsive design', seo: 'SEO optimization', contact: 'Contact form'
  }
};

function formatPrice(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' Kč';
}

function updateConfigurator() {
  let total = 0;
  let monthly = 0;
  const items = ['responsive', 'seo', 'contact'];

  // Base price (radio)
  const baseRadio = configApp.querySelector('input[name="base"]:checked');
  if (baseRadio) total += parseInt(baseRadio.dataset.price);

  // Checkboxes
  configApp.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
    const price = parseInt(cb.dataset.price);
    const feature = cb.dataset.feature;
    if (feature === 'maintenance') {
      monthly += price;
    } else {
      total += price;
    }
    items.push(feature);
  });

  // Update price display
  configPriceEl.textContent = formatPrice(total);

  // Monthly
  if (monthly > 0) {
    configMonthlyEl.textContent = (currentLang === 'cs' ? '+ ' : '+ ') + formatPrice(monthly) + (currentLang === 'cs' ? '/měs.' : '/mo.');
  } else {
    configMonthlyEl.textContent = '';
  }

  // Update summary items
  const labels = featureLabels[currentLang] || featureLabels.cs;
  configItemsEl.innerHTML = items
    .map(key => `<span class="config-summary__item">${labels[key] || key}</span>`)
    .join('');
}

configApp.addEventListener('change', updateConfigurator);

// Re-update when language changes to update labels
const origSetLang = setLang;
setLang = function(lang) {
  origSetLang(lang);
  updateConfigurator();
};

/* ===== CONTACT FORM ===== */
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  // Honeypot check
  if (form.querySelector('[name="website"]').value) return;

  const name = form.querySelector('#name').value.trim();
  const email = form.querySelector('#email').value.trim();
  const message = form.querySelector('#message').value.trim();

  // Basic validation
  if (!name || !email || !message) {
    status.textContent = currentLang === 'cs'
      ? 'Prosím vyplňte všechna povinná pole.'
      : 'Please fill in all required fields.';
    status.className = 'contact-form__status error';
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    status.textContent = currentLang === 'cs'
      ? 'Zadejte platný e-mail.'
      : 'Please enter a valid email.';
    status.className = 'contact-form__status error';
    return;
  }

  // Simulate success (replace with actual backend)
  status.textContent = currentLang === 'cs'
    ? 'Děkujeme! Ozveme se vám co nejdříve.'
    : 'Thank you! We\'ll get back to you soon.';
  status.className = 'contact-form__status success';
  form.reset();

  setTimeout(() => {
    status.textContent = '';
    status.className = 'contact-form__status';
  }, 5000);
});
