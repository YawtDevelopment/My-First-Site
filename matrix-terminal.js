(() => {
  const canvas = document.getElementById('matrix-canvas');
  const context = canvas?.getContext('2d');
  if (!canvas || !context) return;

  const root = document.documentElement;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const characters = '01アイウエオカキクケコサシスセソタチツテトナニヌネノ';
  const fontSize = 14;
  let matrixColor = '#00ff41';
  let columns = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  let animationFrame = 0;
  let lastFrameTime = 0;

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    canvas.width = Math.floor(canvasWidth * pixelRatio);
    canvas.height = Math.floor(canvasHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    columns = Array.from({ length: Math.ceil(canvasWidth / fontSize) }, () => Math.random() * (canvasHeight / fontSize));
    context.fillStyle = '#030a04';
    context.fillRect(0, 0, canvasWidth, canvasHeight);
  }

  function drawStaticFrame() {
    context.font = `${fontSize}px monospace`;
    context.fillStyle = 'rgba(3, 10, 4, 0.16)';
    context.fillRect(0, 0, canvasWidth, canvasHeight);
    columns.forEach((drop, index) => {
      context.fillStyle = matrixColor;
      context.fillText(characters.charAt(Math.floor(Math.random() * characters.length)), index * fontSize, drop * fontSize);
    });
  }

  function drawFrame(timestamp) {
    animationFrame = window.requestAnimationFrame(drawFrame);
    if (timestamp - lastFrameTime < 50) return;
    lastFrameTime = timestamp;
    context.fillStyle = 'rgba(3, 10, 4, 0.08)';
    context.fillRect(0, 0, canvasWidth, canvasHeight);
    context.fillStyle = matrixColor;
    context.font = `${fontSize}px monospace`;
    columns.forEach((drop, index) => {
      const character = characters.charAt(Math.floor(Math.random() * characters.length));
      context.fillText(character, index * fontSize, drop * fontSize);
      columns[index] = drop * fontSize > canvasHeight && Math.random() > 0.975 ? 0 : drop + 1;
    });
  }

  function startRain() {
    window.cancelAnimationFrame(animationFrame);
    resizeCanvas();
    if (motionPreference.matches) drawStaticFrame();
    else animationFrame = window.requestAnimationFrame(drawFrame);
  }

  window.addEventListener('resize', startRain, { passive: true });
  motionPreference.addEventListener?.('change', startRain);
  startRain();

  const graduationDate = new Date(2028, 4, 15, 9, 0, 0).getTime();
  const countdownDisplay = document.getElementById('countdown-display');
  const countdownValues = {
    days: document.getElementById('days'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds')
  };
  let timerInterval;

  function updateCountdown() {
    const distance = graduationDate - Date.now();
    if (distance <= 0) {
      window.clearInterval(timerInterval);
      countdownDisplay.textContent = '> GRADUATION_PROTOCOL_COMPLETE // CLASS OF 2028';
      return;
    }
    countdownValues.days.textContent = Math.floor(distance / 86400000).toString();
    countdownValues.hours.textContent = String(Math.floor(distance / 3600000) % 24).padStart(2, '0');
    countdownValues.minutes.textContent = String(Math.floor(distance / 60000) % 60).padStart(2, '0');
    countdownValues.seconds.textContent = String(Math.floor(distance / 1000) % 60).padStart(2, '0');
  }

  updateCountdown();
  if (graduationDate > Date.now()) timerInterval = window.setInterval(updateCountdown, 1000);

  const decryptButton = document.getElementById('decrypt-btn');
  const transmissionText = document.getElementById('transmission-text');
  const transmissions = [
    'WAKE UP, NEO... Spring 2028 graduation is approaching.',
    'SIGNAL LOCKED: All degree requirements tracking on schedule.',
    'SYSTEM ACCESS GRANTED: There is no spoon—only finals week.',
    'ENCRYPTED PACKET: Follow the white rabbit to commencement.'
  ];
  let messageIndex = 0;
  decryptButton.addEventListener('click', () => {
    transmissionText.textContent = transmissions[messageIndex];
    messageIndex = (messageIndex + 1) % transmissions.length;
  });

  const overrideSignal = document.getElementById('override-signal');
  const overrideStatus = document.getElementById('override-status');
  const overridePanel = document.getElementById('override-panel');
  const colorInput = document.getElementById('rain-color');
  const defaultOverrideText = 'Type below or pick a hue to shift the Matrix rain & terminal frequency...';

  overrideSignal.addEventListener('input', () => {
    const signal = overrideSignal.value.trim();
    overrideStatus.textContent = signal ? `> OVERRIDE ACTIVE: ${signal}` : defaultOverrideText;
    overridePanel.classList.toggle('highlighted', Boolean(signal));
  });

  colorInput.addEventListener('input', () => {
    matrixColor = colorInput.value;
    root.style.setProperty('--matrix-color', matrixColor);
  });

  const objectiveForm = document.getElementById('objective-form');
  const objectiveInput = document.getElementById('new-objective');
  const objectivesList = document.getElementById('objectives-list');
  const objectiveStatus = document.getElementById('objective-status');

  objectiveForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = objectiveInput.value.trim();
    if (!text) {
      objectiveInput.focus();
      return;
    }

    const item = document.createElement('li');
    const label = document.createElement('span');
    const prompt = document.createElement('span');
    prompt.setAttribute('aria-hidden', 'true');
    prompt.textContent = '> ';
    label.append(prompt, document.createTextNode(text));

    const purgeButton = document.createElement('button');
    purgeButton.type = 'button';
    purgeButton.className = 'purge-btn';
    purgeButton.textContent = '[[ PURGE ]]';
    purgeButton.setAttribute('aria-label', `Remove objective: ${text}`);
    item.append(label, purgeButton);
    objectivesList.appendChild(item);

    objectiveStatus.textContent = `Objective added: ${text}`;
    objectiveInput.value = '';
    objectiveInput.focus();
  });

  objectivesList.addEventListener('click', (event) => {
    const purgeButton = event.target.closest('.purge-btn');
    if (!purgeButton) return;
    const item = purgeButton.closest('li');
    const label = item.querySelector('span').textContent.replace(/^>\s*/, '');
    item.remove();
    objectiveStatus.textContent = `Objective removed: ${label}`;
  });
})();
