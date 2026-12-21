(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Boot Preloader
  const preloader = document.getElementById('preloader');
  const loaderText = document.getElementById('loaderText');
  const bootSteps = ['LOADING MODULES...', 'CONNECTING PARTICLES...', 'SYSTEM READY.'];
  if (preloader && !reduceMotion) {
    bootSteps.forEach((txt, idx) => {
      setTimeout(() => { if (loaderText) loaderText.textContent = txt; }, idx * 380);
    });
    setTimeout(() => preloader.classList.add('done'), 1350);
  } else {
    preloader?.classList.add('done');
  }

  // 2. Smooth Typing Effect
  const roles = [
    'animated web interfaces',
    'full-stack applications',
    'AI-powered solutions',
    'ESP32 & LoRa IoT systems',
    'digital experiences'
  ];
  const typeTarget = document.getElementById('typeText');
  let roleIndex = 0, charIndex = 0, deleting = false;
  function typeLoop() {
    if (!typeTarget || reduceMotion) return;
    const word = roles[roleIndex];
    typeTarget.textContent = word.slice(0, charIndex);
    let delay = deleting ? 38 : 72;
    if (!deleting && charIndex < word.length) charIndex++;
    else if (!deleting && charIndex === word.length) { deleting = true; delay = 1400; }
    else if (deleting && charIndex > 0) charIndex--;
    else { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 320; }
    setTimeout(typeLoop, delay);
  }
  if (typeTarget && !reduceMotion) { typeTarget.textContent = ''; typeLoop(); }

  // 3. Scroll Progress
  const progress = document.getElementById('scrollProgress');
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // 4. Cursor Glow + Magnetic Ring
  const cursor = document.querySelector('.cursor-glow');
  const ring = document.getElementById('cursorRing');
  const mouse = { x: -999, y: -999 };
  if (matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (cursor) { cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; }
      if (ring) { ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; }
    }, { passive: true });

    document.querySelectorAll('a, button, .project-card, .stack-card').forEach(el => {
      el.addEventListener('pointerenter', () => ring?.classList.add('hovered'));
      el.addEventListener('pointerleave', () => ring?.classList.remove('hovered'));
    });
  }

  // 5. Magnetic Buttons
  if (!reduceMotion && matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.25;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.25;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate(0, 0)';
      });
    });
  }

  // 6. 3D Tilt + Spotlight Tracking on Cards
  if (!reduceMotion && matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach(card => {
      const maxTilt = parseFloat(card.dataset.tiltMax || 8);
      card.addEventListener('pointermove', e => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxTilt;
        const ry = (px - 0.5) * maxTilt;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  // 7. Reveal on Scroll + Animated Counters
  const animateCounter = el => {
    const target = parseInt(el.dataset.target, 10);
    if (!target || el.dataset.done) return;
    el.dataset.done = '1';
    const start = target > 1000 ? target - 28 : 0;
    const duration = 1200;
    const t0 = performance.now();
    const step = now => {
      const p = Math.min((now - t0) / duration, 1);
      const val = Math.floor(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      el.textContent = target < 10 ? `0${val}` : val;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.counter').forEach(animateCounter);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal, .reveal-slide, .hero').forEach(el => observer.observe(el));

  // 8. Mobile Navigation
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  toggle?.addEventListener('click', () => nav.classList.toggle('open'));
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // 9. Project Filtering
  document.querySelectorAll('.filter').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
      button.classList.add('active');
      const filter = button.dataset.filter;
      document.querySelectorAll('.project-card').forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !show);
      });
    });
  });

  // 10. Interactive Terminal (Ctrl+K)
  const termModal = document.getElementById('terminalModal');
  const termInput = document.getElementById('terminalInput');
  const termBody = document.getElementById('terminalBody');
  const openTerm = () => { termModal?.classList.add('open'); setTimeout(() => termInput?.focus(), 100); };
  const closeTerm = () => termModal?.classList.remove('open');

  document.getElementById('openTerminal')?.addEventListener('click', openTerm);
  document.getElementById('heroTermBtn')?.addEventListener('click', openTerm);
  document.getElementById('closeTerminal')?.addEventListener('click', closeTerm);
  termModal?.addEventListener('click', e => { if (e.target === termModal) closeTerm(); });
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openTerm(); }
    if (e.key === 'Escape') closeTerm();
  });

  const commands = {
    help: 'Commands: <span class="term-gold">about</span>, <span class="term-gold">skills</span>, <span class="term-gold">projects</span>, <span class="term-gold">contact</span>, <span class="term-gold">clear</span>',
    about: 'Jagadish S — CSE student at Jain Institute of Technology, Davanagere (2028). Building Full-Stack, AI & IoT systems.',
    skills: 'C · Python · Java · JS · PHP · React · Node.js · Express · MySQL · PostgreSQL · Supabase · Docker · ESP32 · LoRa',
    projects: 'CampusHub, AgriMitra AI, LoRa Smart Irrigation, VirtualCampus 3D, GestureOS, Jaggu AI, BeatFlow, Seenanaik Manager.',
    contact: 'GitHub: github.com/Jagadish-03S | LinkedIn: linkedin.com/in/jagadish-s-05070a36a/'
  };

  termInput?.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const cmd = termInput.value.trim().toLowerCase();
    termInput.value = '';
    if (!cmd) return;
    const line = document.createElement('p');
    line.innerHTML = `<span class="term-cyan">$ ${cmd}</span>`;
    termBody.appendChild(line);
    if (cmd === 'clear') { termBody.innerHTML = ''; return; }
    const out = document.createElement('p');
    out.className = 'term-muted';
    out.innerHTML = commands[cmd] || `Command not found: ${cmd}. Type <span class="term-gold">help</span>.`;
    termBody.appendChild(out);
    termBody.scrollTop = termBody.scrollHeight;
  });

  // 11. Mouse-Reactive Particle Constellation
  const canvas = document.getElementById('particles');
  const ctx = canvas?.getContext('2d');
  if (canvas && ctx && !reduceMotion) {
    let points = [];
    const resize = () => {
      canvas.width = innerWidth * devicePixelRatio;
      canvas.height = innerHeight * devicePixelRatio;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      const count = Math.min(68, Math.floor(innerWidth / 22));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        vx: (Math.random() - .5) * .25,
        vy: (Math.random() - .5) * .25,
        r: Math.random() * 1.5 + .5
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      points.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > innerHeight) p.vy *= -1;

        // Connect to mouse
        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 140) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(105,217,255,${(1 - md / 140) * .28})`;
          ctx.lineWidth = .9;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(105,217,255,.5)';
        ctx.fill();

        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(83,155,218,${(1 - dist / 120) * .14})`;
            ctx.lineWidth = .7;
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(draw);
    };

    resize();
    addEventListener('resize', resize);
    draw();
  }
})();
