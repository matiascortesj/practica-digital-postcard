/**
 * Google Apps Script bound to the "Tiempo Protegido" Google Sheet.
 *
 * Setup:
 * 1. Create a new Google Sheet. Rename the first tab "Respuestas" and add
 *    a header row: Timestamp | Rotación | Día | Bloque
 * 2. In the Sheet, go to Extensiones > Apps Script.
 * 3. Delete any starter code and paste this file's contents in.
 * 4. Click Implementar (Deploy) > Nueva implementación.
 *    - Tipo: Aplicación web
 *    - Ejecutar como: Yo (tu cuenta)
 *    - Quién tiene acceso: Cualquier usuario
 * 5. Deploy, authorize the requested permissions, and copy the Web App URL.
 * 6. Paste that URL into SHEET_ENDPOINT at the top of JS/tiempo-protegido.js.
 */

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Respuestas')
    || SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  var data = JSON.parse(e.postData.contents);
  var timestamp = new Date();

  data.blocks.forEach(function (b) {
    sheet.appendRow([timestamp, data.rotation, b.day, b.block]);
  });

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
