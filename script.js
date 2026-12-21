(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const roles = [
    'digital experiences',
    'full-stack applications',
    'AI-powered ideas',
    'connected IoT projects',
    'things that matter'
  ];
  const typeTarget = document.getElementById('typeText');
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    if (!typeTarget || reduceMotion) return;
    const word = roles[roleIndex];
    typeTarget.textContent = word.slice(0, charIndex);

    let delay = deleting ? 42 : 78;

    if (!deleting && charIndex < word.length) {
      charIndex++;
    } else if (!deleting && charIndex === word.length) {
      deleting = true;
      delay = 1450;
    } else if (deleting && charIndex > 0) {
      charIndex--;
    } else {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 350;
    }

    setTimeout(typeLoop, delay);
  }

  if (typeTarget) {
    if (!reduceMotion) {
      typeTarget.textContent = '';
      typeLoop();
    }
  }

  // Scroll progress bar
  const progress = document.getElementById('scrollProgress');
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  };
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Cursor glow effect
  const cursor = document.querySelector('.cursor-glow');
  if (cursor && matchMedia('(pointer:fine)').matches) {
    addEventListener('pointermove', e => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  // Reveal on scroll
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // Mobile navigation
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  toggle?.addEventListener('click', () => nav.classList.toggle('open'));
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));

  // Project filtering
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

  // Particle constellation background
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
      const count = Math.min(55, Math.floor(innerWidth / 25));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        vx: (Math.random() - .5) * .18,
        vy: (Math.random() - .5) * .18,
        r: Math.random() * 1.4 + .4
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      points.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(105,217,255,.42)';
        ctx.fill();
        for (let j = i + 1; j < points.length; j++) {
          const q = points[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 115) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(83,155,218,${(1 - dist / 115) * .10})`;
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
