/* exemples.js â un support dÃ©jÃ  rempli pour chaque type.

   Un parent qui ouvre Pictool pour la premiÃ¨re fois voit des cadres vides et
   ne sait pas par quoi commencer. Montrer un support complet, qu'il peut
   modifier ou vider, apprend plus vite qu'une notice : on dÃ©monte quelque
   chose qui marche au lieu de partir de rien.

   Les contenus viennent des supports rÃ©ellement utilisÃ©s Ã  l'IME : Ã©tapes Ã 
   la premiÃ¨re personne, semaine type, carte d'activitÃ© Ã  dÃ©couper.

   `recherche` sert quand le texte affichÃ© ne ferait pas une bonne requÃªte
   ARASAAC : Â« Je mouille mes mains Â» n'est pas un mot-clÃ©, Â« eau Â» si. */
(function (global) {
  'use strict';

  /* Vignettes de l'Ã©cran d'accueil : un schÃ©ma vaut mieux qu'une description,
     surtout pour qui ne connaÃ®t pas le vocabulaire de la CAA. */
  function vignette(inner) {
    return '<svg viewBox="0 0 48 34" width="48" height="34" aria-hidden="true" focusable="false">'
      + inner + '</svg>';
  }

  var CADRE = 'fill="none" stroke="currentColor" stroke-width="1.6"';
  var PLEIN = 'fill="currentColor"';

  var SCHEMAS = {
    sequence: vignette(
        '<rect x="1" y="7" width="12" height="14" rx="2" ' + CADRE + '/>'
      + '<rect x="18" y="7" width="12" height="14" rx="2" ' + CADRE + '/>'
      + '<rect x="35" y="7" width="12" height="14" rx="2" ' + CADRE + '/>'
      + '<path d="M13.5 14h4M30.5 14h4" stroke="currentColor" stroke-width="1.6"/>'
      + '<circle cx="4" cy="10" r="1.6" ' + PLEIN + '/>'
      + '<circle cx="21" cy="10" r="1.6" ' + PLEIN + '/>'
      + '<circle cx="38" cy="10" r="1.6" ' + PLEIN + '/>'),

    cards: vignette(
        '<rect x="4" y="2" width="18" height="14" rx="2" ' + CADRE + '/>'
      + '<rect x="26" y="2" width="18" height="14" rx="2" ' + CADRE + '/>'
      + '<rect x="4" y="18" width="18" height="14" rx="2" ' + CADRE + '/>'
      + '<rect x="26" y="18" width="18" height="14" rx="2" ' + CADRE + '/>'),

    tla: vignette(
        '<rect x="1" y="1" width="46" height="8" rx="2" ' + CADRE + '/>'
      + '<rect x="1" y="12" width="10" height="9" rx="1.5" fill="#F6C744"/>'
      + '<rect x="13" y="12" width="10" height="9" rx="1.5" fill="#5BB85E"/>'
      + '<rect x="25" y="12" width="10" height="9" rx="1.5" fill="#4F9DDB"/>'
      + '<rect x="37" y="12" width="10" height="9" rx="1.5" fill="#F0902F"/>'
      + '<rect x="1" y="24" width="10" height="9" rx="1.5" fill="#EF8FBB"/>'
      + '<rect x="13" y="24" width="10" height="9" rx="1.5" fill="#A884D4"/>'
      + '<rect x="25" y="24" width="10" height="9" rx="1.5" fill="#E05454"/>'
      + '<rect x="37" y="24" width="10" height="9" rx="1.5" fill="#B9B9B9"/>'),

    week: vignette(
        '<rect x="1" y="1" width="8" height="32" rx="2" ' + CADRE + '/>'
      + '<rect x="11" y="1" width="8" height="32" rx="2" ' + CADRE + '/>'
      + '<rect x="21" y="1" width="8" height="32" rx="2" ' + CADRE + '/>'
      + '<rect x="31" y="1" width="8" height="32" rx="2" ' + CADRE + '/>'
      + '<rect x="41" y="1" width="6" height="32" rx="2" ' + CADRE + '/>'
      + '<path d="M1 11h46" stroke="currentColor" stroke-width="1.4"/>'),

    month: vignette(
        '<rect x="1" y="1" width="46" height="32" rx="2" ' + CADRE + '/>'
      + '<path d="M1 10h46M14 10v23M27 10v23M40 10v23M1 19h46M1 26h46"'
      + ' stroke="currentColor" stroke-width="1.1"/>')
  };

  /* âââââââââââââââ les cinq exemples âââââââââââââââ */

  var EXEMPLES = {
    sequence: {
      nom: 'SÃ©quentiel',
      usage: 'Une tÃ¢che dÃ©composÃ©e en Ã©tapes numÃ©rotÃ©es, Ã  suivre dans lâordre.',
      exemple: 'Se laver les mains, mettre la table, sâhabiller.',
      schema: SCHEMAS.sequence,
      preparer: function () {
        Store.setCount(6);
        Store.patch({
          title: 'Se laver les mains', subtitle: 'avant le repas',
          format: 'A4', paper: 'landscape', orientation: 'horizontal',
          labelPosition: 'below', cols: 3, textSize: 'm', uppercase: false,
          showNumbers: true, showArrows: true, titleBox: true, endBox: true
        });
      },
      contenu: [
        { label: 'Je mouille mes mains', recherche: 'eau' },
        { label: 'Je mets du savon',     recherche: 'savon' },
        { label: 'Je frotte mes mains',  recherche: 'se laver les mains' },
        { label: 'Je rince mes mains',   recherche: 'robinet' },
        { label: 'Jâessuie mes mains',   recherche: 'serviette' },
        { label: 'Je jette le papier',   recherche: 'poubelle' }
      ]
    },

    cards: {
      nom: 'Cartes Ã  dÃ©couper',
      usage: 'Des cartes carrÃ©es Ã  dÃ©couper, Ã  coller sur une bande au mur.',
      exemple: 'Quatre fois la mÃªme activitÃ©, ou douze cartes pour une demi-journÃ©e.',
      schema: SCHEMAS.cards,
      preparer: function () {
        Store.setCards({ cardCols: 2, cardRows: 2 });
        Store.patch({
          title: '', subtitle: '', repeat: true, band: 'red',
          format: 'A4', paper: 'portrait', uppercase: true, textSize: 'l'
        });
      },
      contenu: [ { label: 'piscine' } ]
    },

    tla: {
      nom: 'Tableau de langage',
      usage: 'Une grille de mots du quotidien, colorÃ©e par fonction, pour composer une phrase en pointant.',
      exemple: 'Je â veux â manger. Les couleurs suivent celles de TD Snap.',
      schema: SCHEMAS.tla,
      /* Le TLA a dÃ©jÃ  son vocabulaire de base : l'exemple, c'est lui. */
      preparer: function () {
        Store.setTla({ tlaCols: 6, tlaRows: 4 });
        Store.patch({ title: 'Mon tableau de langage', showStrip: true, showLegend: true });
        Store.suggestTla(true);
      },
      contenu: null              // les mots viennent du vocabulaire de base
    },

    week: {
      nom: 'Planning de la semaine',
      usage: 'Une colonne par jour, avec son code couleur, du lundi au vendredi.',
      exemple: 'Ce quâon fait le matin et lâaprÃ¨s-midi, affichÃ© dans la chambre.',
      schema: SCHEMAS.week,
      preparer: function () {
        Store.setWeek({ dayCount: 5, rowsMorning: 1, rowsAfternoon: 2 });
        Store.patch({
          title: 'Ma semaine', subtitle: '',
          format: 'A4', paper: 'landscape', showMeal: true, uppercase: true
        });
      },
      contenu: [
        { label: 'Ã©cole' }, { label: 'piscine' },  { label: 'musique' },
        { label: 'Ã©cole' }, { label: 'atelier' },  { label: 'jeu' },
        { label: 'maison' }, { label: 'jeu' },     { label: 'dehors' },
        { label: 'Ã©cole' }, { label: 'atelier' },  { label: 'livre' },
        { label: 'Ã©cole' }, { label: 'cuisine' },  { label: 'musique' }
      ]
    },

    month: {
      nom: 'Calendrier du mois',
      usage: 'Un mois sur une page, un pictogramme par jour.',
      exemple: 'RepÃ©rer la piscine du jeudi, un anniversaire, les vacances.',
      schema: SCHEMAS.month,
      preparer: function () {
        Store.patch({ format: 'A4', paper: 'portrait', uppercase: true });
      },
      /* Quelques jours seulement : un calendrier rempli partout ne se lit
         plus. Les jours sont choisis pour tomber sur des jours de semaine
         différents — espacés de sept, ils s'aligneraient tous dans la même
         colonne et l'exemple aurait l'air cassé. */
      contenu: [
        { i: 2,  label: 'piscine' },
        { i: 7,  label: 'musique' },
        { i: 12, label: 'anniversaire' },
        { i: 18, label: 'dehors' },
        { i: 24, label: 'jeu' }
      ]
    }
  };

  function liste() {
    return Object.keys(EXEMPLES).map(function (id) {
      var e = EXEMPLES[id];
      return { id: id, nom: e.nom, usage: e.usage, exemple: e.exemple, schema: e.schema };
    });
  }

  /* Met le support en place et renvoie, case par case, le mot Ã  chercher
     chez ARASAAC. Le tÃ©lÃ©chargement des pictogrammes se fait ensuite, pour
     que l'appel puisse en montrer l'avancement. */
  function preparer(id) {
    var ex = EXEMPLES[id];
    if (!ex) return null;

    Store.setKind(id);
    ex.preparer();

    var steps = Store.get().steps;
    var termes = new Array(steps.length);
    for (var k = 0; k < termes.length; k++) termes[k] = '';

    if (!ex.contenu) {
      /* vocabulaire dÃ©jÃ  posÃ© par `preparer` : on reprend les mots en place */
      for (var t = 0; t < steps.length; t++) termes[t] = steps[t].label || '';
      return termes;
    }

    ex.contenu.forEach(function (c, rang) {
      var i = (typeof c.i === 'number') ? c.i : rang;
      if (i >= steps.length) return;
      Store.patchStep(i, { label: c.label, pictoId: null, pictoKeyword: '', photo: null });
      termes[i] = c.recherche || c.label;
    });
    return termes;
  }

  global.Exemples = {
    liste: liste,
    preparer: preparer
  };
})(window);
