// ============================================================
//  FAIRWAI — Google Apps Script
//  Dossier Drive : 1nE_sHLnLoJBOlNm_3SGDOs_thUAnnOIq
// ============================================================

var PARENT_FOLDER_ID = '1nE_sHLnLoJBOlNm_3SGDOs_thUAnnOIq';

// ------------------------------------------------------------
// CORS — nécessaire pour les requêtes depuis GitHub Pages
// ------------------------------------------------------------
function doOptions(e) {
  return ContentService
    .createTextOutput('')
    .setMimeType(ContentService.MimeType.TEXT);
}

// ------------------------------------------------------------
// Point d'entrée POST
// ------------------------------------------------------------
function doPost(e) {
  try {
    var params = e.parameter;

    var partnerName    = params.partnerName    || 'Partenaire';
    var platformUrl    = params.platformUrl    || '';
    var colorPrimary   = params.colorPrimary   || '';
    var colorSecondary = params.colorSecondary || '';
    var emailPlatform  = params.emailPlatform  || '';
    var emailReply     = params.emailReply     || '';
    var emailSales     = params.emailSales     || '';
    var emailSupport   = params.emailSupport   || '';
    var notes          = params.notes          || '';

    // 1. Créer le dossier partenaire
    var parentFolder  = DriveApp.getFolderById(PARENT_FOLDER_ID);
    var date          = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var folderName    = partnerName + ' — ' + date;
    var partnerFolder = parentFolder.createFolder(folderName);

    // 2. Uploader les fichiers (envoyés en base64)
    var fileFields = {
      logoSquare:     'Logo carré',
      logoHorizontal: 'Logo horizontal',
      botImage:       'Image bot visioconférence',
      loginImage:     'Image page de connexion'
    };

    Object.keys(fileFields).forEach(function(field) {
      var fileData = params[field + '_data'];
      var fileName = params[field + '_name'];
      var fileMime = params[field + '_mime'] || 'image/jpeg';
      if (fileData && fileName) {
        try {
          var bytes = Utilities.base64Decode(fileData);
          var blob  = Utilities.newBlob(bytes, fileMime, fileName);
          partnerFolder.createFile(blob);
        } catch(fe) {
          Logger.log('Erreur fichier ' + field + ' : ' + fe);
        }
      }
    });

    // 3. Créer la fiche récap (Google Doc)
    var doc  = DocumentApp.create(partnerName + ' — Fiche de configuration');
    var body = doc.getBody();

    body.appendParagraph('FICHE DE CONFIGURATION PARTENAIRE')
        .setHeading(DocumentApp.ParagraphHeading.HEADING1);
    body.appendParagraph('Partenaire : ' + partnerName);
    body.appendParagraph('Date       : ' + date);
    body.appendParagraph('');

    body.appendParagraph('PLATEFORME')
        .setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph('URL               : ' + platformUrl);
    body.appendParagraph('Couleur principale : ' + colorPrimary);
    body.appendParagraph('Couleur secondaire : ' + colorSecondary);
    body.appendParagraph('');

    body.appendParagraph('EMAILS')
        .setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph('Email plateforme           : ' + emailPlatform);
    body.appendParagraph('Email réponse utilisateurs  : ' + emailReply);
    body.appendParagraph('Email sales                : ' + emailSales);
    body.appendParagraph('Email support              : ' + (emailSupport || 'Non renseigné'));
    body.appendParagraph('');

    if (notes) {
      body.appendParagraph('NOTES')
          .setHeading(DocumentApp.ParagraphHeading.HEADING2);
      body.appendParagraph(notes);
    }

    doc.saveAndClose();

    // 4. Déplacer le Doc dans le dossier partenaire
    var docFile = DriveApp.getFileById(doc.getId());
    partnerFolder.addFile(docFile);
    DriveApp.getRootFolder().removeFile(docFile);

    // 5. (Optionnel) Email de notification
    // MailApp.sendEmail('equipe@fairw.ai', 'Nouveau partenaire : ' + partnerName,
    //   'Dossier : ' + partnerFolder.getUrl());

    return buildResponse({ status: 'ok', folder: partnerFolder.getUrl() });

  } catch(err) {
    Logger.log('Erreur : ' + err);
    return buildResponse({ status: 'error', message: err.toString() });
  }
}

// ------------------------------------------------------------
// Test GET
// ------------------------------------------------------------
function doGet() {
  return buildResponse({ status: 'ok', message: 'Fairwai Apps Script opérationnel ✓' });
}

// ------------------------------------------------------------
// Helper — réponse JSON avec headers CORS
// ------------------------------------------------------------
function buildResponse(obj) {
  var output = ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
  return output;
}
