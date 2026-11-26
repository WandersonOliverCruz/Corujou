lucide.createIcons();

// -----------------------------------------------------------------------
// 1. NOTIFICAÇÕES TOAST (ZERO ALERT)
// -----------------------------------------------------------------------
function showToast(message, type = 'orange') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const borderClass = type === 'lime'
    ? 'border-limeDrive/60 text-limeDrive'
    : 'border-owlOrange/70 text-owlOrange';

  toast.className = `pointer-events-auto glass-panel rounded-2xl p-4 border ${borderClass} shadow-2xl flex items-start gap-3 transition-all duration-300 transform translate-y-2 opacity-0`;
  toast.innerHTML = `
    <div class="mt-0.5 shrink-0">
      <i data-lucide="${type === 'lime' ? 'check-circle-2' : 'zap'}" class="w-5 h-5"></i>
    </div>
    <div class="text-xs sm:text-sm text-slate-100 leading-snug flex-1">${message}</div>
  `;
  container.appendChild(toast);
  lucide.createIcons();

  requestAnimationFrame(() => toast.classList.remove('translate-y-2', 'opacity-0'));
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4200);
}

// Menu Mobile
document.getElementById('mobile-menu-btn').addEventListener('click', () => {
  const menu = document.getElementById('mobile-menu');
  menu.classList.toggle('hidden');
  menu.classList.toggle('flex');
});

// -----------------------------------------------------------------------
// 2. RECORTE DE FUNDO BRANCO + ROTAÇÃO DA CORUJA PARA O PONTEIRO
// -----------------------------------------------------------------------
(function initOwlAndCityStage() {
  const owlWrapper = document.getElementById('owl-mascot-wrapper');
  const owlImg = document.getElementById('owl-mascot-img');
  const cityBackdrop = document.getElementById('city-backdrop');

  // Remove automaticamente o fundo branco exterior mantendo o rosto branco intacto
  function stripOuterWhiteBackground(imgEl) {
    if (!imgEl || !imgEl.complete || imgEl.naturalWidth === 0 || imgEl.dataset.cleaned) return;
    try {
      const w = imgEl.naturalWidth;
      const h = imgEl.naturalHeight;
      const offCanvas = document.createElement('canvas');
      offCanvas.width = w;
      offCanvas.height = h;
      const ctx = offCanvas.getContext('2d');
      ctx.drawImage(imgEl, 0, 0);

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;
      const visited = new Uint8Array(w * h);
      const stack = [];

      const isNearWhite = (idx) => {
        const p = idx * 4;
        return data[p] > 236 && data[p + 1] > 236 && data[p + 2] > 236;
      };

      // Inicia a partir das bordas da imagem
      for (let x = 0; x < w; x++) {
        stack.push(x, (h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        stack.push(y * w, y * w + (w - 1));
      }

      while (stack.length > 0) {
        const idx = stack.pop();
        if (visited[idx]) continue;
        visited[idx] = 1;

        if (!isNearWhite(idx)) continue;

        data[idx * 4 + 3] = 0; // Torna transparente

        const x = idx % w;
        const y = (idx / w) | 0;
        if (x > 0) stack.push(idx - 1);
        if (x < w - 1) stack.push(idx + 1);
        if (y > 0) stack.push(idx - w);
        if (y < h - 1) stack.push(idx + w);
      }

      ctx.putImageData(imageData, 0, 0);
      imgEl.dataset.cleaned = '1';
      imgEl.src = offCanvas.toDataURL('image/png');
    } catch (_) {
      // Se abrir via file:// sem servidor local, usa o PNG original sem quebrar
    }
  }

  if (owlImg) {
    if (owlImg.complete) {
      stripOuterWhiteBackground(owlImg);
    } else {
      owlImg.addEventListener('load', () => stripOuterWhiteBackground(owlImg));
    }
  }

  if (!owlWrapper) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener('touchmove', (e) => {
    if (!e.touches.length) return;
    const touch = e.touches[0];
    targetX = (touch.clientX / window.innerWidth - 0.5) * 2;
    targetY = (touch.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  function animateStage() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;

    const rotateY = currentX * 24;
    const rotateX = -currentY * 14;
    const moveX = currentX * 20;
    const moveY = currentY * 14;

    owlWrapper.style.transform = `
      translate3d(calc(-50% + ${moveX.toFixed(1)}px), calc(-48% + ${moveY.toFixed(1)}px), 0)
      rotateY(${rotateY.toFixed(2)}deg)
      rotateX(${rotateX.toFixed(2)}deg)
    `;

    if (cityBackdrop) {
      cityBackdrop.style.transform = `scale(1.06) translate3d(${(-currentX * 16).toFixed(1)}px, ${(-currentY * 12).toFixed(1)}px, 0)`;
    }

    requestAnimationFrame(animateStage);
  }

  animateStage();
})();

// -----------------------------------------------------------------------
// 3. TILT 3D NOS CARDS E MOCKUP DO CELULAR
// -----------------------------------------------------------------------
const phoneMockup = document.getElementById('phone-mockup');
document.addEventListener('mousemove', (e) => {
  if (!phoneMockup || window.innerWidth < 1024) return;
  const rect = phoneMockup.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  const clampX = Math.max(-14, Math.min(14, (e.clientX - centerX) / 38));
  const clampY = Math.max(-10, Math.min(10, -(e.clientY - centerY) / 38));
  phoneMockup.style.transform = `rotateY(${-8 + clampX}deg) rotateX(${4 + clampY}deg)`;
});

document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1000px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  });
});

