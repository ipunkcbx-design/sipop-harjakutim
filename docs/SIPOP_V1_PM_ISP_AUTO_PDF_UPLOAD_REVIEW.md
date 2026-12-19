# SIPOP V1 — PM ISP Automatic PDF Upload Code Review

Date: 2026-12-19  
Scope: Read-only inspection of the current `main` branch after the PM ISP automatic PDF upload commits. No source code or production database was changed.

## Finding: automatic PDF trigger fires before its click handler is assigned

Severity: High for the automatic-upload feature; the Form BB database save itself occurs earlier and is not shown to be affected by this ordering defect.

Files and evidence:
- `form-bb-report.html`, current main blob `0acbc3a7763c1830c0ca3c1d57db419b17a1b25e`.
- In the report load routine, after the report HTML is rendered, the code checks `autoupload=1` and immediately calls:
  `const uploadButton=$('pdfBtn'); uploadButton.click();`
- The assignment `$('pdfBtn').onclick=async()=>{...` occurs only after that call.

Because the click is dispatched before the handler is registered, the automatic invocation can be a no-op. The intended PDF generation and Drive upload flow is therefore not reliably started by this code path.

Related parent-page behavior:
- `index.html`, current main blob `3935a8215d5d01009ce39209526ead009df71555`, creates a hidden iframe after a new Form BB report is saved and sets its URL to `form-bb-report.html?id=<id>&autoupload=1`.
- The parent listens for `SIPOP_PM_PDF_UPLOAD_RESULT` and displays a success toast only when it receives an `ok` result.
- The inspected report page's upload error path updates its own status text and logs the error, but does not send a corresponding failure `postMessage` to the parent. Therefore the parent cannot reliably show the intended upload-failure notification from that path.

## Impact and boundaries

- The Form BB save and PM ticket submission happen before the hidden iframe is created in the parent handler. This review does not identify a failure in that database-save sequence.
- The automatic PDF generation/Drive-upload trigger is unreliable due to the event-handler ordering.
- Do not infer that a PDF was uploaded merely because Form BB save succeeded.
- No upload endpoint, Edge Function, Drive file, or Storage record was changed or tested by this review.
- The referenced Edge Function source was not found at the guessed repository path; its implementation and authorization behavior remain unverified.

## Recommended scoped correction (not applied)

1. Register the PDF button handler before attempting any automatic click, or call a shared PDF-generation function directly after the report is fully loaded.
2. Send both success and failure result messages to the parent, with a correlation/report ID.
3. Ensure the parent distinguishes “Form BB saved” from “PDF upload completed”; never show a successful-upload message before confirmed success.
4. Make the automatic process idempotent or check for an existing report PDF to avoid duplicate Drive uploads on retry.
5. Test with a dedicated non-production report and verify the generated PDF, Drive link, and failure/retry behavior before production release.

## Status

Finding documented only. No code patch, deployment, schema change, or data mutation was performed. The correction should be made on an isolated fix branch and tested before merging to `main`.
