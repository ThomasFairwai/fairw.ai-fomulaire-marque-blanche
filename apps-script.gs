// ============================================================
//  FAIRWAI — Google Apps Script
//  À déployer sur : script.google.com
//
//  CONFIGURATION :
//  1. Remplacez PARENT_FOLDER_ID par l'ID de votre dossier
//     Drive partagé Fairwai (visible dans l'URL Drive)
//  2. Déployez en tant que Web App :
//     → Déployer > Nouveau déploiement > Application Web
//     → Exécuter en tant que : Moi
//     → Accès : Tout le monde
//  3. Copiez l'URL générée et collez-la dans le formulaire HTML
//     à la place de 'VOTRE_URL_APPS_SCRIPT_ICI'
// ============================================================

var PARENT_FOLDER_ID = 'VOTRE_ID_DOSSIER_DRIVE_ICI';

// ------------------------------------------------------------
// Point d'entrée POST
// ------------------------------------------------------------
function doPost(e) {
  try {
    var params   = e.parameter;
    var files    = e.parameters;

    var partnerName    = params.partnerName    || 'Partenaire inconnu';
    var platformUrl    = params.platformUrl    || '';
    var colorPrimary   = params.colorPrimary   || '';
    var colorSecondary = params.colorSecondary || '';
    var emailPlatform  = params.emailPlatform  || '';
    var emailReply     = params.emailReply     || '';
    var emailSales     = params.emailSales     || '';
    var emailSupport   = params.emailSupport   || '';

    // 1. Créer le dossier partenaire
    var parentFolder   = DriveApp.getFolderById(PARENT_FOLDER_ID);
    var date           = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var folderName     = partnerName + ' — ' + date;
    var partnerFolder  = parentFolder.createFolder(folderName);

    // 2. Uploader les fichiers images
    var fileFields = ['logoSquare', 'logoHorizontal', 'botImage', 'loginImage'];
    var fileLabels = {
      logoSquare:      'Logo carré',
      logoHorizontal:  'Logo horizontal',
      botImage:        'Image bot visioconférence',
      loginImage:      'Image page de connexion'
    };

    fileFields.forEach(function(field) {
      if (e.parameters && e.parameters[field]) {
        try {
          var blob = e.parameters[field];
          // Le fichier arrive encodé en base64 via FormData
          // On le sauvegarde directement
          if (typeof blob === 'string') {
            // cas base64 string
            var decoded = Utilities.newBlob(
              Utilities.base64Decode(blob.split(',')[1] || blob),
              'image/jpeg',
              fileLabels[field]
            );
            partnerFolder.createFile(decoded);
          }
        } catch(fe) {
          Logger.log('Erreur fichier ' + field + ': ' + fe);
        }
      }
    });

    // Gestion des fichiers via uploads (multipart)
    if (e.parameters) {
      fileFields.forEach(function(field) {
        var fileData = params[field + '_data'];
        var fileName = params[field + '_name'];
        var fileMime = params[field + '_mime'];
        if (fileData && fileName) {
          try {
            var bytes   = Utilities.base64Decode(fileData);
            var blob2   = Utilities.newBlob(bytes, fileMime || 'image/jpeg', fileName);
            partnerFolder.createFile(blob2);
          } catch(fe2) {
            Logger.log('Erreur fichier (data) ' + field + ': ' + fe2);
          }
        }
      });
    }

    // 3. Créer la fiche récap (Google Doc)
    var doc     = DocumentApp.create(partnerName + ' — Fiche de configuration');
    var body    = doc.getBody();

    body.appendParagraph('FICHE DE CONFIGURATION PARTENAIRE')
        .setHeading(DocumentApp.ParagraphHeading.HEADING1);

    body.appendParagraph('Partenaire : ' + partnerName);
    body.appendParagraph('Date : ' + date);
    body.appendParagraph('');

    body.appendParagraph('PLATEFORME')
        .setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph('URL : ' + platformUrl);
    body.appendParagraph('Couleur principale : ' + colorPrimary);
    body.appendParagraph('Couleur secondaire : ' + colorSecondary);
    body.appendParagraph('');

    body.appendParagraph('EMAILS')
        .setHeading(DocumentApp.ParagraphHeading.HEADING2);
    body.appendParagraph('Email plateforme : ' + emailPlatform);
    body.appendParagraph('Email réponse utilisateurs : ' + emailReply);
    body.appendParagraph('Email sales : ' + emailSales);
    body.appendParagraph('Email support : ' + (emailSupport || 'Non renseigné'));

    doc.saveAndClose();

    // 4. Déplacer le Google Doc dans le dossier partenaire
    var docFile = DriveApp.getFileById(doc.getId());
    partnerFolder.addFile(docFile);
    DriveApp.getRootFolder().removeFile(docFile);

    // 5. Envoyer un email de notification à l'équipe Fairwai (optionnel)
    // Décommentez et renseignez l'adresse si vous le souhaitez :
    /*
    MailApp.sendEmail({
      to: 'equipe@fairwai.com',
      subject: '🎉 Nouveau partenaire : ' + partnerName,
      body: 'Un nouveau partenaire vient de soumettre sa configuration.\n\n'
          + 'Partenaire : ' + partnerName + '\n'
          + 'URL : ' + platformUrl + '\n'
          + 'Dossier Drive : ' + partnerFolder.getUrl()
    });
    */

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok', folder: partnerFolder.getUrl() }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch(err) {
    Logger.log('Erreur principale : ' + err);
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// ------------------------------------------------------------
// Test GET (pour vérifier que le script est bien déployé)
// ------------------------------------------------------------
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'Fairwai Apps Script opérationnel ✓' }))
    .setMimeType(ContentService.MimeType.JSON);
}
