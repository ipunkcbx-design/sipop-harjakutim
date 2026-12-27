/**
 * SIPOP daily-report PDF archive uploader.
 * Idempotent upsert by report type + report ID. PM ISP uploader remains separate.
 */
const ROOT_FOLDER_ID = '15Wy4sy9tm031qGrHjHXPN9dR_5NiTkgC';
const SECRET_PROPERTY = 'SIPOP_DAILY_UPLOAD_SECRET';
const TYPES = { FOC: 'FOC', FOT: 'FOT', IMPROVEMENT: 'IMPROVEMENT ISP' };

/**
 * Health check untuk memastikan URL Web App mengarah ke deployment ini.
 * Buka URL /exec di browser; harus menampilkan JSON SIPOP_DAILY_REPORT_UPLOADER.
 */
function doGet() {
  return json_({
    ok: true,
    service: 'SIPOP_DAILY_REPORT_UPLOADER',
    version: 9,
    timestamp: new Date().toISOString()
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const expected = PropertiesService.getScriptProperties().getProperty(SECRET_PROPERTY);
    if (!expected || !body.secret || !constantTimeEquals_(String(body.secret), expected)) {
      return json_({ ok: false, error: 'Unauthorized' });
    }
    const type = String(body.report_type || '').toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(TYPES, type)) return json_({ ok:false, error:'Invalid report_type' });
    const reportId = String(body.report_id || '').trim();
    if (!reportId) return json_({ ok:false, error:'report_id is required for duplicate-safe upload' });
    const encoded = String(body.pdf_base64 || '');
    if (!encoded || encoded.length > 18000000) return json_({ ok:false, error:'PDF payload missing or too large' });
    const bytes = Utilities.base64Decode(encoded);
    if (!bytes.length || bytes.length > 13000000) return json_({ ok:false, error:'PDF exceeds 13 MB limit' });
    const filename = safeFilename_(body.file_name);
    if (!filename.toLowerCase().endsWith('.pdf')) return json_({ok:false,error:'PDF filename required'});
    const date = parseDate_(body.tanggal_pelaksanaan);
    const year = Utilities.formatDate(date, 'Asia/Jakarta', 'yyyy');
    const month = Utilities.formatDate(date, 'Asia/Jakarta', 'MM - MMMM');

    // Serialize lookup + update/create so parallel exports cannot create duplicate PDFs.
    lock.waitLock(30000);
    try {
      const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
      const yearFolder = getOrCreateFolder_(root, year);
      const monthFolder = getOrCreateFolder_(yearFolder, month);
      const typeFolder = getOrCreateFolder_(monthFolder, TYPES[type]);
      const reportKey = type + ':' + reportId;
      const marker = 'SIPOP_REPORT_KEY=' + reportKey;
      const suppliedId = String(body.existing_drive_file_id || '').trim();
      let existingFile = null;

      // The report's saved Drive ID is the primary identity. Do not require the
      // file to remain in the current date folder: editing a report date can move
      // it to another year/month folder, but must never create a second PDF.
      if (suppliedId) {
        try {
          const candidate = DriveApp.getFileById(suppliedId);
          if (!candidate.isTrashed() && candidate.getMimeType() === MimeType.PDF) {
            existingFile = candidate;
          }
        } catch (ignored) {}
      }

      // Recover uploads whose database metadata was not saved, using the stable
      // report marker across Drive (not just the current month folder).
      if (!existingFile) {
        const safeMarker = marker.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        // DriveApp query supports fullText, not the non-indexed description field.
        // The marker is stored in the file description and is searchable via fullText.
        const matches = DriveApp.searchFiles(
          "trashed = false and mimeType = 'application/pdf' and fullText contains '" + safeMarker + "'"
        );
        if (matches.hasNext()) existingFile = matches.next();
      }

      // Last-resort recovery for older unmarked PDFs in the expected folder.
      if (!existingFile) {
        const files = typeFolder.getFiles();
        while (files.hasNext()) {
          const candidate = files.next();
          if (!candidate.isTrashed() && candidate.getMimeType() === MimeType.PDF &&
              candidate.getName() === filename) {
            existingFile = candidate;
            break;
          }
        }
      }

      const blob = Utilities.newBlob(bytes, 'application/pdf', filename);
      if (existingFile) {
        // Replace the binary content in-place: the Drive file ID and share link stay stable.
        replaceFileContent_(existingFile.getId(), blob);
        existingFile.setName(filename);
        existingFile.setDescription(marker);
        // Keep the same Drive file ID/link while moving it if report date/type
        // folder changed after technician edits.
        existingFile.moveTo(typeFolder);
        return json_({
          ok:true, duplicate:true, updated:true, uploaded:false,
          file_id:existingFile.getId(), file_name:filename, web_view_link:existingFile.getUrl(),
          folder_path:year+'/'+month+'/'+TYPES[type],
          message:'PDF laporan diperbarui pada file Drive yang sama.'
        });
      }

      const file = typeFolder.createFile(blob);
      file.setDescription(marker);
      return json_({
        ok:true, duplicate:false, updated:false, uploaded:true,
        file_id:file.getId(), file_name:file.getName(), web_view_link:file.getUrl(),
        folder_path:year+'/'+month+'/'+TYPES[type],
        message:'PDF berhasil diarsipkan sebagai file baru.'
      });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ok:false,error:String(err && err.message || err)});
  }
}

// Drive API media PATCH updates the existing file's bytes without changing its ID.
function replaceFileContent_(fileId, blob) {
  const url = 'https://www.googleapis.com/upload/drive/v3/files/' +
    encodeURIComponent(fileId) + '?uploadType=media';
  const response = UrlFetchApp.fetch(url, {
    method: 'patch',
    contentType: 'application/pdf',
    payload: blob.getBytes(),
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
  const code = response.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('Gagal memperbarui PDF Drive (HTTP ' + code + '). Pastikan izin Drive API tersedia.');
  }
}
function getOrCreateFolder_(parent,name) {
  const found=parent.getFoldersByName(name);
  return found.hasNext()?found.next():parent.createFolder(name);
}
function safeFilename_(value) {
  return String(value || 'SIPOP-REPORT.pdf').replace(/[\\/:*?"<>|\r\n]+/g,'_').slice(0,180);
}
function parseDate_(value) {
  const d=value?new Date(value):new Date();
  if (isNaN(d.getTime())) throw new Error('Invalid report date');
  return d;
}
function constantTimeEquals_(a,b) {
  if(a.length!==b.length)return false;
  let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
