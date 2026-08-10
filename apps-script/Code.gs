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
 *
 * Updating the code later: after editing, go to Implementar > Administrar
 * implementaciones > (lápiz) editar > Versión: Nueva versión > Implementar.
 * The Web App URL stays the same, so no changes needed in the wizard.
 */

function getSheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Respuestas')
    || SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
}

// Rotaciones que ya tienen al menos una fila guardada (columna B).
function getUsedRotations(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var values = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  var seen = {};
  values.forEach(function (row) {
    if (row[0]) seen[row[0]] = true;
  });
  return Object.keys(seen);
}

// El wizard llama esto al cargar para saber qué rotaciones ya están registradas
// y deshabilitarlas en el dropdown (una respuesta por profesor/rotación).
function doGet(e) {
  var sheet = getSheet();
  return ContentService
    .createTextOutput(JSON.stringify({ usedRotations: getUsedRotations(sheet) }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var sheet = getSheet();
  var data = JSON.parse(e.postData.contents);

  if (getUsedRotations(sheet).indexOf(data.rotation) !== -1) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'duplicate' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var timestamp = new Date();
  data.blocks.forEach(function (b) {
    sheet.appendRow([timestamp, data.rotation, b.day, b.block]);
  });

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
