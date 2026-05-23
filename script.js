/* ═══════════════════════════════════════════════════════════
   SIBIRO — Main JavaScript
   Interactions, Chat Engine, Animations, AOS
═══════════════════════════════════════════════════════════ */

'use strict';

/* ─── State ─── */
let isSidebarOpen = true;
let isTyping = false;
let voiceActive = false;
let messageHistory = [];

/* ═══════════════════════════════════════
   INIT
═══════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initAOS();
  initNavbar();
  initCardHoverEffect();
  startProcessingAnimation();
  autoSetActivePage();
});

/* ═══════════════════════════════════════
   NAVBAR
═══════════════════════════════════════ */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveNavLink();
  });

  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });
}

function updateActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const scrollY = window.scrollY + 100;

  sections.forEach(section => {
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;
    const id = section.getAttribute('id');

    if (scrollY >= top && scrollY < bottom) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${id}`) {
          link.classList.add('active');
        }
      });
    }
  });
}

function autoSetActivePage() {
  updateActiveNavLink();
}

function toggleMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  menu.classList.toggle('open');
}

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) {
    const offset = 80;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }
}

/* ═══════════════════════════════════════
   AOS (Animate On Scroll) — Custom
═══════════════════════════════════════ */
function initAOS() {
  const elements = document.querySelectorAll('[data-aos]');
  const delayMap = {};

  elements.forEach(el => {
    const delay = el.getAttribute('data-aos-delay') || 0;
    delayMap[el] = parseInt(delay);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.getAttribute('data-aos-delay') || 0);
        setTimeout(() => {
          el.classList.add('aos-animate');
        }, delay);
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ═══════════════════════════════════════
   CARD HOVER GLOW EFFECT
═══════════════════════════════════════ */
function initCardHoverEffect() {
  document.querySelectorAll('.feature-card, .indexed-doc-item').forEach(card => {
    card.classList.add('premium-card');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  });
}

/* ═══════════════════════════════════════
   CHAT: SIDEBAR
═══════════════════════════════════════ */
function toggleSidebar() {
  const sidebar = document.querySelector('.chat-sidebar');
  const isMobile = window.innerWidth <= 768;

  if (isMobile) {
    sidebar.classList.toggle('open');
    // Create/remove overlay
    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay';
      overlay.onclick = toggleSidebar;
      document.querySelector('.chat-app').appendChild(overlay);
    }
    overlay.classList.toggle('show');
  } else {
    isSidebarOpen = !isSidebarOpen;
    sidebar.style.display = isSidebarOpen ? 'flex' : 'none';
  }
}

/* ═══════════════════════════════════════
   CHAT: SHOW SECTION
═══════════════════════════════════════ */
function showChat() {
  scrollToSection('chat');
  setTimeout(() => {
    const input = document.getElementById('chatInput');
    if (input) input.focus();
  }, 600);
}

/* ═══════════════════════════════════════
   CHAT: SEND MESSAGE
═══════════════════════════════════════ */
function sendMessage() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text || isTyping) return;

  // Clear input
  input.value = '';
  input.style.height = 'auto';

  // Hide quick replies
  const qr = document.getElementById('quickReplies');
  if (qr) {
    qr.style.opacity = '0';
    qr.style.transform = 'translateY(-8px)';
    setTimeout(() => { qr.style.display = 'none'; }, 300);
  }

  // Add user message
  appendUserMessage(text);

  // Show bot typing
  const typingEl = appendTypingIndicator();

  // Generate response
  setTimeout(() => {
    typingEl.remove();
    const response = generateBotResponse(text);
    appendBotMessage(response);
    isTyping = false;
  }, 1400 + Math.random() * 800);

  isTyping = true;
}

function sendQuickReply(text) {
  const input = document.getElementById('chatInput');
  input.value = text;
  sendMessage();
}

function quickAsk(topic) {
  showChat();
  setTimeout(() => {
    sendQuickReply(`Jelaskan tentang ${topic}`);
  }, 700);
}

function handleKeyDown(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

/* ═══════════════════════════════════════
   CHAT: MESSAGE RENDERING
═══════════════════════════════════════ */
function appendUserMessage(text) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'message user-message';
  div.innerHTML = `
    <div class="user-avatar-chat">KP</div>
    <div class="message-content">
      <div class="message-bubble user-bubble">
        <p class="message-text">${escapeHtml(text)}</p>
      </div>
      <span class="message-time">${getTime()}</span>
    </div>
  `;
  container.appendChild(div);
  scrollToBottom(container);
}

function appendBotMessage(htmlContent) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'message bot-message';
  div.innerHTML = `
    <div class="bot-avatar">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#00D68F" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="message-content">
      <div class="message-bubble bot-bubble">
        ${htmlContent}
      </div>
      <span class="message-time">${getTime()}</span>
    </div>
  `;
  container.appendChild(div);
  scrollToBottom(container);
}

function appendTypingIndicator() {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'message bot-message';
  div.id = 'typingMsg';
  div.innerHTML = `
    <div class="bot-avatar">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#00D68F" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="message-content">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  container.appendChild(div);
  scrollToBottom(container);
  return div;
}

function scrollToBottom(container) {
  setTimeout(() => {
    container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
  }, 50);
}

/* ═══════════════════════════════════════
   CHAT: BOT RESPONSE ENGINE
═══════════════════════════════════════ */
const responses = {
  pmw: {
    keywords: ['pmw', 'skema pmw', 'ganti skema', 'wirausaha', 'program mahasiswa wirausaha'],
    html: `
      <p class="message-text">Tenang, prosesnya sebenarnya cukup <strong>3 langkah saja</strong> 😊</p>
      <div class="step-list" style="margin: 12px 0;">
        <div class="step-list-item">
          <div class="step-num">1</div>
          <div class="step-text">Hubungi <strong>dosen pembimbing</strong> terlebih dahulu untuk meminta persetujuan perubahan skema usaha.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">2</div>
          <div class="step-text">Isi <strong>Form Perubahan Skema PMW</strong> melalui portal resmi kampus: <span class="inline-link">bit.ly/form-pmw-upn</span></div>
        </div>
        <div class="step-list-item">
          <div class="step-num">3</div>
          <div class="step-text">Cetak formulir yang sudah diisi lalu <strong>serahkan ke admin fakultas</strong> beserta proposal revisi usaha.</div>
        </div>
      </div>
      <div class="source-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="2"/><polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="2"/></svg>
        📌 Panduan PMW UPN Veteran Jawa Timur — Bab 4 Pasal 2
      </div>
      <div class="followup-list" style="margin-top: 14px;">
        <div class="followup-item" onclick="sendQuickReply('Contoh revisi proposal PMW')">Contoh revisi proposal</div>
        <div class="followup-item" onclick="sendQuickReply('Format berkas PMW')">Format berkas yang diperlukan</div>
        <div class="followup-item" onclick="sendQuickReply('Deadline PMW')">Deadline pengumpulan</div>
        <div class="followup-item" onclick="sendQuickReply('Alur ACC dosen PMW')">Alur ACC dosen</div>
      </div>
    `
  },
  beasiswa: {
    keywords: ['beasiswa', 'kip', 'bidikmisi', 'beasiswa kampus', 'syarat beasiswa', 'daftar beasiswa'],
    html: `
      <p class="message-text">Hei! Beasiswa di UPN Veteran Jawa Timur ada beberapa jenis nih. Ini rangkumannya 🎓</p>
      <div class="step-list" style="margin: 12px 0;">
        <div class="step-list-item">
          <div class="step-num">1</div>
          <div class="step-text"><strong>KIP Kuliah</strong> — Untuk mahasiswa kurang mampu. Persyaratan: IPK min. 2.50, surat keterangan tidak mampu, dan kartu KIP.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">2</div>
          <div class="step-text"><strong>Beasiswa Prestasi</strong> — Untuk mahasiswa berprestasi. Persyaratan: IPK min. 3.25, aktif kegiatan akademik/non-akademik.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">3</div>
          <div class="step-text"><strong>Beasiswa Perusahaan Mitra</strong> — Daftar sesuai jadwal yang diumumkan via email mahasiswa UPN.</div>
        </div>
      </div>
      <div class="source-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="2"/><polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="2"/></svg>
        📌 Panduan Beasiswa UPN Veteran Jawa Timur 2024 — Bab 2
      </div>
      <div class="followup-list" style="margin-top: 14px;">
        <div class="followup-item" onclick="sendQuickReply('Cara daftar KIP Kuliah')">Cara daftar KIP Kuliah</div>
        <div class="followup-item" onclick="sendQuickReply('Berkas beasiswa prestasi')">Berkas yang dibutuhkan</div>
        <div class="followup-item" onclick="sendQuickReply('Jadwal beasiswa 2024')">Jadwal pendaftaran</div>
      </div>
    `
  },
  krs: {
    keywords: ['krs', 'sks', 'pengisian krs', 'ambil mata kuliah', 'kredit semester', 'semester'],
    html: `
      <p class="message-text">Oke, soal KRS gampang banget! Ini langkahnya 📚</p>
      <div class="step-list" style="margin: 12px 0;">
        <div class="step-list-item">
          <div class="step-num">1</div>
          <div class="step-text">Login ke <strong>SIA (Sistem Informasi Akademik)</strong> UPN: sia.upnjatim.ac.id menggunakan NIM dan password kamu.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">2</div>
          <div class="step-text">Pilih menu <strong>"Pengisian KRS"</strong> → pilih mata kuliah yang ingin diambil. Maksimum SKS tergantung IPK semester lalu.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">3</div>
          <div class="step-text"><strong>Konsultasikan dengan dosen wali</strong> dan minta persetujuan (approval) melalui sistem yang sama.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">4</div>
          <div class="step-text">Cetak KRS yang sudah disetujui sebagai bukti pengisian resmi.</div>
        </div>
      </div>
      <div class="source-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="2"/><polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="2"/></svg>
        📌 SOP Akademik UPN — Prosedur Pengisian KRS Hal. 14
      </div>
      <div class="followup-list" style="margin-top: 14px;">
        <div class="followup-item" onclick="sendQuickReply('Batas SKS per semester')">Berapa maksimum SKS?</div>
        <div class="followup-item" onclick="sendQuickReply('Jadwal pengisian KRS')">Jadwal pengisian KRS</div>
      </div>
    `
  },
  mbkm: {
    keywords: ['mbkm', 'magang', 'merdeka belajar', 'kampus merdeka', 'magang mbkm', 'magang bersertifikat'],
    html: `
      <p class="message-text">MBKM (Merdeka Belajar Kampus Merdeka) itu programnya seru banget! 🌐 Ini alur daftarnya:</p>
      <div class="step-list" style="margin: 12px 0;">
        <div class="step-list-item">
          <div class="step-num">1</div>
          <div class="step-text">Daftar di portal resmi: <strong>kampusmerdeka.kemdikbud.go.id</strong> menggunakan akun email mahasiswa UPN.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">2</div>
          <div class="step-text">Pilih program sesuai minat: Magang Bersertifikat, Studi Independen, KKN Tematik, dll.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">3</div>
          <div class="step-text">Lapor ke <strong>koordinator prodi</strong> dan lengkapi berkas konversi SKS sesuai ketentuan UPN.</div>
        </div>
      </div>
      <div class="source-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="2"/><polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="2"/></svg>
        📌 SK Rektor UPN No. 123/2024 tentang MBKM — Pasal 5
      </div>
    `
  },
  izin: {
    keywords: ['izin kegiatan', 'perizinan', 'bem', 'izin acara', 'event kampus', 'surat izin'],
    html: `
      <p class="message-text">Mau bikin event atau kegiatan? Ini alur perizinannya ya 📋</p>
      <div class="step-list" style="margin: 12px 0;">
        <div class="step-list-item">
          <div class="step-num">1</div>
          <div class="step-text">Buat <strong>proposal kegiatan</strong> sesuai format yang ada di BEM/BLM kampus.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">2</div>
          <div class="step-text">Ajukan ke <strong>Wakil Dekan III</strong> bidang kemahasiswaan minimal <strong>14 hari sebelum acara</strong>.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">3</div>
          <div class="step-text">Setelah acc, koordinasikan dengan <strong>Bagian Umum</strong> untuk peminjaman fasilitas kampus.</div>
        </div>
        <div class="step-list-item">
          <div class="step-num">4</div>
          <div class="step-text">Serahkan <strong>Laporan Kegiatan</strong> maksimal 7 hari setelah acara selesai.</div>
        </div>
      </div>
      <div class="source-badge">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="2"/><polyline points="14 2 14 8 20 8" stroke="currentColor" stroke-width="2"/></svg>
        📌 SOP Perizinan BEM UPN — Bab 3 Prosedur
      </div>
    `
  },
  default: {
    html: `
      <p class="message-text">Hmm, pertanyaan yang menarik! Aku sedang mencari informasi terkait dari dokumen resmi kampus... 🔍</p>
      <p class="message-text" style="margin-top: 8px;">Untuk saat ini, coba tanyakan hal yang lebih spesifik seperti:</p>
      <div class="followup-list" style="margin-top: 12px;">
        <div class="followup-item" onclick="sendQuickReply('Syarat Beasiswa KIP')">Syarat beasiswa</div>
        <div class="followup-item" onclick="sendQuickReply('Cara ganti skema PMW')">Cara ganti skema PMW</div>
        <div class="followup-item" onclick="sendQuickReply('Cara isi KRS semester baru')">Pengisian KRS</div>
        <div class="followup-item" onclick="sendQuickReply('Alur magang MBKM')">Alur MBKM/magang</div>
      </div>
      <p class="message-text" style="margin-top: 12px; font-size: 0.8125rem; color: var(--gray-600);">Atau kamu bisa langsung tanya dengan bahasa santai — aku siap bantu! 😊</p>
    `
  }
};

function generateBotResponse(input) {
  const lower = input.toLowerCase();

  for (const [key, val] of Object.entries(responses)) {
    if (key === 'default') continue;
    if (val.keywords && val.keywords.some(kw => lower.includes(kw))) {
      return val.html;
    }
  }

  return responses.default.html;
}

/* ═══════════════════════════════════════
   CHAT: LOAD CONVERSATION PRESETS
═══════════════════════════════════════ */
function loadConversation(type) {
  // Highlight active sidebar item
  document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
  event.currentTarget?.classList.add('active');

  // On mobile: close sidebar
  if (window.innerWidth <= 768) toggleSidebar();

  resetChat(false);

  const presets = {
    pmw: 'Cara ganti skema PMW gimana? Buku panduannya susah dipahami.',
    beasiswa: 'Apa syarat daftar beasiswa KIP di UPN?',
    krs: 'Gimana cara isi KRS semester depan?'
  };

  if (presets[type]) {
    setTimeout(() => {
      appendUserMessage(presets[type]);
      const typing = appendTypingIndicator();
      setTimeout(() => {
        typing.remove();
        appendBotMessage(responses[type]?.html || responses.default.html);
      }, 1600);
    }, 300);
  }
}

function resetChat(showGreeting = true) {
  const container = document.getElementById('chatMessages');
  container.innerHTML = '';

  if (showGreeting) {
    const welcomeDiv = document.createElement('div');
    welcomeDiv.className = 'message bot-message';
    welcomeDiv.id = 'welcomeMsg';
    welcomeDiv.innerHTML = `
      <div class="bot-avatar">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#00D68F" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="message-content">
        <div class="message-bubble bot-bubble">
          <p class="message-text">Halo 👋 Aku <strong>SIBIRO</strong>.</p>
          <p class="message-text">Asisten birokrasi pintar UPN Veteran Jawa Timur.</p>
          <p class="message-text">Ada aturan kampus, syarat beasiswa, atau administrasi yang bikin kamu pusing hari ini? 😊</p>
        </div>
        <div class="quick-replies" id="quickReplies">
          <button class="quick-reply-btn" onclick="sendQuickReply('Syarat Beasiswa')">🎓 Syarat Beasiswa</button>
          <button class="quick-reply-btn" onclick="sendQuickReply('PMW')">💼 PMW</button>
          <button class="quick-reply-btn" onclick="sendQuickReply('Izin Kegiatan')">📋 Izin Kegiatan</button>
          <button class="quick-reply-btn" onclick="sendQuickReply('Magang MBKM')">🌐 Magang MBKM</button>
          <button class="quick-reply-btn" onclick="sendQuickReply('SKS & KRS')">📚 SKS & KRS</button>
        </div>
        <span class="message-time">Sekarang</span>
      </div>
    `;
    container.appendChild(welcomeDiv);
  }
}

/* ═══════════════════════════════════════
   VOICE INPUT
═══════════════════════════════════════ */
function toggleVoice() {
  voiceActive = !voiceActive;
  const btn = document.getElementById('voiceBtn');

  if (voiceActive) {
    btn.classList.add('voice-active');
    showToast('🎙️ Mendengarkan...', 'success');

    // Simulate voice input after 2 seconds
    setTimeout(() => {
      if (voiceActive) {
        voiceActive = false;
        btn.classList.remove('voice-active');
        const sampleVoice = 'Cara daftar beasiswa di UPN gimana?';
        const input = document.getElementById('chatInput');
        input.value = sampleVoice;
        autoResize(input);
        showToast('✓ Suara dikenali', 'success');
      }
    }, 2000);
  } else {
    btn.classList.remove('voice-active');
  }
}

/* ═══════════════════════════════════════
   ATTACHMENT HANDLING
═══════════════════════════════════════ */
function handleAttachment() {
  showToast('📎 Fitur upload dokumen segera hadir!', 'success');
}

/* ═══════════════════════════════════════
   FILE UPLOAD (DOCUMENT SYSTEM)
═══════════════════════════════════════ */
function handleDragOver(e) {
  e.preventDefault();
  document.getElementById('uploadZone').classList.add('drag-over');
}

function handleDragLeave(e) {
  document.getElementById('uploadZone').classList.remove('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  document.getElementById('uploadZone').classList.remove('drag-over');
  const files = e.dataTransfer.files;
  if (files.length) simulateProcessing(files[0].name);
}

function handleFileUpload(e) {
  const file = e.target.files[0];
  if (file) simulateProcessing(file.name);
}

function simulateProcessing(filename) {
  showToast(`📄 Memproses: ${filename}`, 'success');
  const steps = ['step1', 'step2', 'step3', 'step4'];
  const fills = [100, 78, 55, 0];

  // Reset
  steps.forEach((id, i) => {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('active');
      const fill = el.querySelector('.process-fill');
      if (fill) fill.style.width = '0%';
    }
  });

  // Animate steps
  steps.forEach((id, i) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add('active');
        const fill = el.querySelector('.process-fill');
        if (fill) {
          setTimeout(() => { fill.style.width = '100%'; }, 100);
        }
      }
    }, i * 900);
  });

  // Show completion
  setTimeout(() => {
    showToast(`✅ ${filename} berhasil diindeks AI!`, 'success');
  }, steps.length * 900 + 300);
}

