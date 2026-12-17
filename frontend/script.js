const CERT_ICON_COLORS = ['#38BDF8', '#FACC15', '#34D399', '#F472B6', '#FB923C'];

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && value !== undefined && value !== null) {
    el.textContent = value;
  }
}

function setHref(id, value) {
  const el = document.getElementById(id);
  if (el && value) {
    el.href = value;
  }
}

function setSrc(id, value) {
  const el = document.getElementById(id);
  if (el && value) {
    el.src = value;
  }
}

function setHtml(id, html) {
  const el = document.getElementById(id);
  if (el) {
    el.innerHTML = html;
  }
}

async function loadPortfolio() {
  try {
    const res = await fetch('/api/portfolio');
    const data = await res.json();
    const cacheBuster = `?v=${Date.now()}`;

    // Header & Hero
    if (data.name && data.role) {
      document.title = `${data.name} — Portfolio`;
    }
    setText('nav-name', data.name);
    setText('hero-availability', data.availability);
    setText('hero-title', data.hero_title);
    setText('hero-summary', data.summary);
    setHref('resume-link', data.resume_file);
    setHref('resume-section-btn', data.resume_file);
    setSrc('profile-img', data.profile_image ? `${data.profile_image}${cacheBuster}` : '');
    setText('card-name', data.name);
    setText('card-role', data.role);
    setText('card-exp', data.experience_years);
    setText('footer-text', `© ${new Date().getFullYear()} ${data.name}. Built with FastAPI, HTML, CSS & JS.`);

    // Projects: Full timetable image on top, content below image
    const projectsHtml = (data.projects || [])
      .map((p) => {
        const projImg = `${p.image || '/assets/timetable-bg.jpg'}${cacheBuster}`;
        return `
          <article class="${p.featured ? 'md:col-span-3' : 'md:col-span-1'} bg-surface-card overflow-hidden border border-outline-variant rounded-2xl flex flex-col justify-between hover:border-primary transition reveal">
            <div class="w-full max-h-[520px] overflow-hidden bg-slate-950 flex items-center justify-center border-b border-outline-variant">
              <img src="${projImg}" alt="${p.title}" class="w-full h-auto max-h-[520px] object-contain" />
            </div>

            <div class="p-7 flex flex-col justify-between gap-6 flex-1">
              <div class="flex flex-col gap-3">
                <span class="inline-flex items-center gap-2 text-xs font-semibold text-sky-300 uppercase tracking-wider">
                  <i class="fa-solid fa-calendar-days icon-rotate-continuous text-amber-300"></i>
                  <span>Featured Project</span>
                </span>
                <h3 class="font-display text-2xl font-bold text-white">${p.title}</h3>
                <p class="text-sm md:text-base text-slate-300 leading-relaxed">${p.description}</p>
              </div>

              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-outline-variant">
                <div class="flex flex-wrap gap-2">
                  ${(p.tags || []).map((t) => `<span class="px-3 py-1 rounded-full bg-surface-high border border-outline-variant text-xs text-sky-200">${t}</span>`).join('')}
                </div>
                <div class="flex items-center gap-6 text-sm">
                  <a href="${p.live_url || '#'}" target="_blank" class="text-sky-300 hover:underline inline-flex items-center gap-1.5 font-medium">
                    <span>Live Demo</span> <i class="fa-solid fa-arrow-up-right-from-square text-xs icon-hover-rotate"></i>
                  </a>
                  <a href="${p.source_url || '#'}" target="_blank" class="text-slate-200 hover:text-primary inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-code text-emerald-400 icon-hover-rotate"></i> <span>Source</span>
                  </a>
                </div>
              </div>
            </div>
          </article>`;
      })
      .join('');
    setHtml('projects-grid', projectsHtml);

    // Skills with colorful & rotating icons
    const skillsHtml = (data.skills || [])
      .map(
        (s) => `
        <div class="skill-card bg-surface-card border border-outline-variant rounded-xl p-5 flex flex-col items-center gap-3 hover:border-primary transition reveal">
          <i class="${s.icon} skill-icon" style="color: ${s.color || '#38BDF8'};"></i>
          <span class="font-medium text-sm text-center">${s.name}</span>
        </div>`
      )
      .join('');
    setHtml('skills-grid', skillsHtml);

    // Experience & Achievements
    const expHtml = (data.experience || [])
      .map(
        (e) => `
        <div class="bg-surface-card border border-outline-variant rounded-xl p-6 reveal">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 class="font-display text-xl font-semibold">${e.role}</h3>
              <p class="text-primary text-sm">${e.company}</p>
            </div>
            <span class="text-xs text-text-muted bg-surface-high px-3 py-1 rounded-full border border-outline-variant w-fit">${e.period}</span>
          </div>
          <ul class="list-disc list-inside text-sm text-text-muted mt-4 space-y-1.5">
            ${(e.details || []).map((d) => `<li>${d}</li>`).join('')}
          </ul>
        </div>`
      )
      .join('');
    setHtml('experience-list', expHtml);

    // Education
    const eduHtml = (data.education || [])
      .map(
        (ed) => `
        <div class="bg-surface-card border border-outline-variant rounded-xl p-5">
          <h3 class="font-display text-lg font-semibold">${ed.degree}</h3>
          <p class="text-sm text-primary">${ed.institution}</p>
          <div class="flex items-center justify-between text-xs text-text-muted mt-2">
            <span>${ed.period}</span>
            <span>${ed.score}</span>
          </div>
        </div>`
      )
      .join('');
    setHtml('education-list', eduHtml);

    // Certifications with colorful rotating badge icons (no background image)
    const certHtml = (data.certifications || [])
      .map((c, idx) => {
        const iconColor = CERT_ICON_COLORS[idx % CERT_ICON_COLORS.length];
        return `
          <li class="bg-surface-card border border-outline-variant rounded-xl p-4 flex items-center gap-3 text-sm">
            <i class="fa-solid fa-certificate icon-spin-slow text-lg shrink-0" style="color: ${iconColor};"></i>
            <span class="text-slate-100">${c}</span>
          </li>`;
      })
      .join('');
    setHtml('certifications-list', certHtml);

    // Email, Location, Address, Phone with colorful rotating icons
    const contactHtml = `
      <p class="inline-flex items-center gap-3 text-slate-200">
        <span class="w-9 h-9 rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-envelope text-rose-400 icon-rotate-continuous"></i>
        </span>
        <span><strong>Email:</strong> ${data.email || ''}</span>
      </p>
      <p class="inline-flex items-center gap-3 text-slate-200">
        <span class="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-phone text-emerald-400 icon-rotate-continuous"></i>
        </span>
        <span><strong>Phone:</strong> ${data.phone || ''}</span>
      </p>
      <p class="inline-flex items-center gap-3 text-slate-200">
        <span class="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-location-dot text-amber-400 icon-rotate-continuous"></i>
        </span>
        <span><strong>Location:</strong> ${data.location || ''}</span>
      </p>
      <p class="inline-flex items-center gap-3 text-slate-200">
        <span class="w-9 h-9 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-map-location-dot text-sky-400 icon-rotate-continuous"></i>
        </span>
        <span><strong>Address:</strong> ${data.address || data.location || ''}</span>
      </p>
    `;
    setHtml('contact-info', contactHtml);
    setHref('github-link', data.github);
    setHref('linkedin-link', data.linkedin);

    initScrollReveal();
  } catch (err) {
    console.error('Error loading portfolio data:', err);
  }
}

// Scroll Reveal Observer (includes jump trigger on Resume section)
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          if (entry.target.id === 'resume-section') {
            const box = entry.target.querySelector('.resume-jump-box');
            if (box) {
              box.classList.remove('jump-active');
              void box.offsetWidth;
              box.classList.add('jump-active');
            }
          }
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal, #resume-section').forEach((el) => observer.observe(el));
}

// Mobile Navigation Toggle
const menuToggle = document.getElementById('mobile-menu-toggle');
if (menuToggle) {
  menuToggle.addEventListener('click', () => {
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav) mobileNav.classList.toggle('hidden');
  });
}

// Contact Form Submission to FastAPI
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusEl = document.getElementById('form-status');
    const payload = {
      name: (document.getElementById('contact-name')?.value || '').trim(),
      email: (document.getElementById('contact-email')?.value || '').trim(),
      message: (document.getElementById('contact-message')?.value || '').trim(),
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (statusEl) {
        statusEl.textContent = result.message;
        statusEl.classList.remove('hidden');
      }
      e.target.reset();
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = 'Failed to send message. Please try again.';
        statusEl.classList.remove('hidden');
      }
    }
  });
}

loadPortfolio();
