document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let width = window.innerWidth;
  let height = window.innerHeight;
  const particles = [];

  function resizeCanvas() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  for (let i = 0; i < 28; i += 1) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 3 + 2,
      speed: Math.random() * 0.22 + 0.08,
      drift: (Math.random() - 0.5) * 0.18,
      alpha: Math.random() * 0.25 + 0.12
    });
  }

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((particle) => {
      particle.y -= particle.speed;
      particle.x += particle.drift;
      if (particle.y < -10) {
        particle.y = height + 10;
        particle.x = Math.random() * width;
      }
      ctx.save();
      ctx.globalAlpha = particle.alpha;
      ctx.fillStyle = '#b91d43';
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  const screens = {
    welcome: document.getElementById('welcomeScreen'),
    friend: document.getElementById('friendScreen'),
    polite: document.getElementById('politeScreen'),
    sure: document.getElementById('sureScreen'),
    reask: document.getElementById('reaskScreen'),
    date: document.getElementById('dateScreen'),
    place: document.getElementById('placeScreen'),
    final: document.getElementById('finalScreen')
  };

  const dateInput = document.getElementById('dateInput');
  const dateNextBtn = document.getElementById('dateNextBtn');
  const summaryFriend = document.getElementById('summaryFriend');
  const summaryDate = document.getElementById('summaryDate');
  const summaryPlace = document.getElementById('summaryPlace');

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0')
  ].join('-');
  dateInput.min = todayString;

  let selections = {
    friend: '',
    date: '',
    place: ''
  };
  function showScreen(name) {
    Object.values(screens).forEach((screen) => screen.classList.remove('active'));
    screens[name].classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function formatDate(value) {
    if (!value) return '';
    const date = new Date(`${value}T12:00:00`);
    return new Intl.DateTimeFormat('en-PK', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  }

  function emailSummary() {
    const friendText = selections.friend === 'yes'
      ? 'Yes, she would like to be your friend.'
      : 'No, she is not ready to be friends right now.';

    let body = `A response from Tayyaba Zoni:\n\n${friendText}`;
    if (selections.friend === 'yes') {
      body += `\n\nPreferred date: ${formatDate(selections.date)}\nPreferred place: ${selections.place}, Gujranwala, Punjab, Pakistan`;
    }

    const button = document.getElementById('emailBtn');
    const status = document.getElementById('sendStatus');

    if (button) {
      button.disabled = true;
      button.innerHTML = 'Saving...';
    }
    if (status) status.textContent = '';

    const finalCard = document.querySelector('#finalScreen .final-card');
    const capture = () => {
      if (!window.html2canvas || !finalCard) return Promise.resolve(null);
      return window.html2canvas(finalCard, {
        scale: 2,
        backgroundColor: '#fff8fa',
        useCORS: true
      });
    };

    Promise.resolve(capture())
      .then((canvas) => {
        let screenshotDownloaded = false;
        if (canvas) {
          const link = document.createElement('a');
          link.download = 'tayyaba-response.png';
          link.href = canvas.toDataURL('image/png');
          link.click();
          screenshotDownloaded = true;
        }

        if (status) {
          status.textContent = screenshotDownloaded
            ? 'Saved successfully. Screenshot downloaded. Opening WhatsApp...'
            : 'Saved successfully. Opening WhatsApp...';
        }
        if (button) button.innerHTML = 'Saved <span>✓</span>';

        const whatsappText =
          `A response from Tayyaba Zoni:\n\n${friendText}\n\n` +
          `Preferred date: ${formatDate(selections.date)}\n` +
          `Preferred place: ${selections.place}, Gujranwala, Punjab, Pakistan`;
        window.location.assign(`https://wa.me/923007473876?text=${encodeURIComponent(whatsappText)}`);
      })
      .catch(() => {
        if (status) status.textContent = 'Screenshot could not be saved.';
        if (button) {
          button.disabled = false;
          button.innerHTML = 'Save <span>✓</span>';
        }
      });
  }

  document.getElementById('startBtn').addEventListener('click', () => showScreen('friend'));

  document.querySelectorAll('.choice-btn').forEach((button) => {
    button.addEventListener('click', () => {
      selections.friend = button.dataset.answer;
      if (selections.friend === 'yes') {
        showScreen('date');
      } else {
        showScreen('sure');
      }
    });
  });

  document.getElementById('sureYesBtn').addEventListener('click', () => showScreen('polite'));

  document.getElementById('sureReconsiderBtn').addEventListener('click', () => showScreen('reask'));

  document.getElementById('reaskYesBtn').addEventListener('click', () => {
    selections.friend = 'yes';
    showScreen('date');
  });

  dateInput.addEventListener('change', () => {
    selections.date = dateInput.value;
    dateNextBtn.disabled = !selections.date;
  });

  dateNextBtn.addEventListener('click', () => {
    if (selections.date) showScreen('place');
  });

  document.querySelectorAll('.place-btn').forEach((button) => {
    button.addEventListener('click', () => {
      selections.place = button.dataset.place;
      summaryFriend.textContent = 'Yes';
      summaryDate.textContent = formatDate(selections.date);
      summaryPlace.textContent = `${selections.place}, Punjab, Pakistan`;
      showScreen('final');
    });
  });

  document.getElementById('emailBtn').addEventListener('click', emailSummary);

});
