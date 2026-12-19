/**
 * SIPOP - PM ISP Google Drive uploader
 *
 * Deploy as Web App:
 *   Execute as: Me (jakban.harjakutim@gmail.com)
 *   Who has access: Anyone
 *
 * Configure Script Properties:
 *   SIPOP_UPLOAD_SECRET = long random secret shared with Supabase Edge Function
 *   SIPOP_PM_ROOT_FOLDER_ID = 17JSGLupLfu-6XyMupEhkRkG_aIX5RosF
 *
 * The caller must be a trusted server-side proxy (Supabase Edge Function).
 * Do not call this endpoint directly from browser code with the secret.
 */
function doGet() {
  return json_({ ok: true, service: 'SIPOP PM ISP Drive uploader', version: 1 });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var props = PropertiesService.getScriptProperties();
    var expected = props.getProperty('SIPOP_UPLOAD_SECRET');
    var rootId = props.getProperty('SIPOP_PM_ROOT_FOLDER_ID');

    if (!expected || !rootId) throw new Error('Uploader belum dikonfigurasi di Script Properties.');
    if (!body.secret || body.secret !== expected) throw new Error('Unauthorized.');
    if (!body.pdf_base64 || !body.file_name || !body.tanggal_pelaksanaan) {
      throw new Error('pdf_base64, file_name, dan tanggal_pelaksanaan wajib diisi.');
    }

    var date = new Date(body.tanggal_pelaksanaan);
    if (isNaN(date.getTime())) throw new Error('Tanggal pelaksanaan tidak valid.');

    var yearName = String(date.getFullYear());
    var monthNames = [
      '01 - Januari', '02 - Februari', '03 - Maret', '04 - April',
      '05 - Mei', '06 - Juni', '07 - Juli', '08 - Agustus',
      '09 - September', '10 - Oktober', '11 - November', '12 - Desember'
    ];
    var root = DriveApp.getFolderById(rootId);
    var yearFolder = getOrCreateFolder_(root, yearName);
    var monthFolder = getOrCreateFolder_(yearFolder, monthNames[date.getMonth()]);

    var bytes = Utilities.base64Decode(body.pdf_base64);
    var blob = Utilities.newBlob(bytes, 'application/pdf', safeFileName_(body.file_name));
    var file = monthFolder.createFile(blob);
    file.setDescription('SIPOP PM ISP • WO: ' + (body.no_wo || '-') +
      ' • POP: ' + (body.kode_pop || body.nama_pop || '-') +
      ' • Tanggal pelaksanaan: ' + body.tanggal_pelaksanaan);

    return json_({
      ok: true,
      file_id: file.getId(),
      file_name: file.getName(),
      web_view_link: file.getUrl(),
      folder_path: 'Laporan PM ISP POP/' + yearName + '/' + monthNames[date.getMonth()]
    });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function getOrCreateFolder_(parent, name) {
  var folders = parent.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : parent.createFolder(name);
}

function safeFileName_(name) {
  var value = String(name || 'Laporan PM ISP.pdf')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\\s+/g, ' ')
    .trim();
  if (!/\\.pdf$/i.test(value)) value += '.pdf';
  return value.substring(0, 180);
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
