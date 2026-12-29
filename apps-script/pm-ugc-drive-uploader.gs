/**
 * SIPOP PM UGC Google Drive uploader
 *
 * Deploy as Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 * Set Script Properties:
 *   SIPOP_UGC_ROOT_FOLDER_ID = 1mRAwkN_fs0RaYI7JwDPXTmejBqIUxvrq
 *   SIPOP_UGC_UPLOAD_SECRET = a long random secret shared with SIPOP
 *
 * POST JSON:
 * {secret, projectName, dailyUpdateId, revisionToken, date, fileName, pdfBase64}
 *
 * One project folder is created under the root. One PDF per daily update:
 * same dailyUpdateId updates the existing file instead of duplicating it.
 */
const ROOT_FOLDER_PROPERTY = 'SIPOP_UGC_ROOT_FOLDER_ID';
const SECRET_PROPERTY = 'SIPOP_UGC_UPLOAD_SECRET';

function doGet() {
  return json_({ ok: true, service: 'SIPOP PM UGC Drive uploader', version: 1 });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty(SECRET_PROPERTY);
    const rootId = props.getProperty(ROOT_FOLDER_PROPERTY);
    if (!secret || !rootId) throw new Error('Uploader belum dikonfigurasi di Script Properties.');
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!body.secret || body.secret !== secret) throw new Error('Unauthorized');
    ['projectName','dailyUpdateId','date','fileName','pdfBase64'].forEach(k => {
      if (!String(body[k] || '').trim()) throw new Error('Field wajib kosong: ' + k);
    });

    const root = DriveApp.getFolderById(rootId);
    const projectName = safeName_(body.projectName);
    const projectFolder = getOrCreateFolder_(root, projectName);
    const fileName = safeName_(body.fileName);
    const bytes = Utilities.base64Decode(body.pdfBase64);
    const blob = Utilities.newBlob(bytes, 'application/pdf', fileName);

    // Immutable archive: each export revision receives its own token and file.
    // A retry with the same revisionToken returns the existing file, never overwrites it.
    const revisionToken = String(body.revisionToken || '').trim();
    if (!revisionToken) throw new Error('Field wajib kosong: revisionToken');
    const propsKey = 'UGC_REV_' + revisionToken.replace(/[^a-zA-Z0-9_-]/g, '_');
    const savedFileId = props.getProperty(propsKey);
    if (savedFileId) {
      try {
        const existing = DriveApp.getFileById(savedFileId);
        return json_({ ok: true, fileId: existing.getId(), fileUrl: existing.getUrl(),
          folderId: projectFolder.getId(), folderUrl: projectFolder.getUrl(),
          fileName: existing.getName(), action: 'already_archived' });
      } catch (_) {
        // A missing prior file permits a fresh create for the same token.
      }
    }

    const file = projectFolder.createFile(blob);
    file.setName(fileName);
    props.setProperty(propsKey, file.getId());
    return json_({ ok: true, fileId: file.getId(), fileUrl: file.getUrl(),
      folderId: projectFolder.getId(), folderUrl: projectFolder.getUrl(),
      fileName: fileName, action: savedFileId ? 'updated_or_created' : 'created' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function getOrCreateFolder_(parent, name) {
  const folders = parent.getFoldersByName(name);
  return folders.hasNext() ? folders.next() : parent.createFolder(name);
}
function safeName_(value) {
  return String(value || '').replace(/[\\/:*?"<>|#%{}~&]/g, '-').replace(/\\s+/g, ' ').trim().slice(0, 150) || 'Project UGC';
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
