(() => {
  'use strict';

  const header = document.querySelector('.masthead');
  const links = [...document.querySelectorAll('.nav-links a')];
  const sections = links.map(link => document.querySelector(link.hash));
  let currentSection = 0;

  function updateNavigation() {
    const threshold = header.offsetHeight + 32;
    let selected = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) selected = index;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      selected = links.length - 1;
    }
    if (selected === currentSection) return;
    links[currentSection].removeAttribute('aria-current');
    links[selected].setAttribute('aria-current', 'location');
    currentSection = selected;
  }

  window.addEventListener('scroll', updateNavigation, { passive: true });
  window.addEventListener('resize', updateNavigation);

  const playback = document.querySelector('.playback');
  const play = playback.querySelector('.play');
  const buttons = [...playback.querySelectorAll('.round-picker button')];
  const rounds = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  let currentRound = 0;
  let player = null;

  function showRound(selected) {
    currentRound = selected;
    rounds.forEach((round, index) => {
      const active = selected === index;
      buttons[index].setAttribute('aria-pressed', String(active));
      round.hidden = !active;
      round.classList.toggle('active', active);
    });
  }

  function setPlayback(playing) {
    clearInterval(player);
    player = null;
    if (playing) {
      showRound(0);
      player = setInterval(() => {
        showRound(currentRound + 1);
        if (currentRound === rounds.length - 1) setPlayback(false);
      }, 4800);
    }
    play.title = playing ? 'Stop playback' : 'Play all three rounds';
    play.setAttribute('aria-label', play.title);
    play.querySelector('use').setAttribute('href', playing ? '#stop' : '#play');
  }

  play.addEventListener('click', () => setPlayback(!player));
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      setPlayback(false);
      showRound(index);
    });
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) setPlayback(false);
  });
  showRound(buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true'));
  playback.hidden = false;

  const scores = document.getElementById('scores');
  const chart = document.querySelector('.chart');
  const modelPicker = document.querySelector('.model-picker');
  const models = new Map();
  for (const row of scores.tBodies[0].rows) {
    const [model, method, , ...values] = Array.from(row.cells, cell => cell.textContent);
    if (method !== 'ReAct' && method !== 'ACTS') continue;
    if (!models.has(model)) models.set(model, {});
    models.get(model)[method] = values;
  }

  const ticks = document.createElement('div');
  ticks.className = 'ticks';
  ticks.setAttribute('aria-hidden', 'true');
  for (const value of [100, 75, 50, 25, 0]) {
    const tick = document.createElement('span');
    tick.textContent = value;
    tick.style.top = `${100 - value}%`;
    ticks.append(tick);
  }
  chart.append(ticks);

  const benchmarks = Array.from(scores.tHead.rows[0].cells).slice(3);
  const charts = benchmarks.map(heading => {
    const group = document.createElement('div');
    group.className = 'benchmark';
    group.innerHTML = `<h3></h3><div class="bar-group">
      <div class="bar"><span class="sr-only">ReAct: </span><span class="value"></span></div>
      <div class="bar"><span class="sr-only">ACTS: </span><span class="value"></span></div>
      </div><div class="gain"><strong></strong> pp</div>`;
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
    const panel = target?.closest('details');
    if (panel) panel.open = true;
    if (target?.matches('.round')) {
      setPlayback(false);
      showRound(rounds.indexOf(target));
      document.getElementById('trace').scrollIntoView();
    }
    updateNavigation();
  }
  openLinkedSection();
  window.addEventListener('hashchange', openLinkedSection);
  document.querySelector('a[href="#selection"]').addEventListener('click', () => {
    document.getElementById('selection').open = true;
  });

  const dialog = document.querySelector('dialog');
  const stage = dialog.querySelector('.figure-stage');
  const zoom = stage.querySelector('button');
  function setZoom(zoomed) {
    stage.classList.toggle('zoomed', zoomed);
    zoom.setAttribute('aria-pressed', String(zoomed));
    zoom.setAttribute('aria-label', zoomed ? 'Zoom out' : 'Zoom in');
  }
  if (typeof dialog.showModal === 'function') {
    document.querySelectorAll('[data-figure]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const image = stage.querySelector('img');
        image.src = link.href;
        image.alt = link.dataset.figure;
        dialog.querySelector('a').href = link.href;
        dialog.querySelector('h2').textContent = link.dataset.figure;
        setZoom(false);
        dialog.showModal();
      });
    });
    zoom.addEventListener('click', () => setZoom(!stage.classList.contains('zoomed')));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }

  const copy = document.querySelector('.copy');
  const citation = document.getElementById('bibtex');
  const label = copy.querySelector('span');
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
