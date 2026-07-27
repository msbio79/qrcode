/* ==========================================================================
   QR CRAFT PRO - MAIN APPLICATION JAVASCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Global Application State
  const state = {
    currentType: 'url',
    colorType: 'single', // 'single' | 'gradient'
    dotStyle: 'square',
    cornerSquareStyle: 'extra-rounded',
    cornerDotStyle: 'dot',
    fgColor: '#000000',
    bgColor: '#ffffff',
    gradColor1: '#6366f1',
    gradColor2: '#ec4899',
    gradType: 'linear',
    gradRotation: 0,
    bgTransparent: false,
    logoUrl: '',
    logoSize: 0.3,
    logoMargin: 5,
    ecl: 'M',
    qrSize: 300,
    qrMargin: 10,
    presetIcon: 'none',
    history: []
  };

  // Built-in Icon Data URIs for offline/instant logo overlay
  const PRESET_ICONS = {
    none: '',
    globe: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="48" fill="%234f46e5"/><circle cx="50" cy="50" r="32" fill="none" stroke="%23ffffff" stroke-width="5"/><ellipse cx="50" cy="50" rx="15" ry="32" fill="none" stroke="%23ffffff" stroke-width="4"/><line x1="18" y1="50" x2="82" y2="50" stroke="%23ffffff" stroke-width="5"/><line x1="23" y1="34" x2="77" y2="34" stroke="%23ffffff" stroke-width="4"/><line x1="23" y1="66" x2="77" y2="66" stroke="%23ffffff" stroke-width="4"/></svg>',
    wifi: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="48" fill="%234f46e5"/><path d="M 20,36 A 40,40 0 0,1 80,36" fill="none" stroke="%23ffffff" stroke-width="7" stroke-linecap="round"/><path d="M 31,48 A 26,26 0 0,1 69,48" fill="none" stroke="%23ffffff" stroke-width="7" stroke-linecap="round"/><path d="M 42,60 A 12,12 0 0,1 58,60" fill="none" stroke="%23ffffff" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="73" r="5" fill="%23ffffff"/></svg>',
    instagram: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="2" y="2" width="96" height="96" rx="28" fill="%23e1306c"/><rect x="22" y="22" width="56" height="56" rx="16" fill="none" stroke="%23ffffff" stroke-width="6"/><circle cx="50" cy="50" r="16" fill="none" stroke="%23ffffff" stroke-width="6"/><circle cx="66" cy="34" r="4.5" fill="%23ffffff"/></svg>',
    youtube: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="48" fill="%23ff0000"/><polygon points="42,32 68,50 42,68" fill="%23ffffff"/></svg>'
  };

  // DOM Elements Selection
  const qrCanvasContainer = document.getElementById('qrCanvasContainer');
  const qrInfoText = document.getElementById('qrInfoText');
  const toastContainer = document.getElementById('toastContainer');

  // Initialize QRCodeStyling Instance
  let qrCode = new QRCodeStyling({
    width: state.qrSize,
    height: state.qrSize,
    data: "https://example.com",
    margin: state.qrMargin,
    qrOptions: {
      errorCorrectionLevel: state.ecl
    },
    dotsOptions: {
      color: state.fgColor,
      type: state.dotStyle
    },
    backgroundOptions: {
      color: state.bgColor
    },
    cornersSquareOptions: {
      type: state.cornerSquareStyle,
      color: state.fgColor
    },
    cornersDotOptions: {
      type: state.cornerDotStyle,
      color: state.fgColor
    },
    imageOptions: {
      crossOrigin: "anonymous",
      margin: state.logoMargin,
      imageSize: state.logoSize
    }
  });

  // Render initial QR code
  qrCode.append(qrCanvasContainer);

  // --- Helper: Format Payload based on active content type ---
  function getPayloadData() {
    switch (state.currentType) {
      case 'url': {
        const val = document.getElementById('inputUrl').value.trim();
        return val || "https://example.com";
      }
      case 'text': {
        const val = document.getElementById('inputText').value.trim();
        return val || "Hello, QR Craft!";
      }
      case 'wifi': {
        const ssid = document.getElementById('wifiSsid').value.trim() || 'MyWiFi';
        const pass = document.getElementById('wifiPassword').value;
        const enc = document.getElementById('wifiEncryption').value;
        const hidden = document.getElementById('wifiHidden').checked ? 'true' : 'false';
        return `WIFI:T:${enc};S:${ssid};P:${pass};H:${hidden};;`;
      }
      case 'vcard': {
        const fn = document.getElementById('vcardFirstName').value.trim() || '길동';
        const ln = document.getElementById('vcardLastName').value.trim() || '홍';
        const org = document.getElementById('vcardOrg').value.trim() || '';
        const title = document.getElementById('vcardTitle').value.trim() || '';
        const phone = document.getElementById('vcardPhone').value.trim() || '';
        const email = document.getElementById('vcardEmail').value.trim() || '';
        return `BEGIN:VCARD\nVERSION:3.0\nN:${ln};${fn}\nFN:${ln}${fn}\nORG:${org}\nTITLE:${title}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
      }
      case 'email': {
        const to = document.getElementById('emailTo').value.trim() || 'info@example.com';
        const sub = document.getElementById('emailSubject').value.trim() || '';
        const body = document.getElementById('emailBody').value.trim() || '';
        return `mailto:${to}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body)}`;
      }
      case 'phone': {
        const phone = document.getElementById('inputPhone').value.trim() || '01000000000';
        return `tel:${phone}`;
      }
      case 'sms': {
        const phone = document.getElementById('smsPhone').value.trim() || '01000000000';
        const msg = document.getElementById('smsMessage').value.trim() || '';
        return `smsto:${phone}:${msg}`;
      }
      default:
        return "https://example.com";
    }
  }

  // --- Helper: Update QR Code Styling ---
  function updateQRCode() {
    const payload = getPayloadData();

    // Ensure internal QRCodeStyling options clear gradient when switching to single
    if (qrCode._options) {
      if (state.colorType === 'single') {
        if (qrCode._options.dotsOptions) delete qrCode._options.dotsOptions.gradient;
        if (qrCode._options.cornersSquareOptions) delete qrCode._options.cornersSquareOptions.gradient;
        if (qrCode._options.cornersDotOptions) delete qrCode._options.cornersDotOptions.gradient;
      }
    }

    // Prepare Dots & Background Color Options
    let dotsOpts = { type: state.dotStyle };
    if (state.colorType === 'single') {
      dotsOpts.color = state.fgColor;
      dotsOpts.gradient = null;
    } else {
      dotsOpts.color = undefined;
      dotsOpts.gradient = {
        type: state.gradType,
        rotation: parseInt(state.gradRotation) * (Math.PI / 180),
        colorStops: [
          { offset: 0, color: state.gradColor1 },
          { offset: 1, color: state.gradColor2 }
        ]
      };
    }

    const bgOpts = {
      color: state.bgTransparent ? 'transparent' : state.bgColor
    };

    const logo = state.logoUrl || PRESET_ICONS[state.presetIcon] || '';

    const newOptions = {
      width: parseInt(state.qrSize),
      height: parseInt(state.qrSize),
      data: payload,
      margin: parseInt(state.qrMargin),
      qrOptions: { errorCorrectionLevel: state.ecl },
      dotsOptions: dotsOpts,
      backgroundOptions: bgOpts,
      cornersSquareOptions: {
        type: state.cornerSquareStyle,
        color: state.colorType === 'single' ? state.fgColor : state.gradColor1
      },
      cornersDotOptions: {
        type: state.cornerDotStyle,
        color: state.colorType === 'single' ? state.fgColor : state.gradColor2
      },
      image: logo,
      imageOptions: {
        crossOrigin: "anonymous",
        margin: parseInt(state.logoMargin),
        imageSize: parseFloat(state.logoSize)
      }
    };

    qrCode.update(newOptions);

    // Update Info Badge Label
    const typeNames = {
      url: 'URL 웹 링크', text: '일반 텍스트', wifi: '와이파이 접속',
      vcard: '연락처 명함', email: '이메일 발송', phone: '전화 걸기', sms: '문자 메시지'
    };
    qrInfoText.innerHTML = `<i class="fa-solid fa-check"></i> ${typeNames[state.currentType]} QR 코드`;
  }

  // --- Event Listeners: Content Type Buttons ---
  const typeBtns = document.querySelectorAll('.type-btn');
  const inputForms = document.querySelectorAll('.input-form');

  typeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      typeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetType = btn.getAttribute('data-type');
      state.currentType = targetType;

      inputForms.forEach(form => form.classList.remove('active'));
      document.getElementById(`form-${targetType}`).classList.add('active');

      updateQRCode();
    });
  });

  // Attach live input listeners on all form fields
  document.querySelectorAll('.input-form input, .input-form textarea, .input-form select').forEach(input => {
    input.addEventListener('input', updateQRCode);
    input.addEventListener('change', updateQRCode);
  });

  // --- Event Listeners: Dot Style Picker ---
  const styleBtns = document.querySelectorAll('#dotStylePicker .style-btn');
  styleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      styleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.dotStyle = btn.getAttribute('data-style');
      updateQRCode();
    });
  });

  // Corner Selectors
  document.getElementById('cornerSquareStyle').addEventListener('change', (e) => {
    state.cornerSquareStyle = e.target.value;
    updateQRCode();
  });
  document.getElementById('cornerDotStyle').addEventListener('change', (e) => {
    state.cornerDotStyle = e.target.value;
    updateQRCode();
  });

  // --- Event Listeners: Color & Gradient Controls ---
  const colorToggleBtns = document.querySelectorAll('#colorTypeToggle .toggle-btn');
  colorToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      colorToggleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      state.colorType = btn.getAttribute('data-colortype');
      if (state.colorType === 'single') {
        document.getElementById('singleColorOptions').classList.remove('hidden');
        document.getElementById('gradientColorOptions').classList.add('hidden');
      } else {
        document.getElementById('singleColorOptions').classList.add('hidden');
        document.getElementById('gradientColorOptions').classList.remove('hidden');
      }
      updateQRCode();
    });
  });

  // Single Colors
  const fgColorInput = document.getElementById('fgColor');
  const bgColorInput = document.getElementById('bgColor');
  fgColorInput.addEventListener('input', (e) => {
    state.fgColor = e.target.value;
    document.getElementById('fgColorText').textContent = e.target.value;
    updateQRCode();
  });
  bgColorInput.addEventListener('input', (e) => {
    state.bgColor = e.target.value;
    document.getElementById('bgColorText').textContent = e.target.value;
    updateQRCode();
  });

  // Gradient Colors
  document.getElementById('gradColor1').addEventListener('input', (e) => {
    state.gradColor1 = e.target.value;
    document.getElementById('gradColor1Text').textContent = e.target.value;
    updateQRCode();
  });
  document.getElementById('gradColor2').addEventListener('input', (e) => {
    state.gradColor2 = e.target.value;
    document.getElementById('gradColor2Text').textContent = e.target.value;
    updateQRCode();
  });
  document.getElementById('gradType').addEventListener('change', (e) => {
    state.gradType = e.target.value;
    updateQRCode();
  });
  document.getElementById('gradRotation').addEventListener('input', (e) => {
    state.gradRotation = e.target.value;
    document.getElementById('gradRotVal').textContent = e.target.value;
    updateQRCode();
  });
  document.getElementById('bgTransparent').addEventListener('change', (e) => {
    state.bgTransparent = e.target.checked;
    updateQRCode();
  });

  // --- Event Listeners: Preset Icons & Custom Upload ---
  const presetBtns = document.querySelectorAll('#iconPresets .preset-icon-btn');
  const removeLogoBtn = document.getElementById('removeLogoBtn');
  const logoUploadInput = document.getElementById('logoUpload');

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      state.presetIcon = btn.getAttribute('data-icon');
      state.logoUrl = ''; // Clear uploaded custom file if preset clicked
      removeLogoBtn.classList.add('hidden');
      logoUploadInput.value = '';

      updateQRCode();
    });
  });

  logoUploadInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        state.logoUrl = event.target.result;
        state.presetIcon = 'none';
        presetBtns.forEach(b => b.classList.remove('active'));
        removeLogoBtn.classList.remove('hidden');
        showToast('로고 이미지가 성공적으로 설정되었습니다.', 'success');
        updateQRCode();
      };
      reader.readAsDataURL(file);
    }
  });

  removeLogoBtn.addEventListener('click', () => {
    state.logoUrl = '';
    state.presetIcon = 'none';
    logoUploadInput.value = '';
    removeLogoBtn.classList.add('hidden');
    document.querySelector('#iconPresets [data-icon="none"]').classList.add('active');
    updateQRCode();
  });

  document.getElementById('logoSize').addEventListener('input', (e) => {
    state.logoSize = e.target.value;
    document.getElementById('logoSizeVal').textContent = e.target.value;
    updateQRCode();
  });
  document.getElementById('logoMargin').addEventListener('input', (e) => {
    state.logoMargin = e.target.value;
    document.getElementById('logoMarginVal').textContent = e.target.value;
    updateQRCode();
  });

  // Advanced Sliders
  document.getElementById('eclSelect').addEventListener('change', (e) => {
    state.ecl = e.target.value;
    updateQRCode();
  });
  document.getElementById('qrMargin').addEventListener('input', (e) => {
    state.qrMargin = e.target.value;
    document.getElementById('qrMarginVal').textContent = e.target.value;
    updateQRCode();
  });
  document.getElementById('qrSize').addEventListener('input', (e) => {
    state.qrSize = e.target.value;
    document.getElementById('qrSizeVal').textContent = e.target.value;
    document.getElementById('qrSizeVal2').textContent = e.target.value;
    updateQRCode();
  });

  // Helper: Create a solid background composite blob for Clipboard, JPEG, and History
  async function getSolidQRBlob(extension = 'png') {
    try {
      const rawBlob = await qrCode.getRawData(extension === 'jpeg' ? 'jpeg' : 'png');
      if (!rawBlob) return null;

      return new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(rawBlob);
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');

          // Fill solid background color (default to white #ffffff or state.bgColor) to prevent black background when pasted!
          const fillColor = (state.bgTransparent && extension !== 'jpeg') 
            ? '#ffffff' 
            : (state.bgColor && state.bgColor !== 'transparent' ? state.bgColor : '#ffffff');

          ctx.fillStyle = fillColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);

          URL.revokeObjectURL(url);
          canvas.toBlob((blob) => resolve(blob), extension === 'jpeg' ? 'image/jpeg' : 'image/png');
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          resolve(rawBlob);
        };
        img.src = url;
      });
    } catch (e) {
      console.error('Error compositing QR blob:', e);
      return null;
    }
  }

  // --- Download Handlers ---
  document.getElementById('downloadPng').addEventListener('click', () => {
    qrCode.download({ extension: "png", name: `QR_Craft_${Date.now()}` });
    showToast('PNG 이미지를 다운로드 중입니다...', 'success');
  });

  document.getElementById('downloadSvg').addEventListener('click', () => {
    qrCode.download({ extension: "svg", name: `QR_Craft_${Date.now()}` });
    showToast('SVG 벡터 파일이 다운로드되었습니다.', 'success');
  });

  document.getElementById('downloadJpeg').addEventListener('click', async () => {
    const blob = await getSolidQRBlob('jpeg');
    if (blob) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `QR_Craft_${Date.now()}.jpg`;
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('JPEG 이미지 다운로드가 시작되었습니다.', 'success');
    } else {
      qrCode.download({ extension: "jpeg", name: `QR_Craft_${Date.now()}` });
    }
  });

  // Copy to Clipboard Handler (Fixes black background issue when pasted!)
  document.getElementById('copyQrBtn').addEventListener('click', async () => {
    try {
      const blob = await getSolidQRBlob('png');
      if (blob && navigator.clipboard) {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        showToast('QR 코드가 클립보드에 복사되었습니다! (검은 배경 방지 적용)', 'success');
      } else {
        showToast('이 브라우저는 클립보드 복사를 지원하지 않습니다.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('클립보드 복사에 실패하였습니다.', 'error');
    }
  });

  // --- History Management ---
  const saveHistoryBtn = document.getElementById('saveHistoryBtn');
  const historyBtn = document.getElementById('historyBtn');
  const historyDrawer = document.getElementById('historyDrawer');
  const closeHistoryBtn = document.getElementById('closeHistoryBtn');
  const historyList = document.getElementById('historyList');
  const historyBadge = document.getElementById('historyBadge');
  const clearHistoryBtn = document.getElementById('clearHistoryBtn');

  function loadHistory() {
    const saved = localStorage.getItem('qrcraft_history');
    if (saved) {
      try {
        state.history = JSON.parse(saved);
      } catch (e) {
        state.history = [];
      }
    }
    updateHistoryUI();
  }

  function saveHistoryToStorage() {
    localStorage.setItem('qrcraft_history', JSON.stringify(state.history));
    updateHistoryUI();
  }

  function updateHistoryUI() {
    historyBadge.textContent = state.history.length;
    if (state.history.length === 0) {
      historyList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-folder-open"></i>
          <p>저장된 QR 코드 히스토리가 없습니다.</p>
        </div>`;
      return;
    }

    historyList.innerHTML = state.history.map((item, idx) => `
      <div class="history-item">
        <div class="history-item-left">
          <img class="history-thumb" src="${item.thumb}" alt="QR Thumb">
          <div class="history-details">
            <span class="history-title">${escapeHtml(item.title)}</span>
            <span class="history-time">${item.date}</span>
          </div>
        </div>
        <div class="history-item-actions">
          <button class="btn btn-sm btn-secondary download-hist-btn" data-idx="${idx}" title="다운로드">
            <i class="fa-solid fa-download"></i>
          </button>
          <button class="btn btn-sm btn-tertiary delete-hist-btn" data-idx="${idx}" title="삭제">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `).join('');

    // Attach dynamic events for items
    document.querySelectorAll('.download-hist-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.currentTarget.getAttribute('data-idx');
        const item = state.history[idx];
        const a = document.createElement('a');
        a.href = item.thumb;
        a.download = `QR_History_${item.id}.png`;
        a.click();
      });
    });

    document.querySelectorAll('.delete-hist-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.currentTarget.getAttribute('data-idx');
        state.history.splice(idx, 1);
        saveHistoryToStorage();
        showToast('히스토리 항목이 삭제되었습니다.', 'info');
      });
    });
  }

  saveHistoryBtn.addEventListener('click', async () => {
    try {
      const blob = await getSolidQRBlob('png');
      if (!blob) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result;
        const payload = getPayloadData();
        const newItem = {
          id: Date.now(),
          title: payload.length > 25 ? payload.substring(0, 25) + '...' : payload,
          date: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
          thumb: dataUrl
        };
        state.history.unshift(newItem);
        if (state.history.length > 30) state.history.pop();
        saveHistoryToStorage();
        showToast('현재 QR 코드가 히스토리에 저장되었습니다.', 'success');
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error(e);
      showToast('히스토리 저장 실패', 'error');
    }
  });

  historyBtn.addEventListener('click', () => historyDrawer.classList.add('active'));
  closeHistoryBtn.addEventListener('click', () => historyDrawer.classList.remove('active'));
  historyDrawer.addEventListener('click', (e) => {
    if (e.target === historyDrawer) historyDrawer.classList.remove('active');
  });
  clearHistoryBtn.addEventListener('click', () => {
    if (confirm('저장된 전체 히스토리를 삭제하시겠습니까?')) {
      state.history = [];
      saveHistoryToStorage();
      showToast('전체 히스토리가 초기화되었습니다.', 'info');
    }
  });

  // Load history at start
  loadHistory();

  // --- Main Navigation Tabs ---
  const mainTabBtns = document.querySelectorAll('.tab-btn');
  const mainTabContents = document.querySelectorAll('.tab-content');

  mainTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      mainTabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetTab = btn.getAttribute('data-tab');
      mainTabContents.forEach(content => {
        if (content.id === `tab-${targetTab}`) {
          content.classList.add('active');
        } else {
          content.classList.remove('active');
        }
      });
    });
  });

  // --- TAB 2: Batch QR Code Generator ---
  const generateBatchBtn = document.getElementById('generateBatchBtn');
  const batchInput = document.getElementById('batchInput');
  const batchResultsList = document.getElementById('batchResultsList');
  const batchCount = document.getElementById('batchCount');
  const clearBatchBtn = document.getElementById('clearBatchBtn');

  generateBatchBtn.addEventListener('click', async () => {
    const rawText = batchInput.value.trim();
    if (!rawText) {
      showToast('생성할 데이터 목록을 입력해주세요.', 'error');
      return;
    }

    const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    if (lines.length === 0) return;

    batchResultsList.innerHTML = '';
    batchCount.textContent = lines.length;

    showToast(`${lines.length}개의 QR 코드를 대량 생성 중...`, 'info');

    for (let i = 0; i < lines.length; i++) {
      const text = lines[i];
      const card = document.createElement('div');
      card.className = 'batch-item-card';

      const tempContainer = document.createElement('div');
      tempContainer.className = 'batch-item-preview';

      // Prepare dots options (supporting single or gradient)
      let dotsOpts = { type: state.dotStyle };
      if (state.colorType === 'single') {
        dotsOpts.color = state.fgColor;
      } else {
        dotsOpts.gradient = {
          type: state.gradType,
          rotation: parseInt(state.gradRotation) * (Math.PI / 180),
          colorStops: [
            { offset: 0, color: state.gradColor1 },
            { offset: 1, color: state.gradColor2 }
          ]
        };
      }

      const itemQr = new QRCodeStyling({
        width: 300,
        height: 300,
        data: text,
        margin: 5,
        dotsOptions: dotsOpts,
        backgroundOptions: { color: state.bgColor || "#ffffff" },
        cornersSquareOptions: {
          type: state.cornerSquareStyle,
          color: state.colorType === 'single' ? state.fgColor : state.gradColor1
        },
        cornersDotOptions: {
          type: state.cornerDotStyle,
          color: state.colorType === 'single' ? state.fgColor : state.gradColor2
        }
      });

      itemQr.append(tempContainer);

      card.innerHTML = `
        <div class="batch-item-info">
          <div class="batch-item-preview-slot"></div>
          <div class="batch-item-text" title="${escapeHtml(text)}">${escapeHtml(text)}</div>
        </div>
        <button class="btn btn-sm btn-primary batch-dl-btn">
          <i class="fa-solid fa-download"></i> 다운로드
        </button>
      `;

      card.querySelector('.batch-item-preview-slot').replaceWith(tempContainer);
      batchResultsList.appendChild(card);

      card.querySelector('.batch-dl-btn').addEventListener('click', () => {
        itemQr.download({ extension: 'png', name: `Batch_QR_${i + 1}` });
      });
    }
  });

  clearBatchBtn.addEventListener('click', () => {
    batchInput.value = '';
    batchResultsList.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-list-check"></i>
        <p>목록을 입력하고 대량 생성 버튼을 눌러주세요.</p>
      </div>`;
    batchCount.textContent = '0';
  });

  // --- TAB 3: QR Code Scanner / Decoder ---
  const qrFileInput = document.getElementById('qrFileInput');
  const scanResultBox = document.getElementById('scanResultBox');
  const scanResultEmpty = document.getElementById('scanResultEmpty');
  const scanResultText = document.getElementById('scanResultText');
  const scanTypeBadge = document.getElementById('scanTypeBadge');
  const openScanUrlBtn = document.getElementById('openScanUrlBtn');
  const copyScanTextBtn = document.getElementById('copyScanTextBtn');

  qrFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0, img.width, img.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "dontInvert"
        });

        if (code) {
          scanResultEmpty.classList.add('hidden');
          scanResultBox.classList.remove('hidden');
          scanResultText.textContent = code.data;

          if (code.data.startsWith('http://') || code.data.startsWith('https://')) {
            scanTypeBadge.innerHTML = `<i class="fa-solid fa-link"></i> URL 웹 링크`;
            openScanUrlBtn.href = code.data;
            openScanUrlBtn.classList.remove('hidden');
          } else {
            scanTypeBadge.innerHTML = `<i class="fa-solid fa-font"></i> 텍스트 / 데이터`;
            openScanUrlBtn.classList.add('hidden');
          }
          showToast('QR 코드가 성공적으로 디코딩되었습니다!', 'success');
        } else {
          showToast('이미지에서 QR 코드를 인식하지 못했습니다.', 'error');
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

  copyScanTextBtn.addEventListener('click', () => {
    const text = scanResultText.textContent;
    if (text) {
      navigator.clipboard.writeText(text);
      showToast('스캔 결과 텍스트가 복사되었습니다!', 'success');
    }
  });

  // --- Theme Toggle ---
  const themeToggle = document.getElementById('themeToggle');
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    document.body.classList.toggle('dark-theme');

    const isLight = document.body.classList.contains('light-theme');
    themeToggle.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
  });

  // --- Toast Notification Helper ---
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${escapeHtml(message)}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(15px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
});
