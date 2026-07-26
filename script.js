/* ===================================================
   STARFIELD BACKGROUND
=================================================== */
(function starfield(){
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  let w, h, stars = [];

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.floor((w * h) / 9000);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.4 + 0.2,
      speed: Math.random() * 0.15 + 0.02,
      twinkle: Math.random() * Math.PI * 2
    }));
  }

  function draw(){
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.twinkle += 0.02;
      const alpha = 0.4 + Math.sin(s.twinkle) * 0.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244,242,255,${Math.max(0, alpha)})`;
      ctx.fill();
      s.y += s.speed;
      if (s.y > h) { s.y = 0; s.x = Math.random() * w; }
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();

/* ===================================================
   CURSOR GLOW + PARALLAX
=================================================== */
(function cursorAndParallax(){
  const glow = document.getElementById('cursorGlow');
  const depthEls = document.querySelectorAll('[data-depth]');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (glow) {
      glow.style.transform = `translate(${mx}px, ${my}px) translate(-50%,-50%)`;
    }
    const cx = mx - window.innerWidth / 2;
    const cy = my - window.innerHeight / 2;
    depthEls.forEach(el => {
      const depth = parseFloat(el.dataset.depth) || 0;
      el.style.transform = `translate(${cx * depth * -1}px, ${cy * depth * -1}px)`;
    });
  });
})();

/* ===================================================
   TILT CARDS (gallery, flip card wrapper)
=================================================== */
(function tiltCards(){
  const cards = document.querySelectorAll('.tilt-inner');
  cards.forEach(card => {
    const maxTilt = 10;
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotY = (px - 0.5) * maxTilt * 2;
      const rotX = (0.5 - py) * maxTilt * 2;
      card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(0)`;
      card.style.setProperty('--mx', `${px * 100}%`);
      card.style.setProperty('--my', `${py * 100}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  });
})();

/* ===================================================
   SCROLL REVEAL
=================================================== */
(function scrollReveal(){
  const targets = document.querySelectorAll('.gallery, .candle-section, .card-section, .footer');
  targets.forEach(t => t.classList.add('reveal'));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  targets.forEach(t => obs.observe(t));
})();

/* ===================================================
   LIVE STARDATE
=================================================== */
(function stardate(){
  const el = document.getElementById('stardate');
  if (!el) return;
  function update(){
    const now = new Date();
    const str = now.toLocaleString('en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    el.textContent = `STARDATE // ${str.toUpperCase()}`;
  }
  update();
  setInterval(update, 1000);
})();

/* ===================================================
   PERSONALIZE PANEL
=================================================== */
(function personalize(){
  const toggle = document.getElementById('personalizeToggle');
  const panel = document.getElementById('personalizePanel');
  const applyBtn = document.getElementById('applyBtn');
  const nameInput = document.getElementById('inputName');
  const msgInput = document.getElementById('inputMessage');

  const nameDisplay = document.getElementById('nameDisplay');
  const messageDisplay = document.getElementById('messageDisplay');
  const flipMessage = document.getElementById('flipMessage');

  toggle.addEventListener('click', () => panel.classList.toggle('open'));

  function apply(){
    const name = nameInput.value.trim();
    const msg = msgInput.value.trim();
    if (name) {
      nameDisplay.textContent = name.toUpperCase();
    }
    if (msg) {
      messageDisplay.textContent = msg;
      flipMessage.textContent = msg;
    }
    panel.classList.remove('open');
  }

  applyBtn.addEventListener('click', apply);
  [nameInput, msgInput].forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); apply(); }
    });
  });
})();

/* ===================================================
   FLIP CARD
=================================================== */
(function flipCard(){
  const card = document.getElementById('flipCard');
  if (!card) return;
  card.addEventListener('click', () => card.classList.toggle('flipped'));
})();

/* ===================================================
   CANDLES: LIGHT / BLOW OUT
=================================================== */
(function candles(){
  const flames = document.getElementById('flames');
  const lightBtn = document.getElementById('lightBtn');
  const blowBtn = document.getElementById('blowBtn');
  const wishResult = document.getElementById('wishResult');
  if (!flames) return;

  lightBtn.addEventListener('click', () => {
    flames.classList.remove('blown');
    flames.classList.add('lit');
    lightBtn.disabled = true;
    blowBtn.disabled = false;
    wishResult.textContent = 'Candles lit. Make your wish, then blow them out.';
  });

  blowBtn.addEventListener('click', () => {
    flames.classList.remove('lit');
    flames.classList.add('blown');
    blowBtn.disabled = true;
    lightBtn.disabled = false;
    wishResult.textContent = '✨ Wish transmitted. May it reach you right on time.';
    burstConfetti(window.innerWidth / 2, window.innerHeight * 0.55, 90);
  });
})();

/* ===================================================
   CONFETTI ENGINE
=================================================== */
const burstConfetti = (function confettiEngine(){
  const canvas = document.getElementById('confettiCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  const colors = ['#8b5cf6', '#22d3ee', '#f472b6', '#fbbf24', '#f4f2ff'];

  function resize(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function spawn(x, y, count){
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 3;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: Math.random() * 7 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: Math.random() * 60 + 80
      });
    }
    if (!loopRunning) { loopRunning = true; loop(); }
  }

  let loopRunning = false;
  function loop(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.vy += 0.18;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life++;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    });
    particles = particles.filter(p => p.life < p.maxLife);
    if (particles.length > 0) {
      requestAnimationFrame(loop);
    } else {
      loopRunning = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  return spawn;
})();

/* ===================================================
   CELEBRATE BUTTONS
=================================================== */
(function celebrateButtons(){
  const celebrateBtn = document.getElementById('celebrateBtn');
  const footerBtn = document.getElementById('footerConfettiBtn');

  function fire(){
    burstConfetti(window.innerWidth * 0.3, window.innerHeight * 0.3, 60);
    setTimeout(() => burstConfetti(window.innerWidth * 0.7, window.innerHeight * 0.3, 60), 150);
    setTimeout(() => burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.5, 70), 300);
  }

  if (celebrateBtn) celebrateBtn.addEventListener('click', () => {
    fire();
    document.getElementById('gallery').scrollIntoView({ behavior: 'smooth' });
  });
  if (footerBtn) footerBtn.addEventListener('click', fire);
})();
/* ===========================
   BACKGROUND MUSIC
=========================== */

const bgMusic = document.getElementById("bgMusic");
const musicBtn = document.getElementById("musicBtn");

if (bgMusic && musicBtn) {

    bgMusic.volume = 0.4;

    musicBtn.addEventListener("click", () => {

        if (bgMusic.paused) {

            bgMusic.play();

            musicBtn.innerHTML = "🔊";

        } else {

            bgMusic.pause();

            musicBtn.innerHTML = "🎵";

        }

    });

}
