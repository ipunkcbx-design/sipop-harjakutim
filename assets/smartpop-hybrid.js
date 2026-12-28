(function () {
  'use strict';

  // SIPOP Smart POP Hybrid Pilot — additive extension only.
  // Does not modify existing telemetry, 3D shelter, Supabase queries, or other modules.
  const STYLE_ID = 'smartPopHybridPilotStyles';
  const PANEL_ID = 'smartPopHybridPilot';
  const NOTICE_ID = 'smartPopNoHardwareNotice';

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #smartPopNoHardwareNotice{display:flex;align-items:flex-start;gap:10px;margin:12px 0;padding:12px 14px;border:1px solid #fed7aa;background:#fff7ed;border-radius:14px;color:#9a3412;font-size:11px;line-height:1.5}\n      #smartPopNoHardwareNotice strong{display:block;font-size:12px;margin-bottom:2px}\n      #smartPopHybridPilot{display:grid;gap:14px;margin-top:16px;min-width:0}
      #smartPopHybridPilot .sph-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
      #smartPopHybridPilot .sph-title{font-size:17px;font-weight:850;color:#17345b;letter-spacing:-.02em}
      #smartPopHybridPilot .sph-sub{font-size:11px;color:#64748b;margin-top:4px;line-height:1.5}
      #smartPopHybridPilot .sph-mode{display:inline-flex;align-items:center;gap:6px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;border-radius:999px;padding:7px 10px;font-size:10px;font-weight:800;white-space:nowrap}
      #smartPopHybridPilot .sph-readiness{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
      #smartPopHybridPilot .sph-ready{padding:12px;border:1px solid #dbeafe;background:#f8fbff;border-radius:13px;min-width:0}
      #smartPopHybridPilot .sph-ready strong{display:block;font-size:22px;line-height:1.1;color:#1d4ed8;font-weight:900}
      #smartPopHybridPilot .sph-ready span{display:block;font-size:10px;color:#64748b;margin-top:5px;line-height:1.35}
      #smartPopHybridPilot .sph-section-label{font-size:12px;font-weight:850;color:#334155;margin-bottom:-6px}
      @media(max-width:480px){#smartPopHybridPilot .sph-readiness{grid-template-columns:repeat(2,minmax(0,1fr))}#smartPopHybridPilot .sph-ready{padding:10px}}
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
      #smartPopHybridPilot .sph-map-wrap{background:#f8fafc;border:1px solid #dbe3ee;border-radius:16px;padding:14px;display:grid;gap:10px}
      #smartPopHybridPilot .sph-map-table{width:100%;border-collapse:collapse;font-size:10px}
      #smartPopHybridPilot .sph-map-table th,#smartPopHybridPilot .sph-map-table td{padding:8px 7px;text-align:left;border-bottom:1px solid #e2e8f0;vertical-align:top}
      #smartPopHybridPilot .sph-map-table th{color:#64748b;font-size:9px;text-transform:uppercase;letter-spacing:.04em}
      #smartPopHybridPilot .sph-map-table td:first-child{font-weight:800;color:#334155}
      #smartPopHybridPilot .sph-map-note{font-size:10px;line-height:1.5;color:#64748b}
      @media(max-width:480px){#smartPopHybridPilot .sph-map-table{font-size:9px}#smartPopHybridPilot .sph-map-table th,#smartPopHybridPilot .sph-map-table td{padding:7px 4px}}
      #smartPopHybridPilot .sph-check-wrap{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:14px;display:grid;gap:12px}
      #smartPopHybridPilot .sph-check-title{font-size:13px;font-weight:850;color:#1e293b}
      #smartPopHybridPilot .sph-check-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
      #smartPopHybridPilot .sph-check{border:1px solid #e2e8f0;border-radius:12px;padding:10px;min-width:0}
      #smartPopHybridPilot .sph-check strong{display:block;font-size:11px;color:#334155}
      #smartPopHybridPilot .sph-check span{display:block;font-size:10px;line-height:1.45;color:#64748b;margin-top:4px}
      #smartPopHybridPilot .sph-check em{display:inline-block;font-style:normal;font-size:9px;font-weight:800;color:#9a3412;background:#fff7ed;border-radius:999px;padding:4px 7px;margin-top:7px}
      @media(max-width:480px){#smartPopHybridPilot .sph-check-grid{grid-template-columns:1fr}}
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
    // No physical sensors are installed at the pilot site yet. Explicitly label
    // all legacy 3D/device telemetry as demo data; never present it as live.
    const sensorBadge = document.getElementById('spSensorOnlineBadge');
    if (sensorBadge) sensorBadge.innerHTML = '<i></i> Belum ada sensor fisik • 0 aktual';
    if (!document.getElementById(NOTICE_ID)) {
      const notice = document.createElement('div');
      notice.id = NOTICE_ID;
      notice.setAttribute('role', 'note');
      notice.innerHTML = '<span aria-hidden="true">⚠</span><div><strong>TAHAP PERSIAPAN — BELUM ADA SENSOR FISIK TERPASANG</strong>Seluruh angka tegangan, arus, suhu, status perangkat, dan indikator online pada workspace 3D saat ini adalah data demo/simulasi. Belum ada telemetri aktual dari POP Kemayoran. Data demo tidak boleh digunakan untuk alarm, keputusan operasional, atau histori gangguan.</div>';
      workspace.insertAdjacentElement('beforebegin', notice);
    }
    const section = document.createElement('section');
    section.id = PANEL_ID;
    section.setAttribute('aria-label', 'Smart POP Hybrid Pilot Kemayoran');
    section.innerHTML = `
      <div class="sph-head">
        <div>
          <div class="sph-title">Integrasi Smart POP — POP_1TJP006 KEMAYORAN GI SHELTER PLN</div>
          <div class="sph-sub"><strong>POP_1TJP006</strong> • Pilot Kemayoran • tahap persiapan: belum ada sensor fisik terpasang; seluruh telemetri yang tampil masih simulasi.</div>
        </div>
        <span class="sph-mode">● TAHAP PERSIAPAN • 0 SENSOR AKTUAL</span>
      </div>
      <div class="sph-readiness" aria-label="Ringkasan kesiapan perangkat">
        <div class="sph-ready"><strong>0</strong><span>Perangkat terpasang</span></div><div class="sph-ready"><strong>8</strong><span>Kategori direncanakan</span></div><div class="sph-ready"><strong>0</strong><span>Sumber LIVE</span></div><div class="sph-ready"><strong>0</strong><span>Alarm operasional</span></div>
      </div>
      <div class="sph-section-label">Rencana perangkat monitoring</div>
      <div class="sph-grid">
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">▤</span><span class="sph-card-title">Rectifier -48V</span></div><div class="sph-value">Emerson M830B • identitas historis</div><div class="sph-note">Unit tercatat pada laporan PM lama. Port komunikasi, firmware, dan akses read-only belum diverifikasi di lokasi.</div><span class="sph-state pending">BELUM TERHUBUNG</span></article>
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">ϟ</span><span class="sph-card-title">Power AC</span></div><div class="sph-value">AC power meter 3 phase</div><div class="sph-note">Belum ada meter/sensor terpasang. Merek, model, titik ukur, dan protokol harus diidentifikasi.</div><span class="sph-state pending">MENUNGGU HARDWARE</span></article>
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">▰</span><span class="sph-card-title">Power DC -48V</span></div><div class="sph-value">DC meter / sensor terisolasi</div><div class="sph-note">Belum ada sensor DC terpasang. Seluruh nilai tegangan dan arus yang tampil di workspace lama hanya simulasi.</div><span class="sph-state demo">SIMULASI • 0 LIVE</span></article>
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">♨</span><span class="sph-card-title">Suhu Shelter</span></div><div class="sph-value">Temperature sensor RS485</div><div class="sph-note">Belum ada sensor suhu terpasang. Modbus RTU dan titik pemasangan masih perlu ditentukan.</div><span class="sph-state pending">MENUNGGU SENSOR</span></article>
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">⇄</span><span class="sph-card-title">ATS</span></div><div class="sph-value">ATS controller</div><div class="sph-note">Merek/model controller belum diketahui. Status kontak/protokol harus diverifikasi; monitoring read-only saja.</div><span class="sph-state pending">IDENTIFIKASI</span></article>
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">⚙</span><span class="sph-card-title">Genset</span></div><div class="sph-value">Controller genset</div><div class="sph-note">Data genset dari PM merupakan referensi historis, bukan status running aktual. Model controller belum diverifikasi.</div><span class="sph-state pending">IDENTIFIKASI</span></article>
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">◉</span><span class="sph-card-title">CCTV POP</span></div><div class="sph-value">Kamera lokasi POP</div><div class="sph-note">BARDI Indoor yang diuji di rumah bukan perangkat CCTV POP. Kamera di lokasi dan dukungan RTSP/ONVIF belum dikonfirmasi.</div><span class="sph-state pending">BELUM TERSEDIA</span></article>
        <article class="sph-card"><div class="sph-card-top"><span class="sph-icon">▦</span><span class="sph-card-title">Local Gateway</span></div><div class="sph-value">Industrial gateway • kandidat PUSR</div><div class="sph-note">Model dan port belum diverifikasi. Kebutuhan: Ethernet, isolated RS485, buffer lokal, dan komunikasi aman.</div><span class="sph-state pending">BELUM DIPILIH</span></article>
      </div>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">◉</span><span class="sph-card-title">CCTV Monitoring</span></div>
          <div class="sph-value">BARDI Indoor • uji awal di rumah</div>
          <div class="sph-note">Kamera masih berada di rumah untuk uji konektivitas. Belum menjadi sumber CCTV POP Kemayoran; RTSP/ONVIF perlu diverifikasi.</div>
          <span class="sph-state pending">MENUNGGU UJI RTSP</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">♨</span><span class="sph-card-title">Temperature Ruangan</span></div>
          <div class="sph-value">RS485 temperature sensor</div>
          <div class="sph-note">Belum ada sensor suhu terpasang. Integrasi RS485 Modbus RTU masih berupa rencana.</div>
          <span class="sph-state pending">MENUNGGU SENSOR</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">ϟ</span><span class="sph-card-title">Power AC</span></div>
          <div class="sph-value">AC power meter</div>
          <div class="sph-note">Belum ada meter/sensor terpasang. Rencana pembacaan tegangan, arus, frekuensi, dan daya melalui meter AC industri.</div>
          <span class="sph-state pending">MENUNGGU HARDWARE</span>
        </article>
        <article class="sph-card">
          <div class="sph-card-top"><span class="sph-icon">▰</span><span class="sph-card-title">Power -48V DC</span></div>
          <div class="sph-value">-48V DC power monitor</div>
          <div class="sph-note">Rencana meter DC terisolasi untuk tegangan dan arus. Belum ada sensor DC terpasang. Seluruh nilai pada profil lama hanya simulasi, bukan pembacaan aktual.</div>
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
      <section class="sph-map-wrap" aria-label="Pemetaan komunikasi perangkat dari PM ISP">
        <div>
          <div class="sph-check-title">Pemetaan Komunikasi Perangkat — berdasarkan PM ISP</div>
          <div class="sph-sub">Referensi awal untuk desain integrasi. Belum ada koneksi perangkat atau pembacaan register aktual.</div>
        </div>
        <table class="sph-map-table">
          <thead><tr><th>Perangkat</th><th>Jalur kandidat</th><th>Yang harus dipastikan</th></tr></thead>
          <tbody>
            <tr><td>Emerson M830B</td><td>Ethernet + SNMPv3 (prioritas monitoring); Modbus sebagai alternatif</td><td>IP, firmware, SNMP enabled, credential read-only, MIB Netsure_ESNA, atau parameter Modbus dan register map sesuai versi.</td></tr>
            <tr><td>Meter KWH 3 phase</td><td>Modbus RTU/TCP jika meter mendukung</td><td>Merek/model, foto nameplate, terminal/port, baud/parity atau IP, slave ID, CT/PT ratio, register map.</td></tr>
            <tr><td>Sensor suhu</td><td>RS485 Modbus RTU</td><td>Model probe, address, baud/parity, register suhu, offset dan satuan.</td></tr>
            <tr><td>ATS / genset</td><td>Protokol controller setelah identifikasi</td><td>Model controller, manual, port, status input; awal hanya baca status.</td></tr>
            <tr><td>Gateway</td><td>Ethernet / isolated RS485 → MQTT over TLS</td><td>Model final, buffer offline, VPN, autentikasi dan timestamp sinkron.</td></tr>
          </tbody>
        </table>
        <div class="sph-map-note"><strong>Baseline PM (bukan live):</strong> M830B mencatat 52 V dan beban 69,5 A pada 20 Okt 2026; meter energi mencatat 8.426 kWh pada laporan yang sama; suhu ruangan 26°C. Nilai ini hanya referensi historis, bukan setpoint, alarm threshold, atau pembacaan saat ini.</div>
        <div class="sph-map-note"><strong>Catatan protokol M830B:</strong> dokumentasi pabrikan menyebut dukungan SNMP v2/v3, Modbus, serta Ethernet/RS232/RS485. Pilihan protokol aktual di POP harus diverifikasi tanpa mengubah konfigurasi operasional. Tidak ada alamat register yang diasumsikan di panel ini.</div>
      </section>
      <section class="sph-check-wrap" aria-label="Checklist inspeksi lapangan POP Kemayoran">
        <div>
          <div class="sph-check-title">Checklist Survei Lapangan — POP_1TJP006</div>
          <div class="sph-sub">Daftar pemeriksaan awal. Semua item berstatus menunggu verifikasi; belum ada hasil inspeksi yang diinput.</div>
        </div>
        <div class="sph-check-grid">
          <div class="sph-check"><strong>1. Identitas lokasi & akses</strong><span>Konfirmasi kode/nama POP, alamat internal, PIC, izin akses, foto overview ruang, dan jam kunjungan.</span><em>WAJIB DIVERIFIKASI</em></div>
          <div class="sph-check"><strong>2. Meter listrik AC</strong><span>Catat merek/model, titik ukur, rentang ukur, tegangan/fasa, arus, frekuensi, protokol, baud rate, alamat Modbus, dan foto nameplate.</span><em>HANYA IDENTIFIKASI</em></div>
          <div class="sph-check"><strong>3. Sistem -48V DC</strong><span>Catat rectifier, busbar/titik ukur yang disetujui, rentang tegangan dan arus, sensor/meter terisolasi, protokol, serta foto nameplate.</span><em>JANGAN SENTUH LIVE BUS</em></div>
          <div class="sph-check"><strong>4. Suhu ruangan</strong><span>Tentukan titik pemasangan sensor, rentang suhu, jenis probe, panjang kabel, suplai, RS485 A/B, alamat perangkat, dan posisi sensor.</span><em>MENUNGGU PEMASANGAN</em></div>
          <div class="sph-check"><strong>5. ATS & genset</strong><span>Foto nameplate controller, merek/model, terminal komunikasi, manual/protokol, status kontak yang tersedia, serta konfirmasi akses read-only.</span><em>READ-ONLY AWAL</em></div>
          <div class="sph-check"><strong>6. Gateway & jaringan</strong><span>Verifikasi model gateway, port Ethernet/RS485, isolasi, catu daya, IP/VLAN, jalur VPN, broker MQTT/TLS, dan lokasi pemasangan.</span><em>KANDIDAT BELUM FINAL</em></div>
          <div class="sph-check"><strong>7. CCTV</strong><span>Identifikasi kamera yang benar-benar berada di lokasi, dukungan RTSP/ONVIF, jaringan, kredensial melalui kanal aman, dan kebijakan akses.</span><em>BARDI RUMAH BUKAN CCTV POP</em></div>
          <div class="sph-check"><strong>8. Uji komunikasi & bukti</strong><span>Catat hasil ping/jaringan, pembacaan register tanpa kontrol, timestamp, kualitas koneksi, foto instalasi, dan petugas pemeriksa.</span><em>SETELAH IZIN & VALIDASI</em></div>
        </div>
      </section>
      <div class="sph-event" role="status">
        <span class="sph-event-dot"></span>
        <div><strong>Keselamatan dan validasi</strong><span>Checklist ini hanya panduan identifikasi. Pengukuran pada panel AC, bus DC, ATS, atau genset harus dilakukan petugas berwenang dengan prosedur keselamatan setempat. Jangan mengubah wiring, register kontrol, atau mode operasi. Data simulasi tidak boleh memicu alarm operasional atau dicatat sebagai kejadian nyata.</span></div>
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
