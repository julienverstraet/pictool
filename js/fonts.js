/* fonts.js — police d'écriture des supports.

   Arial est la police par défaut, et elle ne coûte rien : Helvetica, sa
   jumelle métrique, fait partie des quatorze polices intégrées au format PDF.
   Un support en Arial n'alourdit donc aucun fichier.

   Luciole est une police conçue pour les personnes déficientes visuelles
   (Laurent Bourcellier & Jonathan Perez, CC BY 4.0). Elle doit être embarquée
   dans chaque PDF qui l'utilise — environ 25 Ko, la bibliothèque PDF n'y
   plaçant que les caractères réellement employés. Son fichier n'est chargé
   qu'à la demande, et seulement par les supports qui la choisissent. */
(function (global) {
  'use strict';

  var chargement = null;
  var declaree = false;

  /* Le fichier arrive par une balise <script> et non par fetch() : en
     file://, quand on ouvre l'application par double-clic, le navigateur
     refuse les requêtes vers les fichiers voisins, mais charge les scripts. */
  function charger() {
    if (chargement) return chargement;

    chargement = new Promise(function (resoudre, rejeter) {
      if (global.LucioleFont) { resoudre(global.LucioleFont); return; }

      var script = document.createElement('script');
      script.src = 'lib/luciole.js';
      script.onload = function () {
        if (global.LucioleFont) resoudre(global.LucioleFont);
        else rejeter(new Error('fichier de police illisible'));
      };
      script.onerror = function () {
        chargement = null;              // un nouvel essai reste possible
        rejeter(new Error('fichier lib/luciole.js introuvable'));
      };
      document.head.appendChild(script);
    });
    return chargement;
  }

  /* Déclare la police au navigateur. Les deux graisses pointent sur le même
     fichier : les supports écrivent tout en gras, et embarquer la graisse
     normale alourdirait le PDF pour la seule mention de licence. */
  function declarerPourEcran(police) {
    if (declaree) return Promise.resolve();
    declaree = true;

    var src = "url(data:font/truetype;charset=utf-8;base64," + police.base64
      + ") format('truetype')";
    var style = document.createElement('style');
    style.textContent =
      "@font-face{font-family:'Luciole';font-style:normal;font-weight:400;src:" + src + ";}"
      + "@font-face{font-family:'Luciole';font-style:normal;font-weight:700;src:" + src + ";}";
    document.head.appendChild(style);

    if (!global.document.fonts) return Promise.resolve();
    return Promise.all([
      document.fonts.load('400 16px Luciole'),
      document.fonts.load('700 16px Luciole')
    ]);
  }

  /* Prépare la police pour l'aperçu. La promesse n'est tenue que lorsque la
     police est réellement disponible : sans cette attente, la planche serait
     mesurée avec les métriques d'Arial et le texte tomberait à côté. */
  async function preparerEcran(id) {
    if (id !== 'luciole') return;
    var police = await charger();
    await declarerPourEcran(police);
  }

  /* Embarque la police dans un document PDF. */
  async function preparerPdf(pdf, id) {
    if (id !== 'luciole') return;
    var police = await charger();
    pdf.addFileToVFS(police.fichier, police.base64);
    pdf.addFont(police.fichier, police.famille, 'normal');
    pdf.addFont(police.fichier, police.famille, 'bold');
  }

  global.Fonts = {
    preparerEcran: preparerEcran,
    preparerPdf: preparerPdf
  };
})(window);
