/**
 * SIOP HARJAKUTIM — Google Drive Image Bridge
 *
 * API:
 *   ?category=form_bb
 *   ?category=report_harian
 *   ?category=uji_kapasitas
 *   ?category=temuan
 *   ?action=health
 *
 * Setup:
 * 1. Isi setiap folder ID pada IMAGE_FOLDER_CONFIG.
 * 2. Pastikan akun pemilik deployment memiliki akses Viewer ke seluruh folder.
 * 3. Deploy sebagai Web App, Execute as: Me.
 * 4. Pilih akses sesuai kebijakan organisasi. Jangan publikasikan data folder
 *    yang tidak memang boleh dilihat oleh seluruh pengguna dashboard.
 *
 * Script ini hanya membaca metadata file gambar. Tidak menghapus, memindah,
 * mengubah nama, atau mengedit file Google Drive.
 */

const IMAGE_FOLDER_CONFIG = Object.freeze({
  form_bb: "1evq5jytlbJcjRKrH6kEo2peO5MwL5KqX",
  report_harian: "1eWwUJG5FBkJTcLvW5pjkpGLtd5kTiTS0",
  uji_kapasitas: "12DGp8prHKYGxbqkrBocWYuIW8p-RhQsJ",
  temuan: "1MecNUo6TeIcqBefsjm8yUqzbjyJJMRa4"
});

const IMAGE_BRIDGE_CACHE_TTL_SECONDS = 300;
const IMAGE_BRIDGE_CACHE_MAX_CHARS = 90000;
const IMAGE_BRIDGE_CATEGORIES = Object.freeze([
  "form_bb",
  "report_harian",
  "uji_kapasitas",
  "temuan"
]);

function doGet(e) {
  const params = (e && e.parameter) || {};
  const action = String(params.action || "").toLowerCase();

  if (action === "health") {
    return jsonOutput({
      ok: true,
      service: "SIOP HARJAKUTIM Drive Image Bridge",
      categories: IMAGE_BRIDGE_CATEGORIES,
      configured: IMAGE_BRIDGE_CATEGORIES.filter(function (key) {
        return Boolean(extractFolderId(IMAGE_FOLDER_CONFIG[key]));
      })
    });
  }

  const category = String(params.category || "").toLowerCase().trim();
  if (IMAGE_BRIDGE_CATEGORIES.indexOf(category) === -1) {
    return jsonOutput({
      ok: false,
      error: "Kategori tidak valid.",
      allowedCategories: IMAGE_BRIDGE_CATEGORIES
    });
  }

  try {
    const files = listFolderImages(IMAGE_FOLDER_CONFIG[category], category);
    return jsonOutput({
      ok: true,
      category: category,
      count: Object.keys(files).length,
      files: files
    });
  } catch (err) {
    return jsonOutput({
      ok: false,
      category: category,
      error: String(err && err.message ? err.message : err),
      files: {}
    });
  }
}

function extractFolderId(value) {
  if (!value) return "";
  const match = String(value).match(/[\w-]{25,}/);
  return match ? match[0] : String(value).trim();
}

function listFolderImages(folderInput, category) {
  const folderId = extractFolderId(folderInput);
  if (!folderId) {
    throw new Error("Folder ID untuk kategori " + category + " belum dikonfigurasi.");
  }

  const cache = CacheService.getScriptCache();
  const cacheKey = "drive_images_v1_" + category;
  const cached = cache.get(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (ignored) {
      cache.remove(cacheKey);
    }
  }

  const folder = DriveApp.getFolderById(folderId);
  const iterator = folder.getFiles();
  const files = {};

  while (iterator.hasNext()) {
    const file = iterator.next();
    const mimeType = file.getMimeType();
    if (!mimeType || mimeType.indexOf("image/") !== 0) continue;

    const id = file.getId();
    const name = file.getName();
    files[name] = {
      id: id,
      name: name,
      mimeType: mimeType,
      thumbnailUrl: "https://drive.google.com/thumbnail?id=" +
        encodeURIComponent(id) + "&sz=w1000",
      viewUrl: "https://drive.google.com/file/d/" +
        encodeURIComponent(id) + "/view",
      modifiedTime: file.getLastUpdated().toISOString()
    };
  }

  // CacheService has a per-value size limit. Skip caching large indexes
  // rather than failing the API response.
  const serialized = JSON.stringify(files);
  if (serialized.length <= IMAGE_BRIDGE_CACHE_MAX_CHARS) {
    try {
      cache.put(cacheKey, serialized, IMAGE_BRIDGE_CACHE_TTL_SECONDS);
    } catch (ignored) {
      // A cache miss is safe; the Drive index remains usable.
    }
  }

  return files;
}

function jsonOutput(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
