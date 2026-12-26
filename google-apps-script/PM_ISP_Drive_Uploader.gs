/**
 * SIPOP PM ISP PDF archive uploader.
 * Idempotent upsert keyed by PM Form BB report ID.
 * Script Properties: SIPOP_UPLOAD_SECRET, SIPOP_PM_ROOT_FOLDER_ID.
 */
function doGet() {
  return json_({ ok: true, service: 'SIPOP PM ISP Drive uploader', version: 2 });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var props = PropertiesService.getScriptProperties();
    var expected = props.getProperty('SIPOP_UPLOAD_SECRET');
    var rootId = props.getProperty('SIPOP_PM_ROOT_FOLDER_ID');
    if (!expected || !rootId) throw new Error('Uploader belum dikonfigurasi di Script Properties.');
    if (!body.secret || !constantTimeEquals_(String(body.secret), expected)) throw new Error('Unauthorized.');

    var reportId = String(body.report_id || '').trim();
    if (!reportId) throw new Error('report_id wajib diisi agar upload tidak membuat PDF ganda.');
    if (!body.pdf_base64 || String(body.pdf_base64).length > 18000000) throw new Error('PDF kosong atau melebihi batas ukuran.');
    if (!body.file_name || !body.tanggal_pelaksanaan) throw new Error('Nama file dan tanggal pelaksanaan wajib diisi.');

    var date = new Date(body.tanggal_pelaksanaan);
    if (isNaN(date.getTime())) throw new Error('Tanggal pelaksanaan tidak valid.');
    var yearName = Utilities.formatDate(date, 'Asia/Jakarta', 'yyyy');
    var monthNames = ['01 - Januari','02 - Februari','03 - Maret','04 - April','05 - Mei','06 - Juni','07 - Juli','08 - Agustus','09 - September','10 - Oktober','11 - November','12 - Desember'];
    var monthName = monthNames[Number(Utilities.formatDate(date, 'Asia/Jakarta', 'M')) - 1];
    var filename = safeFileName_(body.file_name);
    var bytes = Utilities.base64Decode(body.pdf_base64);
    if (!bytes.length || bytes.length > 13000000) throw new Error('PDF melebihi batas 13 MB.');
    var blob = Utilities.newBlob(bytes, 'application/pdf', filename);

    lock.waitLock(30000);
    try {
      var root = DriveApp.getFolderById(rootId);
      var yearFolder = getOrCreateFolder_(root, yearName);
      var monthFolder = getOrCreateFolder_(yearFolder, monthName);
      var reportKey = 'PMISP:' + reportId;
      var marker = 'SIPOP_REPORT_KEY=' + reportKey;
      var existing = null;
      var suppliedId = String(body.existing_drive_file_id || '').trim();

      if (suppliedId) {
        try {
          var candidate = DriveApp.getFileById(suppliedId);
          var parents = candidate.getParents();
          while (parents.hasNext()) {
            if (parents.next().getId() === monthFolder.getId()) { existing = candidate; break; }
          }
        } catch (ignored) {}
      }

      if (!existing) {
        var files = monthFolder.getFiles();
        while (files.hasNext()) {
          var candidate = files.next();
          var description = String(candidate.getDescription() || '');
          if (description.indexOf(marker) !== -1) { existing = candidate; break; }
        }
      }

      var description = marker + ' | SIPOP PM ISP | WO: ' + (body.no_wo || '-') +
        ' | POP: ' + (body.kode_pop || body.nama_pop || '-') +
        ' | Tanggal: ' + body.tanggal_pelaksanaan;
      if (existing) {
        replaceFileContent_(existing.getId(), blob);
        existing.setName(filename);
        existing.setDescription(description);
        return json_({ok:true,duplicate:true,updated:true,uploaded:false,file_id:existing.getId(),
          file_name:filename,web_view_link:existing.getUrl(),
          folder_path:yearName+'/'+monthName,
          message:'PDF diperbarui pada file Drive yang sama.'});
      }

      var file = monthFolder.createFile(blob);
      file.setDescription(description);
      return json_({ok:true,duplicate:false,updated:false,uploaded:true,file_id:file.getId(),
        file_name:file.getName(),web_view_link:file.getUrl(),
        folder_path:yearName+'/'+monthName,
        message:'PDF berhasil diarsipkan.'});
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ok:false,error:String(err && err.message || err)});
  }
}

function replaceFileContent_(fileId, blob) {
  var url = 'https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(fileId) + '?uploadType=media';
  var response = UrlFetchApp.fetch(url, {
    method:'patch', contentType:'application/pdf', payload:blob.getBytes(),
    headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()}, muteHttpExceptions:true
  });
  var code = response.getResponseCode();
  if (code < 200 || code >= 300) throw new Error('Gagal memperbarui PDF Drive (HTTP '+code+'). Pastikan Drive API tersedia.');
}
function getOrCreateFolder_(parent,name) {
  var folders=parent.getFoldersByName(name);
  return folders.hasNext()?folders.next():parent.createFolder(name);
}
function safeFileName_(name) {
  var value=String(name||'Laporan PM ISP.pdf').replace(/[\\/:*?"<>|\\r\\n]+/g,'_').replace(/\\s+/g,' ').trim();
  if(!/\\.pdf$/i.test(value))value+='.pdf';
  return value.substring(0,180);
}
function constantTimeEquals_(a,b) {
  if(a.length!==b.length)return false;
  var diff=0;for(var i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