// -----------------------------------------------------------------------
// 4. INTERATIVIDADE COMPLETA DENTRO DO MOCKUP DO CELULAR
// -----------------------------------------------------------------------
let isMonitoringActive = true;
let currentEarnings = 120.50;
let dailyGoal = 250.00;

const viewHome = document.getElementById('app-view-home');
const viewStats = document.getElementById('app-view-stats');
const navHomeBtn = document.getElementById('nav-tab-home');
const navStatsBtn = document.getElementById('nav-tab-stats');

navHomeBtn.addEventListener('click', () => {
  viewHome.classList.remove('hidden');
  viewStats.classList.add('hidden');
  navHomeBtn.classList.add('text-owlOrange', 'font-bold');
  navHomeBtn.classList.remove('text-slate-400');
  navStatsBtn.classList.remove('text-owlOrange', 'font-bold');
  navStatsBtn.classList.add('text-slate-400');
});

navStatsBtn.addEventListener('click', () => {
  viewStats.classList.remove('hidden');
  viewHome.classList.add('hidden');
  navStatsBtn.classList.add('text-owlOrange', 'font-bold');
  navStatsBtn.classList.remove('text-slate-400');
  navHomeBtn.classList.remove('text-owlOrange', 'font-bold');
  navHomeBtn.classList.add('text-slate-400');
});

const toggleMonitorBtn = document.getElementById('toggle-monitor-btn');
toggleMonitorBtn.addEventListener('click', () => {
  isMonitoringActive = !isMonitoringActive;
  const statusText = document.getElementById('monitor-status-text');
  const btnLabel = document.getElementById('toggle-monitor-label');
  const opState = document.getElementById('app-op-state');

  if (isMonitoringActive) {
    statusText.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-limeDrive animate-ping"></span> Ativo';
    statusText.className = 'text-[10px] font-mono font-bold text-limeDrive flex items-center gap-1';
    btnLabel.textContent = 'Pausar';
    toggleMonitorBtn.className = 'px-3 py-1.5 rounded-xl bg-rose-600/85 hover:bg-rose-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors';
    opState.textContent = 'Aceitando';
    opState.className = 'text-[11px] font-bold text-limeDrive';
    showToast('Monitoramento Corujou! reativado na tela.', 'lime');
  } else {
    statusText.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span> Pausado';
    statusText.className = 'text-[10px] font-mono font-bold text-amber-400 flex items-center gap-1';
    btnLabel.textContent = 'Ativar';
    toggleMonitorBtn.className = 'px-3 py-1.5 rounded-xl bg-limeDrive hover:opacity-90 text-night-950 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer transition-colors';
    opState.textContent = 'Em espera';
    opState.className = 'text-[11px] font-bold text-amber-400';
    showToast('Radar pausado temporariamente.', 'orange');
  }
});

const modeCarBtn = document.getElementById('mode-car-btn');
const modeMotoBtn = document.getElementById('mode-moto-btn');

function updateAppDashboard() {
  const pct = Math.min(100, Math.round((currentEarnings / dailyGoal) * 100));
  document.getElementById('app-day-earnings').textContent = `R$ ${currentEarnings.toFixed(2).replace('.', ',')}`;
  document.getElementById('app-day-goal').textContent = `R$ ${dailyGoal.toFixed(2).replace('.', ',')}`;
  document.getElementById('app-goal-pct').textContent = `${pct}%`;
  document.getElementById('app-goal-bar').style.width = `${pct}%`;
}

