import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const gasUrl = Deno.env.get("SIPOP_DAILY_GAS_WEBAPP_URL");
    const gasSecret = Deno.env.get("SIPOP_DAILY_UPLOAD_SECRET");
    if (!url || !anon || !service || !gasUrl || !gasSecret) {
      return reply({ error: "Daily Drive uploader belum dikonfigurasi oleh Admin." }, 503);
    }
    const authHeader = req.headers.get("Authorization") || "";
    if (!authHeader.startsWith("Bearer ")) return reply({ error: "Sesi login tidak ditemukan." }, 401);
    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } });
    const { data: userData, error: userError } = await userClient.auth.getUser();
    const user = userData?.user;
    if (userError || !user?.email) return reply({ error: "Sesi login tidak valid." }, 401);
    const email = user.email.toLowerCase();
    const admin = createClient(url, service, { auth: { persistSession: false } });
    const { data: access, error: accessError } = await admin.from("sipop_user_access")
      .select("role,is_active").eq("email", email).eq("is_active", true).maybeSingle();
    if (accessError) throw accessError;
    const role = String(access?.role || "").toLowerCase();
    if (!access || !["admin", "technician"].includes(role)) return reply({ error: "Akses hanya untuk Admin atau Teknisi aktif." }, 403);

    const body = await req.json();
    const type = String(body.report_type || "").toUpperCase();
    const tableMap: Record<string,string> = { FOC:"trx_gangguan_foc", FOT:"trx_gangguan_fot", IMPROVEMENT:"trx_improvement_isp" };
    const table = tableMap[type];
    const reportId = String(body.report_id || "").trim();
    const base64 = String(body.pdf_base64 || "");
    if (!table || !reportId) return reply({ error: "Jenis atau ID laporan tidak valid." }, 400);
    if (!base64 || base64.length > 18000000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return reply({ error: "Data PDF kosong atau melebihi batas 13 MB." }, 413);
    const { data: report, error: reportError } = await admin.from(table).select("*").eq("id", reportId).maybeSingle();
    if (reportError) throw reportError;
    if (!report) return reply({ error: "Data laporan tidak ditemukan." }, 404);
    if (role !== "admin" && String(report.created_by || "").toLowerCase() !== email) {
      return reply({ error: "Teknisi hanya dapat mengarsipkan laporan yang dibuat oleh akunnya sendiri." }, 403);
    }
    const rawDate = type === "IMPROVEMENT" ? report.tanggal_pelaksanaan : report.reported_at;
    const date = rawDate || new Date().toISOString();
    const slug = (v: unknown) => String(v || "").normalize("NFKC").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60).toUpperCase();
    let filename = "";
    if (type === "FOC") filename = "FOC_" + (slug(report.incident_no)||"TANPA-INSIDEN") + "_" + date.slice(0,10) + "_" + (slug(report.pop_name)||"POP") + ".pdf";
    if (type === "FOT") filename = "FOT_" + (slug(report.incident_no)||"TANPA-INSIDEN") + "_" + date.slice(0,10) + "_" + (slug(report.pop_name)||"POP") + ".pdf";
    if (type === "IMPROVEMENT") filename = "IMPROVEMENT_" + date.slice(0,10) + "_" + (slug(report.nama_pop)||"POP") + ".pdf";
    const noWo = report.no_wo || report.incident_no || report.report_code || "";
    const popCode = report.kode_pop || report.pop_code || "";
    const popName = report.nama_pop || report.pop_name || "";
    const gasResponse = await fetch(gasUrl, {
      method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        secret:gasSecret, pdf_base64:base64, file_name:filename, tanggal_pelaksanaan:date,
        report_type:type, report_id:reportId, existing_drive_file_id:report.pdf_drive_file_id || "",
        no_wo:noWo, kode_pop:popCode, nama_pop:popName
      })
    });
    // Apps Script may return an HTML error/login page instead of JSON.
    // Read as text first so the actual upstream failure is visible and does not
    // become an opaque "Unexpected token '<'" Edge Function exception.
    const gasText = await gasResponse.text();
    let drive: Record<string, unknown> = {};
    try {
      drive = JSON.parse(gasText);
    } catch (_parseError) {
      const contentType = gasResponse.headers.get("content-type") || "unknown";
      const excerpt = gasText.replace(/\\s+/g, " ").slice(0, 700);
      console.error("DAILY_GAS_NON_JSON", JSON.stringify({
        status: gasResponse.status, content_type: contentType, body_excerpt: excerpt
      }));
      return reply({
        error: "Google Apps Script tidak mengembalikan JSON.",
        gas_status: gasResponse.status,
        gas_content_type: contentType,
        gas_response_excerpt: excerpt
      }, 502);
    }
    if (!gasResponse.ok || !drive?.ok || !drive.file_id || !drive.web_view_link) {
      console.error("DAILY_GAS_REJECTED", JSON.stringify({
        status: gasResponse.status, response: drive
      }));
      return reply({
        error: String(drive?.error || "Google Drive gagal menyimpan PDF."),
        gas_status: gasResponse.status
      }, 502);
    }
    const { error: updateError } = await admin.from(table).update({
      pdf_drive_file_id:drive.file_id, pdf_drive_url:drive.web_view_link,
      pdf_file_name:drive.file_name || filename, pdf_generated_at:new Date().toISOString()
    }).eq("id",reportId);
    if (updateError) return reply({ error:"PDF sudah tersimpan di Drive, tetapi metadata SIPOP gagal diperbarui. Hubungi Admin.", drive_url:drive.web_view_link, partial:true }, 500);
    return reply({
      ok:true, duplicate:drive.duplicate===true, updated:drive.updated===true, uploaded:drive.uploaded===true,
      message:drive.message || (drive.updated ? "PDF diperbarui pada file Drive yang sama." : "PDF berhasil diarsipkan."),
      file_name:drive.file_name || filename, pdf_drive_url:drive.web_view_link, folder_path:drive.folder_path
    });
  } catch (error) {
    console.error("daily-report-drive-upload:", error);
    return reply({ error: String((error as Error)?.message || error || "Internal error") }, 500);
  }
});
