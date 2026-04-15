/* ==========================================
   GLAM LASHES STUDIO — JavaScript
   ========================================== */

// ---- Navbar scroll effect ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ---- Hamburger menu ----
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// ---- Floating particles ----
const particlesContainer = document.getElementById('particles');
const particleCount = 30;
const colors = ['#e8638c', '#f4a1bc', '#9b5de5', '#f9c74f', '#c77dff'];

for (let i = 0; i < particleCount; i++) {
  const p = document.createElement('div');
  p.className = 'particle';
  const size = Math.random() * 6 + 2;
  p.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    left: ${Math.random() * 100}%;
    background: ${colors[Math.floor(Math.random() * colors.length)]};
    animation-duration: ${Math.random() * 20 + 15}s;
    animation-delay: ${Math.random() * 10}s;
    filter: blur(${Math.random() > .5 ? 1 : 0}px);
  `;
  particlesContainer.appendChild(p);
}

// ---- Reveal on scroll ----
const revealEls = document.querySelectorAll('.reveal-up, .service-card, .testimonial-card, .contact-card, .gallery-item');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // For non-.reveal-up elements
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal-up').forEach(el => observer.observe(el));

// Animate service cards, testimonial cards, contact cards on scroll
const fadeCards = document.querySelectorAll('.service-card, .testimonial-card, .contact-card');
fadeCards.forEach((card, i) => {
  card.style.opacity = '0';
  card.style.transform = 'translateY(40px)';
  card.style.transition = `opacity .7s ease ${i * 0.12}s, transform .7s ease ${i * 0.12}s`;
  observer.observe(card);
});

// ---- Stats counter animation ----
const statNums = document.querySelectorAll('.stat-num');
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      let current = 0;
      const increment = target / 60;
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          el.textContent = target;
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current);
        }
      }, 25);
      statsObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });
statNums.forEach(el => statsObserver.observe(el));

// ---- Gallery carousel ----
const track = document.getElementById('galleryTrack');
const items = track.querySelectorAll('.gallery-item');
const dotsContainer = document.getElementById('galleryDots');
let currentIndex = 0;
let itemsPerView = getItemsPerView();
let totalSlides = Math.ceil(items.length / itemsPerView);
let autoSlideTimer;

function getItemsPerView() {
  if (window.innerWidth <= 680) return 1;
  if (window.innerWidth <= 900) return 2;
  return 3;
}

function buildDots() {
  dotsContainer.innerHTML = '';
  totalSlides = Math.max(1, items.length - itemsPerView + 1);
  for (let i = 0; i < Math.min(totalSlides, items.length); i++) {
    const dot = document.createElement('div');
    dot.className = 'gallery-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  }
}

function goTo(index) {
  itemsPerView = getItemsPerView();
  const maxIndex = items.length - itemsPerView;
  currentIndex = Math.max(0, Math.min(index, maxIndex));
  const itemWidth = items[0].offsetWidth + 24; // gap 1.5rem ≈ 24px
  track.style.transform = `translateX(-${currentIndex * itemWidth}px)`;
  document.querySelectorAll('.gallery-dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentIndex);
  });
}

document.getElementById('galleryPrev').addEventListener('click', () => {
  goTo(currentIndex - 1);
  resetAutoSlide();
});
document.getElementById('galleryNext').addEventListener('click', () => {
  goTo(currentIndex + 1);
  resetAutoSlide();
});

function startAutoSlide() {
  autoSlideTimer = setInterval(() => {
    const maxIndex = items.length - itemsPerView;
    if (currentIndex >= maxIndex) {
      goTo(0);
    } else {
      goTo(currentIndex + 1);
    }
  }, 3500);
}

function resetAutoSlide() {
  clearInterval(autoSlideTimer);
  startAutoSlide();
}

window.addEventListener('resize', () => {
  itemsPerView = getItemsPerView();
  buildDots();
  goTo(0);
});

buildDots();
startAutoSlide();

// ---- Touch support for gallery ----
let touchStartX = 0;
track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; });
track.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 40) {
    if (diff > 0) goTo(currentIndex + 1);
    else goTo(currentIndex - 1);
    resetAutoSlide();
  }
});

// ---- Select service from card ----
function selectService(serviceName) {
  const select = document.getElementById('bookService');
  for (let opt of select.options) {
    if (opt.value === serviceName) {
      select.value = serviceName;
      break;
    }
  }
  document.getElementById('reservas').scrollIntoView({ behavior: 'smooth' });
  // Highlight form
  setTimeout(() => {
    select.focus();
    select.style.borderColor = 'var(--c-rose)';
    select.style.boxShadow = '0 0 0 3px rgba(232,99,140,.2)';
    setTimeout(() => {
      select.style.borderColor = '';
      select.style.boxShadow = '';
    }, 2000);
  }, 600);
}

// ---- Booking form ----
function handleBooking(e) {
  e.preventDefault();
  const btn = document.getElementById('bookSubmit');
  btn.innerHTML = '<span>Enviando...</span>';
  btn.disabled = true;

  // Recopilar datos del formulario
  const nombre = document.getElementById('bookName').value.trim();
  const telefono = document.getElementById('bookPhone').value.trim();
  const email = document.getElementById('bookEmail').value.trim();
  const servicio = document.getElementById('bookService').value;
  const notas = document.getElementById('bookNotes').value.trim();

  // Simbolos compatibles con WhatsApp en todas las plataformas
  let mensaje =
    '\u2605\u2605\u2605 *NUEVA CITA - Anithaa Lashes* \u2605\u2605\u2605\n\n' +
    '\u2022 *Nombre:* '   + nombre   + '\n' +
    '\u2022 *Tel\u00e9fono:* ' + telefono + '\n' +
    (email ? '\u2022 *Email:* ' + email + '\n' : '') +
    '\u2022 *Servicio:* ' + servicio + '\n' +
    (notas ? '\u2022 *Notas:* ' + notas + '\n' : '') +
    '\n\u25B7 _Pendiente acordar fecha y hora_\n' +
    '\n\u2605 *\u00a1Gracias por elegir Anithaa Lashes!* \u2605\n' +
    '\u2737\u2737 _Te contactamos pronto_ \u2737\u2737';

  // Número de WhatsApp del negocio (sin + ni espacios)
  const numeroWA = '5214141045239'; // WhatsApp del negocio

  const url = `https://wa.me/${numeroWA}?text=${encodeURIComponent(mensaje)}`;

  setTimeout(() => {
    // Mostrar mensaje de éxito
    const primerNombre = nombre.split(' ')[0];
    document.getElementById('successName').textContent = primerNombre;
    document.getElementById('bookingForm').style.display = 'none';
    document.getElementById('bookingSuccess').style.display = 'block';
    document.getElementById('bookingSuccess').scrollIntoView({ behavior: 'smooth', block: 'center' });

    // Abrir WhatsApp con los datos
    window.open(url, '_blank');
  }, 1000);
}

function resetBooking() {
  document.getElementById('bookingForm').reset();
  document.getElementById('bookingForm').style.display = 'block';
  document.getElementById('bookingSuccess').style.display = 'none';
  const btn = document.getElementById('bookSubmit');
  btn.innerHTML = '<span>Confirmar Reserva</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
  btn.disabled = false;
}

// ---- Set min date for booking ----
const dateInput = document.getElementById('bookDate');
if (dateInput) {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${year}-${month}-${day}`;
}

// ---- Glitter / shimmer on title ----
const heroTitle = document.querySelector('.hero-title');
if (heroTitle) {
  heroTitle.addEventListener('mousemove', (e) => {
    const rect = heroTitle.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    heroTitle.style.setProperty('--mx', `${x}%`);
    heroTitle.style.setProperty('--my', `${y}%`);
  });
}

// ---- Initial hero reveal ----
window.addEventListener('load', () => {
  document.querySelectorAll('.hero-content .reveal-up').forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 300 + i * 180);
  });
});

// ---- Smooth active nav indicator ----
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navAnchors.forEach(a => {
    a.style.color = '';
    if (a.getAttribute('href') === '#' + current) {
      a.style.color = 'var(--c-rose)';
    }
  });
}, { passive: true });