modeCarBtn.addEventListener('click', () => {
  dailyGoal = 250.00;
  modeCarBtn.className = 'py-1.5 rounded-lg bg-gradient-to-r from-owlOrange to-amber-600 text-night-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all';
  modeMotoBtn.className = 'py-1.5 rounded-lg text-slate-400 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all';
  updateAppDashboard();
  showToast('Perfil Carro ativado: Meta R$ 250,00/dia e filtro R$ 2,20/km.', 'orange');
});

modeMotoBtn.addEventListener('click', () => {
  dailyGoal = 180.00;
  modeMotoBtn.className = 'py-1.5 rounded-lg bg-gradient-to-r from-owlOrange to-amber-600 text-night-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all';
  modeCarBtn.className = 'py-1.5 rounded-lg text-slate-400 hover:text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all';
  updateAppDashboard();
  showToast('Perfil Moto ativado: Meta R$ 180,00/dia e filtro R$ 1,65/km.', 'orange');
});

const mockRidesPool = [
  { route: 'Shopping Pátio → Paraviana • ★ 4.98', price: 24.50 },
  { route: 'Av. Ville Roy → Caçari • ★ 4.92', price: 19.00 },
  { route: 'Rodoviária → Aeroporto • ★ 4.95', price: 28.00 },
  { route: 'Centro → Mecejana • ★ 4.89', price: 16.50 }
];
let mockRideCounter = 0;

document.getElementById('app-sim-call-btn').addEventListener('click', () => {
  if (!isMonitoringActive) {
    showToast('Ative o Monitoramento no celular para capturar corridas!', 'orange');
    return;
  }
  const next = mockRidesPool[mockRideCounter % mockRidesPool.length];
  mockRideCounter++;

  currentEarnings += next.price;
  document.getElementById('app-last-ride').textContent = `R$ ${next.price.toFixed(2).replace('.', ',')}`;
  document.getElementById('app-live-route').textContent = next.route;
  document.getElementById('app-live-price').textContent = `R$ ${next.price.toFixed(2).replace('.', ',')}`;
  updateAppDashboard();
});

const statsDatasets = {
  hoje: { total: 'R$ 120,50', growth: '+24%', rides: '9', km: '41,2 km', avg: 'R$ 2,92', bars: [25, 40, 32, 55, 76, 48, 38] },
  semana: { total: 'R$ 842,70', growth: '+18%', rides: '32', km: '214,8 km', avg: 'R$ 3,92', bars: [36, 52, 44, 68, 82, 58, 46] },
  mes: { total: 'R$ 3.680,00', growth: '+31%', rides: '148', km: '940,5 km', avg: 'R$ 3,91', bars: [54, 66, 60, 78, 88, 72, 64] }
};

document.querySelectorAll('.stats-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.stats-tab-btn').forEach(b => {
      b.className = 'stats-tab-btn px-2 py-0.5 rounded text-slate-400 hover:text-white cursor-pointer';
    });
    btn.className = 'stats-tab-btn px-2 py-0.5 rounded bg-owlOrange text-night-950 cursor-pointer';

    const data = statsDatasets[btn.dataset.period];
    document.getElementById('stats-total-val').textContent = data.total;
    document.getElementById('stats-growth-val').textContent = data.growth;
    document.getElementById('stats-rides-count').textContent = data.rides;
    document.getElementById('stats-km-count').textContent = data.km;
    document.getElementById('stats-avg-km').textContent = data.avg;

    const barDivs = document.querySelectorAll('#stats-bars-container > div > div');
    data.bars.forEach((h, idx) => {
      if (barDivs[idx]) barDivs[idx].style.height = `${h}px`;
    });
  });
});

// -----------------------------------------------------------------------
// 5. FAQ ACORDEÃO INTERATIVO
// -----------------------------------------------------------------------
document.querySelectorAll('.faq-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const content = trigger.nextElementSibling;
    const icon = trigger.querySelector('svg');
    const isOpen = !content.classList.contains('hidden');

    document.querySelectorAll('.faq-content').forEach(c => c.classList.add('hidden'));
    document.querySelectorAll('.faq-trigger svg').forEach(i => i.style.transform = 'rotate(0deg)');

    if (!isOpen) {
      content.classList.remove('hidden');
      if (icon) icon.style.transform = 'rotate(180deg)';
    }
  });
});

