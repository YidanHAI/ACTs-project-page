(() => {
  'use strict';

  const menu = document.querySelector('.menu');
  const nav = document.querySelector('.nav');
  const links = document.querySelectorAll('.nav-links a');
  menu.hidden = false;
  const menuOpen = () => menu.getAttribute('aria-expanded') === 'true';
  const closeMenu = () => menu.setAttribute('aria-expanded', 'false');
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(!menuOpen())));
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target) || event.target.closest('a')) closeMenu();
  });
  nav.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen()) {
      closeMenu();
      menu.focus();
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (entry.isIntersecting) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }, { rootMargin: '-23% 0px -76% 0px' });
    links.forEach((link) => observer.observe(document.querySelector(link.hash)));
  }

  const roundPicker = document.querySelector('.round-picker');
  function showRound(selected) {
    for (const button of roundPicker.children) {
      const active = button === selected;
      button.setAttribute('aria-pressed', String(active));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    }
  }
  for (const button of roundPicker.children) {
    button.addEventListener('click', () => showRound(button));
  }
  showRound(roundPicker.querySelector('[aria-pressed="true"]'));
  roundPicker.hidden = false;

  const scores = document.getElementById('scores');
  const chart = document.querySelector('.chart');
  const modelPicker = document.querySelector('.model-picker');
  const models = new Map();
  for (const row of scores.tBodies[0].rows) {
    const [model, method, , ...values] = Array.from(row.cells, (cell) => cell.textContent);
    if (method !== 'ReAct' && method !== 'ACTS') continue;
    if (!models.has(model)) models.set(model, {});
    models.get(model)[method] = values;
  }

  const benchmarks = Array.from(scores.tHead.rows[0].cells).slice(3);
  const charts = benchmarks.map((heading) => {
    const group = document.createElement('div');
    group.className = 'benchmark';
    group.innerHTML = `<h3></h3><div class="bar-group">
      <div class="bar"><span class="sr-only">ReAct: </span><span class="value"></span></div>
      <div class="bar"><span class="sr-only">ACTS: </span><span class="value"></span></div>
      </div><div class="gain"><strong></strong> <span>pp</span></div>`;
    group.querySelector('h3').textContent = heading.textContent;
    chart.append(group);
    return group;
  });

  function showModel(selected) {
    const model = models.get(selected.textContent);
    for (const button of modelPicker.children) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    charts.forEach((group, index) => {
      const baseline = model.ReAct[index];
      const trained = model.ACTS[index];
      const delta = Number(trained) - Number(baseline);
      group.querySelectorAll('.bar').forEach((bar, position) => {
        const value = position === 0 ? baseline : trained;
        bar.style.setProperty('--value', `${value}%`);
        bar.querySelector('.value').textContent = value;
      });
      group.querySelector('.gain strong').textContent = `${delta > 0 ? '+' : ''}${delta.toFixed(2)}`;
    });
  }
  for (const name of models.keys()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.addEventListener('click', () => showModel(button));
    modelPicker.append(button);
  }
  showModel(modelPicker.firstElementChild);
  document.querySelector('.explorer').hidden = false;
  document.getElementById('panel-benchmarks').open = false;

  function openLinkedSection() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details')) target.open = true;
    if (target?.matches('.round')) showRound(roundPicker.querySelector(`[aria-controls="${target.id}"]`));
  }
  openLinkedSection();
  window.addEventListener('hashchange', openLinkedSection);

  const dialog = document.querySelector('dialog');
  if (typeof dialog.showModal === 'function') {
    document.querySelectorAll('[data-figure]').forEach((link) => {
      link.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const image = dialog.querySelector('img');
        image.src = link.href;
        image.alt = link.dataset.figure;
        dialog.querySelector('h2').textContent = link.dataset.figure;
        dialog.querySelector('a').href = link.href;
        dialog.showModal();
      });
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  const copy = document.querySelector('.copy');
  const label = copy.querySelector('span');
  const citation = document.getElementById('bibtex');
  let resetLabel;
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    clearTimeout(resetLabel);
    try {
      await navigator.clipboard.writeText(citation.textContent);
      label.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = 'Selected · copy manually';
    }
    resetLabel = setTimeout(() => { label.textContent = 'Copy BibTeX'; }, 3000);
  });
})();
