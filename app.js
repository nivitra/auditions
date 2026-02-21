/* ── App Logic (uses CANDIDATES from data.js) ── */
(function () {
  'use strict';

  const allCandidates = CANDIDATES;
  let activeCandidateId = null;

  /* ── DOM refs ──────────────────────────────── */
  const $list = document.getElementById('candidateList');
  const $search = document.getElementById('searchInput');
  const $badge = document.getElementById('countBadge');
  const $profile = document.getElementById('profile');
  const $empty = document.getElementById('emptyState');
  const $closeBtn = document.getElementById('closeBtn');
  const $filterNiche = document.getElementById('filterNiche');
  const $filterYear = document.getElementById('filterYear');
  const $filterDept = document.getElementById('filterDept');
  const $filterHours = document.getElementById('filterHours');

  /* ── Helpers ───────────────────────────────── */
  function initials(name) {
    return name.split(/\s+/).filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2);
  }
  function esc(s) {
    if (!s) return '';
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── Populate filter dropdowns ─────────────── */
  function populateFilters() {
    const niches = new Set(), years = new Set(), depts = new Set(), hours = new Set();
    allCandidates.forEach(c => {
      (c.niches || '').split(',').forEach(n => { n = n.trim(); if (n) niches.add(n); });
      if (c.year) years.add(c.year);
      if (c.dept) depts.add(c.dept);
      if (c.hours) hours.add(c.hours);
    });
    const fill = (el, items) => {
      const first = el.options[0].outerHTML;
      el.innerHTML = first;
      [...items].sort().forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = v; el.appendChild(o); });
    };
    fill($filterNiche, niches);
    fill($filterYear, years);
    fill($filterDept, depts);
    fill($filterHours, hours);
  }

  /* ── Filter logic ──────────────────────────── */
  function filtered() {
    const q = $search.value.toLowerCase().trim();
    const niche = $filterNiche.value, year = $filterYear.value, dept = $filterDept.value, hrs = $filterHours.value;
    return allCandidates.filter(c => {
      if (q) {
        const h = [c.name, c.dept, c.skills, c.niches, c.email, c.roll, c.oneLiner].join(' ').toLowerCase();
        if (!h.includes(q)) return false;
      }
      if (niche && !(c.niches || '').includes(niche)) return false;
      if (year && c.year !== year) return false;
      if (dept && c.dept !== dept) return false;
      if (hrs && c.hours !== hrs) return false;
      return true;
    });
  }

  /* ── Render list ───────────────────────────── */
  function renderList() {
    const items = filtered();
    $badge.textContent = items.length;
    if (!items.length) { $list.innerHTML = '<li class="no-results">No candidates match</li>'; return; }
    $list.innerHTML = items.map(c => `
      <li data-id="${c.id}" class="${c.id === activeCandidateId ? 'active' : ''}">
        <div class="li-avatar">${initials(c.name)}</div>
        <div class="li-info">
          <div class="li-name">${esc(c.name)}</div>
          <div class="li-dept">${esc(c.dept || 'N/A')} · ${esc(c.year || '—')}</div>
        </div>
      </li>`).join('');
  }

  /* ── SVG Icons ─────────────────────────────── */
  const icons = {
    contact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.11 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><path d="M7 7h.01"/></svg>',
    skill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/></svg>',
    problem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>',
    solution: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>',
    startup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09Z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2Z"/></svg>',
    why: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    hack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21Z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3Z"/></svg>',
  };

  /* ── Render profile ────────────────────────── */
  function showProfile(c) {
    activeCandidateId = c.id;
    renderList();
    $empty.style.display = 'none';
    $profile.style.display = 'block';
    $profile.style.animation = 'none'; $profile.offsetHeight; $profile.style.animation = '';

    document.getElementById('avatar').textContent = initials(c.name);
    document.getElementById('profileName').textContent = c.name;
    document.getElementById('profileSub').textContent = [c.dept, c.year, c.roll].filter(Boolean).join(' · ');

    document.getElementById('statRow').innerHTML = [
      { label: 'Hours / Week', value: c.hours || '—' },
      { label: 'Hackathons', value: c.hackathons ? 'Yes' : 'No' },
      { label: 'Startup Idea', value: c.startup ? 'Yes' : 'No' },
      { label: 'DOB', value: c.dob || '—' },
    ].map(s => `<div class="stat-card"><div class="stat-value">${esc(s.value)}</div><div class="stat-label">${s.label}</div></div>`).join('');

    const sec = [];
    sec.push({ icon: icons.contact, title: 'Contact', html: `<div class="contact-row">${c.phone ? `<span class="contact-item">${icons.contact} ${esc(c.phone)}</span>` : ''}${c.email ? `<span class="contact-item">${icons.email} ${esc(c.email)}</span>` : ''}</div>` });
    if (c.niches) sec.push({ icon: icons.tag, title: 'Interested Niches', html: `<div class="tags">${c.niches.split(',').map(n => `<span class="tag">${esc(n.trim())}</span>`).join('')}</div>` });
    if (c.skills) sec.push({ icon: icons.skill, title: 'Skills', html: `<div class="section-body">${esc(c.skills)}</div>` });
    if (c.motivates) sec.push({ icon: icons.bolt, title: 'What Motivates', html: `<div class="tags">${c.motivates.split(',').map(n => `<span class="tag">${esc(n.trim())}</span>`).join('')}</div>` });
    if (c.problem) sec.push({ icon: icons.problem, title: 'Real-World Problem', html: `<div class="section-body">${esc(c.problem)}</div>` });
    if (c.solution) sec.push({ icon: icons.solution, title: 'Proposed Solution', html: `<div class="section-body">${esc(c.solution)}</div>` });
    if (c.startup) sec.push({ icon: icons.startup, title: 'Startup Idea', html: `<div class="section-body">${esc(c.startup)}</div>` });
    if (c.whySelect) sec.push({ icon: icons.why, title: 'Why Should We Select You?', html: `<div class="section-body">${esc(c.whySelect)}</div>` });
    if (c.hackathons) sec.push({ icon: icons.hack, title: 'Hackathons & Leadership', html: `<div class="section-body">${esc(c.hackathons)}</div>` });
    if (c.oneLiner) sec.push({ icon: icons.quote, title: 'One-Liner', html: `<div class="section-body" style="font-style:italic;font-size:.95rem">"${esc(c.oneLiner)}"</div>` });

    document.getElementById('sections').innerHTML = sec.map(s => `<div class="section"><div class="section-title">${s.icon} ${s.title}</div>${s.html}</div>`).join('');
  }

  function closeProfile() {
    activeCandidateId = null;
    $profile.style.display = 'none';
    $empty.style.display = '';
    renderList();
  }

  /* ── Events ────────────────────────────────── */
  $search.addEventListener('input', renderList);
  $filterNiche.addEventListener('change', renderList);
  $filterYear.addEventListener('change', renderList);
  $filterDept.addEventListener('change', renderList);
  $filterHours.addEventListener('change', renderList);
  $closeBtn.addEventListener('click', closeProfile);

  $list.addEventListener('click', e => {
    const li = e.target.closest('li[data-id]');
    if (!li) return;
    const c = allCandidates.find(x => x.id === parseInt(li.dataset.id, 10));
    if (c) showProfile(c);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && activeCandidateId) closeProfile();
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) { e.preventDefault(); $search.focus(); }
  });

  /* ── Init ──────────────────────────────────── */
  populateFilters();
  renderList();
})();