// -----------------------------------------------------------------------
// 6. MODAL DE ASSINATURA DE PLANO (PRO / PREMIUM)
// -----------------------------------------------------------------------
const planModal = document.getElementById('plan-modal');
let selectedPlanName = 'Plano Premium';

window.openPlanModal = function(planName, planPrice) {
  selectedPlanName = `${planName} (${planPrice})`;
  document.getElementById('modal-plan-title').textContent = planName;
  document.getElementById('modal-plan-price').textContent = planPrice;
  planModal.classList.remove('hidden');
  planModal.classList.add('flex');
};

document.getElementById('close-plan-modal').addEventListener('click', () => {
  planModal.classList.add('hidden');
  planModal.classList.remove('flex');
});

document.getElementById('confirm-plan-btn').addEventListener('click', () => {
  const phone = document.getElementById('modal-whatsapp-input').value.trim();
  if (!phone) {
    showToast('Digite seu WhatsApp para enviarmos sua chave de ativação.', 'orange');
    return;
  }
  planModal.classList.add('hidden');
  planModal.classList.remove('flex');
  showToast(`Solicitação do ${selectedPlanName} registrada para ${phone}! Baixe o APK abaixo.`, 'lime');
  document.getElementById('download').scrollIntoView({ behavior: 'smooth' });
});

// -----------------------------------------------------------------------
// 7. GERENCIADOR DE ANEXO E DOWNLOAD DE APK
// -----------------------------------------------------------------------
const toggleAdminBtn = document.getElementById('toggle-admin-btn');
const adminPanel = document.getElementById('admin-attach-panel');
const apkFileInput = document.getElementById('apk-file-input');
const apkUrlInput = document.getElementById('apk-url-input');
const applyUrlBtn = document.getElementById('apply-url-btn');
const primaryDownloadLink = document.getElementById('primary-download-link');
const downloadBtnLabel = document.getElementById('download-btn-label');
const apkFilenameEl = document.getElementById('apk-filename');
const apkSizeEl = document.getElementById('apk-size');
const attachStatus = document.getElementById('attach-status');

toggleAdminBtn.addEventListener('click', () => {
  adminPanel.classList.toggle('hidden');
});

apkFileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const blobUrl = URL.createObjectURL(file);
  const sizeMB = (file.size / (1024 * 1024)).toFixed(2) + ' MB';

  primaryDownloadLink.href = blobUrl;
  primaryDownloadLink.setAttribute('download', file.name);
  downloadBtnLabel.textContent = `Baixar ${file.name}`;
  apkFilenameEl.textContent = file.name;
  apkSizeEl.textContent = sizeMB;

  attachStatus.textContent = `✓ Arquivo "${file.name}" (${sizeMB}) anexado com sucesso!`;
  attachStatus.classList.remove('hidden');
  showToast(`Build "${file.name}" anexada e pronta para download!`, 'lime');
});

applyUrlBtn.addEventListener('click', () => {
  const url = apkUrlInput.value.trim();
  if (!url) return;

  const fileNameFromUrl = url.split('/').pop().split('?')[0] || 'Corujou_Release.apk';
  primaryDownloadLink.href = url;
  primaryDownloadLink.setAttribute('download', fileNameFromUrl);
  primaryDownloadLink.setAttribute('target', '_blank');
  downloadBtnLabel.textContent = `Baixar ${fileNameFromUrl}`;
  apkFilenameEl.textContent = fileNameFromUrl;
  apkSizeEl.textContent = 'Link Externo';

  attachStatus.textContent = `✓ URL de release vinculada ao botão principal de download.`;
  attachStatus.classList.remove('hidden');
  showToast('URL da build vinculada com sucesso!', 'lime');
});

primaryDownloadLink.addEventListener('click', (e) => {
  if (primaryDownloadLink.getAttribute('href') === '#download') {
    e.preventDefault();
    adminPanel.classList.remove('hidden');
    attachStatus.textContent = '⚠ Anexe o arquivo .apk compilado acima ou cole o link direto da sua release.';
    attachStatus.classList.remove('hidden');
    showToast('Selecione o arquivo .APK no Modo Admin para liberar o download.', 'orange');
  }
});