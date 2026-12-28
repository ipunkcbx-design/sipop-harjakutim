(function () {
  'use strict';

  // SIPOP Smart POP Hybrid Pilot — additive extension only.
  // Does not modify existing telemetry, 3D shelter, Supabase queries, or other modules.
  const STYLE_ID = 'smartPopHybridPilotStyles';
  const PANEL_ID = 'smartPopHybridPilot';

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #smartPopHybridPilot{display:grid;gap:14px;margin-top:16px;min-width:0}
      #smartPopHybridPilot .sph-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
      #smartPopHybridPilot .sph-title{font-size:17px;font-weight:850;color:#17345b;letter-spacing:-.02em}
      #smartPopHybridPilot .sph-sub{font-size:11px;color:#64748b;margin-top:4px;line-height:1.5}
      #smartPopHybridPilot .sph-mode{display:inline-flex;align-items:center;gap:6px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:999px;padding:7px 10px;font-size:10px;font-weight:800;white-space:nowrap}
      #smartPopHybridPilot .sph-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      #smartPopHybridPilot .sph-card{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px;min-width:0;box-shadow:0 3px 12px rgba(15,23,42,.035)}
      #smartPopHybridPilot .sph-card-top{display:flex;align-items:center;gap:9px;margin-bottom:10px}
      #smartPopHybridPilot .sph-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:#eff6ff;color:#2563a6;font-size:17px;flex:0 0 34px}
      #smartPopHybridPilot .sph-card-title{font-size:12px;font-weight:800;color:#1e293b;line-height:1.3}
      #smartPopHybridPilot .sph-value{font-size:13px;font-weight:800;color:#334155;line-height:1.4;overflow-wrap:anywhere}
      #smartPopHybridPilot .sph-note{font-size:10px;color:#64748b;line-height:1.45;margin-top:5px}
      #smartPopHybridPilot .sph-state{display:inline-flex;margin-top:9px;border-radius:999px;padding:5px 8px;font-size:9px;font-weight:850;letter-spacing:.02em;background:#f1f5f9;color:#475569}
      #smartPopHybridPilot .sph-state.pending{background:#fff7ed;color:#c2410c}
      #smartPopHybridPilot .sph-state.demo{background:#eff6ff;color:#1d4ed8}
      #smartPopHybridPilot .sph-event{display:flex;align-items:flex-start;gap:10px;padding:12px 14px;background:#fff;border:1px solid #e2e8f0;border-radius:14px}
      #smartPopHybridPilot .sph-event-dot{width:8px;height:8px;border-radius:50%;background:#94a3b8;margin-top:4px;flex:0 0 8px}
      #smartPopHybridPilot .sph-event strong{display:block;font-size:11px;color:#334155}
      #smartPopHybridPilot .sph-event span{display:block;font-size:10px;color:#64748b;margin-top:3px;line-height:1.45}
      @media(max-width:767px){#smartPopHybridPilot .sph-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#smartPopHybridPilot .sph-card{padding:11px;border-radius:14px}#smartPopHybridPilot .sph-title{font-size:15px}}
      @media(max-width:380px){#smartPopHybridPilot .sph-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);
  }

  function render() {
    const view = document.getElementById('view-smartpop');
    const workspace = view && view.querySelector('.smartpop-workspace');
    if (!view || !workspace || document.getElementById(PANEL_ID)) return false;

    addStyles();
    // Existing 8/8 badge and profile telemetry are demonstration data until a live
    // device feed is validated; prevent the legacy demo state looking live.
    const sensorBadge = document.getElementById('spSensorOnlineBadge');
    if (sensorBadge) sensorBadge.innerHTML = '<i></i> Profil simulasi • 8 perangkat';
    const section = document.createElement('section');
    section.id = PANEL_ID;
    section.setAttribute('aria-label', 'Smart POP Hybrid Pilot Kemayoran');
    section.innerHTML = `
      <div class="sph-head">
        <div>
          <div class="sph-title">Integrasi Smart POP — POP Shelter Kemayoran</div>
          <div class="sph-sub"><strong>POP-KMY-001</strong> • Pilot Kemayoran • mode hybrid: telemetri aktual untuk perangkat terhubung, simulasi berlabel untuk perangkat yang belum tersedia.</div>
        </div>
        <span class="sph-mode">● MODE HYBRID</span>
      </div>
      <div class="sph-grid">
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">◉</span><span class="sph-card-title">CCTV Monitoring</span></div>
          <div class="sph-value">BARDI Indoor • uji awal di rumah</div>
          <div class="sph-note">Kamera masih berada di rumah untuk uji konektivitas. Belum menjadi sumber CCTV POP Kemayoran; RTSP/ONVIF perlu diverifikasi.</div>
          <span class="sph-state pending">MENUNGGU UJI RTSP</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">♨</span><span class="sph-card-title">Temperature Ruangan</span></div>
          <div class="sph-value">RS485 temperature sensor</div>
          <div class="sph-note">Rencana sensor suhu ruangan via RS485. Nilai profil lama hanya simulasi sampai sensor terpasang.</div>
          <span class="sph-state pending">MENUNGGU SENSOR</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">ϟ</span><span class="sph-card-title">Power AC</span></div>
          <div class="sph-value">AC power meter</div>
          <div class="sph-note">Rencana pembacaan tegangan, arus, frekuensi, dan daya melalui meter AC industri; belum ada data aktual.</div>
          <span class="sph-state pending">MENUNGGU HARDWARE</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">▰</span><span class="sph-card-title">Power -48V DC</span></div>
          <div class="sph-value">-48V DC power monitor</div>
          <div class="sph-note">Rencana meter DC terisolasi untuk tegangan dan arus. Nilai dari profil lama diberi label simulasi sampai meter tervalidasi.</div>
          <span class="sph-state demo">SIMULASI • BELUM TERVERIFIKASI</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">⇄</span><span class="sph-card-title">ATS / Genset SCADA</span></div>
          <div class="sph-value">ATS / Genset controller</div>
          <div class="sph-note">Merek/model controller belum diketahui. Integrasi Modbus atau dry contact ditentukan setelah inspeksi; tahap awal read-only.</div>
          <span class="sph-state pending">MENUNGGU IDENTIFIKASI</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">▦</span><span class="sph-card-title">Local Gateway</span></div>
          <div class="sph-value">Industrial gateway • kandidat PUSR</div>
          <div class="sph-note">Kandidat gateway PUSR perlu verifikasi model dan port. Target: Ethernet, RS485 terisolasi, MQTT/TLS, buffer lokal, dan VPN.</div>
          <span class="sph-state pending">BELUM DIPILIH</span>
        </article>
      </div>
      <div class="sph-event" role="status">
        <span class="sph-event-dot"></span>
        <div><strong>Pemisahan data aktual dan simulasi</strong><span>Sumber aktual dan simulasi harus dibedakan pada kartu, histori, dan alarm. Nilai simulasi tidak boleh memicu alarm operasional atau dicatat sebagai kejadian nyata.</span></div>
      </div>
    `;
    workspace.insertAdjacentElement('afterend', section);
    return true;
  }

  function boot() {
    if (render()) return;
    const observer = new MutationObserver(() => {
      if (render()) observer.disconnect();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.setTimeout(() => observer.disconnect(), 15000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
