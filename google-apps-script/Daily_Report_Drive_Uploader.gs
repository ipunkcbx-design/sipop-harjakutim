/**
 * SIPOP daily-report PDF archive uploader.
 * Deploy as a separate Apps Script Web App; do not reuse/modify PM ISP uploader.
 */
const ROOT_FOLDER_ID = '15Wy4sy9tm031qGrHjHXPN9dR_5NiTkgC';
const SECRET_PROPERTY = 'SIPOP_DAILY_UPLOAD_SECRET';
const TYPES = { FOC: 'FOC', FOT: 'FOT', IMPROVEMENT: 'IMPROVEMENT ISP' };

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const expected = PropertiesService.getScriptProperties().getProperty(SECRET_PROPERTY);
    if (!expected || !body.secret || !constantTimeEquals_(String(body.secret), expected)) {
      return json_({ ok: false, error: 'Unauthorized' });
    }
    const type = String(body.report_type || '').toUpperCase();
    if (!Object.prototype.hasOwnProperty.call(TYPES, type)) return json_({ ok:false, error:'Invalid report_type' });
    const encoded = String(body.pdf_base64 || '');
    if (!encoded || encoded.length > 18000000) return json_({ ok:false, error:'PDF payload missing or too large' });
    const bytes = Utilities.base64Decode(encoded);
    if (!bytes.length || bytes.length > 13000000) return json_({ ok:false, error:'PDF exceeds 13 MB limit' });
    const filename = safeFilename_(body.file_name);
    if (!filename.toLowerCase().endsWith('.pdf')) return json_({ok:false,error:'PDF filename required'});
    const date = parseDate_(body.tanggal_pelaksanaan);
    const year = Utilities.formatDate(date, 'Asia/Jakarta', 'yyyy');
    const month = Utilities.formatDate(date, 'Asia/Jakarta', 'MM - MMMM');
    // Lock the complete folder lookup/create + duplicate check + upload sequence.
    // This prevents concurrent requests from creating parallel month/type folders.
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      const root = DriveApp.getFolderById(ROOT_FOLDER_ID);
      const yearFolder = getOrCreateFolder_(root, year);
      const monthFolder = getOrCreateFolder_(yearFolder, month);
      const typeFolder = getOrCreateFolder_(monthFolder, TYPES[type]);
      const reportKey = type + ':' + String(body.report_id || '').trim();
      const existing = typeFolder.getFilesByName(filename);
      while (existing.hasNext()) {
        const file = existing.next();
        const description = String(file.getDescription() || '');
        if (file.getName() === filename || (reportKey !== type + ':' && description.indexOf('SIPOP_REPORT_KEY=' + reportKey) !== -1)) {
          return json_({ok:true,duplicate:true,uploaded:false,file_id:file.getId(),file_name:file.getName(),web_view_link:file.getUrl(),folder_path:year+'/'+month+'/'+TYPES[type],message:'Laporan ini sudah memiliki PDF di Drive. Upload baru dilewati.'});
        }
      }
      const blob = Utilities.newBlob(bytes, 'application/pdf', filename);
      const file = typeFolder.createFile(blob);
      if (reportKey !== type + ':') file.setDescription('SIPOP_REPORT_KEY=' + reportKey);
      return json_({ok:true,duplicate:false,uploaded:true,file_id:file.getId(),file_name:file.getName(),web_view_link:file.getUrl(),folder_path:year+'/'+month+'/'+TYPES[type]});
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ok:false,error:String(err && err.message || err)});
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