function startProcessingAnimation() {
  const steps = ['step1', 'step2', 'step3', 'step4'];
  let current = 0;

  function nextStep() {
    steps.forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.toggle('active', i === current);
        const fill = el.querySelector('.process-fill');
        if (fill) {
          fill.style.width = i < current ? '100%' : i === current ? '60%' : '0%';
        }
      }
    });
    current = (current + 1) % steps.length;
  }

  // Initial state
  const step1 = document.getElementById('step1');
  if (step1) {
    step1.classList.add('active');
    const fill = step1.querySelector('.process-fill');
    if (fill) fill.style.width = '100%';
  }

  setInterval(nextStep, 2000);
}

/* ═══════════════════════════════════════
   TOAST NOTIFICATION
═══════════════════════════════════════ */
function showToast(message, type = 'default') {
  // Remove existing toast
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add('show');
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

/* ═══════════════════════════════════════
   UTILS
═══════════════════════════════════════ */
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTime() {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

/* ═══════════════════════════════════════
   INTERSECTION OBSERVER — Stats counter
═══════════════════════════════════════ */
function initCounters() {
  const counters = document.querySelectorAll('.stat-number, .doc-stat-num');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const text = el.textContent;
        const num = parseFloat(text.replace(/[^0-9.]/g, ''));
        if (!isNaN(num) && num > 0) {
          animateCounter(el, num, text);
        }
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
}

function animateCounter(el, target, originalText) {
  const prefix = originalText.replace(/[\d.]+.*/, '');
  const suffix = originalText.replace(/^[^0-9]*[\d.]+/, '');
  const duration = 1200;
  const startTime = performance.now();
  const isDecimal = target % 1 !== 0;

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = eased * target;

    el.textContent = `${prefix}${isDecimal ? current.toFixed(1) : Math.floor(current)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// Init counters after DOM loaded
setTimeout(initCounters, 500);
