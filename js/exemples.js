/* exemples.js — des supports déjà remplis, prêts à être modifiés.

   Un parent qui ouvre Pictool pour la première fois voit des cadres vides et
   ne sait pas par quoi commencer. Montrer un support complet, qu'il peut
   modifier ou vider, apprend plus vite qu'une notice : on démonte quelque
   chose qui marche au lieu de partir de rien.

   Les contenus viennent des supports réellement utilisés à l'IME : étapes à
   la première personne, semaine type, carte d'activité à découper.

   Le séquentiel en propose plusieurs. C'est le support le plus demandé, et
   les routines à décomposer n'ont rien à voir entre elles : six cases en
   bandeau pour le lavage des mains, une colonne de sept pour les toilettes.
   Un seul exemple ne montrerait qu'une de ces mises en page. Les autres
   types se suffisent du leur.

   `recherche` sert quand le texte affiché ne ferait pas une bonne requête
   ARASAAC : « Je mouille mes mains » n'est pas un mot-clé, « eau » si.

   `picto` désigne un pictogramme par son numéro, quand la recherche ne peut
   pas suffire. Les sept gestes du lavage des mains portent tous le même
   mot-clé « se laver les mains » chez ARASAAC : seul le numéro distingue
   « mouiller » de « rincer ». Un numéro se lit dans l'adresse de l'image,
   https://static.arasaac.org/pictograms/8975/8975_500.png → 8975. */
(function (global) {
  'use strict';

  /* Vignettes de l'écran d'accueil : un schéma vaut mieux qu'une description,
     surtout pour qui ne connaît pas le vocabulaire de la CAA. */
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

  /* ─────────────── mise en page d'un séquentiel ───────────────
     Les exemples ne diffèrent que par là : bandeau horizontal pour une tâche
     courte, colonne avec l'étiquette à droite quand il y a beaucoup d'étapes,
     comme les séquentiels muraux affichés à l'IME. */
  function sequentiel(o) {
    return function () {
      Store.setCount(o.etapes);
      Store.patch({
        title: o.titre,
        subtitle: o.sous || '',
        format: 'A4',
        paper: o.paper || 'landscape',
        orientation: o.orientation || 'horizontal',
        labelPosition: o.etiquette || 'below',
        cols: o.cols || 0,
        textSize: o.taille || 'm',
        uppercase: false,
        showNumbers: true,
        showArrows: true,
        titleBox: true,
        endBox: o.fin !== false
      });
    };
  }

  /* ─────────────── les exemples ─────────────── */

  var EXEMPLES = {
    sequence: {
      nom: 'Séquentiel',
      usage: 'Une tâche décomposée en étapes numérotées, à suivre dans l’ordre.',
      exemple: 'Les mains, les toilettes, l’habillage, le repas, une journée.',
      schema: SCHEMAS.sequence,
      propositions: [
        {
          id: 'mains',
          nom: 'Se laver les mains',
          detail: '6 étapes — A4 paysage, 3 colonnes',
          reglages: sequentiel({
            titre: 'Se laver les mains', sous: 'avant le repas',
            etapes: 6, cols: 3
          }),
          /* La série de l'OMS, celle du séquentiel affiché à l'IME. Numéros
             imposés : « mouiller », « frotter » et « rincer » sont trois
             images d'une même série, toutes nommées « se laver les mains ». */
          contenu: [
            { label: 'J’ouvre le robinet',            recherche: 'robinet',          picto: 2414 },
            { label: 'Je mouille mes mains',          recherche: 'mouiller les mains', picto: 8975 },
            { label: 'Je mets du savon et je frotte', recherche: 'savon',            picto: 37031 },
            { label: 'Je rince mes mains',            recherche: 'rincer les mains', picto: 8977 },
            { label: 'Je ferme le robinet',           recherche: 'fermer le robinet', picto: 11739 },
            { label: 'Je sèche mes mains',            recherche: 'sécher les mains', picto: 37049 }
          ]
        },
        {
          id: 'toilettes',
          nom: 'Aller aux toilettes',
          detail: '7 étapes — A4 portrait, en colonne',
          /* En colonne, étiquette à droite : c'est la forme des séquentiels
             d'hygiène affichés au mur, lus de haut en bas. */
          reglages: sequentiel({
            titre: 'Aller aux toilettes',
            etapes: 7, cols: 1, taille: 'l',
            paper: 'portrait', orientation: 'vertical', etiquette: 'right'
          }),
          /* Les pictogrammes du séquentiel affiché à l'IME. Numéros imposés :
             ARASAAC propose la même scène en silhouette ou avec un enfant
             coloré, et c'est la silhouette qui est utilisée ici — elle ne
             désigne ni un garçon ni une fille. */
          contenu: [
            { label: 'Je prends une lingette',    recherche: 'lingette',            picto: 36512 },
            { label: 'Je ferme la porte',         recherche: 'fermer la porte',     picto: 24022 },
            { label: 'Je vais aux toilettes',     recherche: 'toilettes',           picto: 16889 },
            { label: 'Je m’essuie les fesses',    recherche: 's’essuyer les fesses', picto: 37402 },
            { label: 'Je tire la chasse d’eau',   recherche: 'tirer la chasse d’eau', picto: 10184 },
            { label: 'Je sors',                   recherche: 'sortir',              picto: 6606 },
            { label: 'Je me lave les mains',      recherche: 'lavabo',              picto: 2441 }
          ]
        },
        {
          id: 'habillage',
          nom: 'S’habiller',
          detail: '6 étapes — A4 paysage, 3 colonnes',
          reglages: sequentiel({
            titre: 'Je m’habille', etapes: 6, cols: 3
          }),
          contenu: [
            /* ARASAAC donne d'abord une culotte rose ; le numéro impose le
               slip bleu clair, qui ne désigne ni un garçon ni une fille. */
            { label: 'Je mets mon slip',       recherche: 'slip', picto: 2303 },
            { label: 'Je mets mon tee-shirt',  recherche: 'tee-shirt' },
            { label: 'Je mets mon pantalon',   recherche: 'pantalon' },
            { label: 'Je mets mes chaussettes', recherche: 'chaussettes' },
            { label: 'Je mets mon pull',       recherche: 'pull' },
            { label: 'Je mets mes chaussures', recherche: 'chaussures' }
          ]
        },
        {
          id: 'repas',
          nom: 'Le repas',
          detail: '7 étapes — A4 paysage, 4 colonnes',
          reglages: sequentiel({
            titre: 'Le repas', sous: 'de la table mise à la table lavée',
            etapes: 7, cols: 4
          }),
          contenu: [
            { label: 'Je me lave les mains',   recherche: 'se laver les mains' },
            { label: 'Je mets la table',       recherche: 'mettre la table' },
            { label: 'Je mange',               recherche: 'manger' },
            { label: 'Je jette mes déchets',   recherche: 'poubelle' },
            { label: 'Je range dans les bons bacs', recherche: 'trier' },
            { label: 'Je pose mon plateau',    recherche: 'plateau' },
            { label: 'Je lave ma table',       recherche: 'éponge' }
          ]
        },
        {
          id: 'journee',
          nom: 'Une journée',
          detail: '8 étapes — A4 portrait, 2 colonnes',
          /* Les moments forts, pas le détail : un séquentiel de journée sert
             à répondre à « et après ? », pas à remplir chaque heure. */
          reglages: sequentiel({
            titre: 'Ma journée', etapes: 8, cols: 2, paper: 'portrait'
          }),
          contenu: [
            { label: 'J’arrive',              recherche: 'arriver' },
            { label: 'Je dis bonjour',        recherche: 'bonjour' },
            { label: 'Je range mon manteau',  recherche: 'manteau' },
            { label: 'Atelier',               recherche: 'atelier' },
            { label: 'Je mange',              recherche: 'manger' },
            { label: 'Temps calme',           recherche: 'se reposer' },
            { label: 'Je joue',               recherche: 'jouer' },
            { label: 'Je rentre à la maison', recherche: 'maison' }
          ]
        }
      ]
    },

    cards: {
      nom: 'Cartes à découper',
      usage: 'Des cartes carrées à découper, à coller sur une bande au mur.',
      exemple: 'Quatre fois la même activité, ou douze cartes pour une demi-journée.',
      schema: SCHEMAS.cards,
      propositions: [
        {
          id: 'activite',
          nom: 'Carte d’activité',
          detail: '4 cartes identiques — A4 portrait',
          reglages: function () {
            Store.setCards({ cardCols: 2, cardRows: 2 });
            Store.patch({
              title: '', subtitle: '', repeat: true, band: 'red',
              format: 'A4', paper: 'portrait', uppercase: true, textSize: 'l'
            });
          },
          contenu: [{ label: 'piscine' }]
        }
      ]
    },

    tla: {
      nom: 'Tableau de langage',
      usage: 'Une grille de mots du quotidien, colorée par fonction, pour composer une phrase en pointant.',
      exemple: 'Je — veux — manger. Les couleurs suivent celles de TD Snap.',
      schema: SCHEMAS.tla,
      propositions: [
        {
          id: 'base',
          nom: 'Tableau de base',
          detail: '6 × 4 cases, code couleur TD Snap',
          /* Le TLA a déjà son vocabulaire de base : l'exemple, c'est lui. */
          reglages: function () {
            Store.setTla({ tlaCols: 6, tlaRows: 4 });
            Store.patch({ title: 'Mon tableau de langage', showStrip: true, showLegend: true });
            Store.suggestTla(true);
          },
          contenu: null              // les mots viennent du vocabulaire de base
        }
      ]
    },

    week: {
      nom: 'Planning de la semaine',
      usage: 'Une colonne par jour, avec son code couleur, du lundi au vendredi.',
      exemple: 'Ce qu’on fait le matin et l’après-midi, affiché dans la chambre.',
      schema: SCHEMAS.week,
      propositions: [
        {
          id: 'semaine',
          nom: 'Semaine type',
          detail: '5 jours, matin et après-midi',
          reglages: function () {
            Store.setWeek({ dayCount: 5, rowsMorning: 1, rowsAfternoon: 2 });
            Store.patch({
              title: 'Ma semaine', subtitle: '',
              format: 'A4', paper: 'landscape', showMeal: true, uppercase: true
            });
          },
          contenu: [
            { label: 'école' }, { label: 'piscine' },  { label: 'musique' },
            { label: 'école' }, { label: 'atelier' },  { label: 'jeu' },
            { label: 'maison' }, { label: 'jeu' },     { label: 'dehors' },
            { label: 'école' }, { label: 'atelier' },  { label: 'livre' },
            { label: 'école' }, { label: 'cuisine' },  { label: 'musique' }
          ]
        }
      ]
    },

    month: {
      nom: 'Calendrier du mois',
      usage: 'Un mois sur une page, un pictogramme par jour.',
      exemple: 'Repérer la piscine du jeudi, un anniversaire, les vacances.',
      schema: SCHEMAS.month,
      propositions: [
        {
          id: 'reperes',
          nom: 'Les repères du mois',
          detail: 'quelques jours marqués, le reste libre',
          reglages: function () {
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
      ]
    }
  };

  /* Les cartes de l'écran d'accueil : un support par carte. `choix` dit
     combien d'exemples ce support propose, pour que l'appel sache s'il doit
     ouvrir directement ou faire choisir. */
  function liste() {
    return Object.keys(EXEMPLES).map(function (id) {
      var e = EXEMPLES[id];
      return {
        id: id, nom: e.nom, usage: e.usage, exemple: e.exemple,
        schema: e.schema, choix: e.propositions.length
      };
    });
  }

  function propositions(kind) {
    var e = EXEMPLES[kind];
    if (!e) return [];
    return e.propositions.map(function (p) {
      return { id: p.id, nom: p.nom, detail: p.detail };
    });
  }

  /* Met le support en place et renvoie, case par case, le mot à chercher
     chez ARASAAC. Le téléchargement des pictogrammes se fait ensuite, pour
     que l'appel puisse en montrer l'avancement.
     Sans `idProposition`, on prend le premier exemple du support. */
  function preparer(kind, idProposition) {
    var ex = EXEMPLES[kind];
    if (!ex) return null;

    var prop = null;
    for (var p = 0; p < ex.propositions.length && !prop; p++) {
      if (!idProposition || ex.propositions[p].id === idProposition) prop = ex.propositions[p];
    }
    if (!prop) return null;

    Store.setKind(kind);
    prop.reglages();

    var steps = Store.get().steps;
    var termes = new Array(steps.length);
    for (var k = 0; k < termes.length; k++) termes[k] = '';

    if (!prop.contenu) {
      /* vocabulaire déjà posé par les réglages : on reprend les mots en place */
      for (var t = 0; t < steps.length; t++) termes[t] = steps[t].label || '';
      return termes;
    }

    /* On repart de cases vides : enchaîner deux exemples du même support ne
       doit pas laisser traîner les étapes du précédent. */
    for (var v = 0; v < steps.length; v++) {
      Store.patchStep(v, { label: '', pictoId: null, pictoKeyword: '', photo: null });
    }

    prop.contenu.forEach(function (c, rang) {
      var i = (typeof c.i === 'number') ? c.i : rang;
      if (i >= steps.length) return;
      Store.patchStep(i, { label: c.label, pictoId: null, pictoKeyword: '', photo: null });
      /* `picto` l'emporte sur la recherche : voir le commentaire en tête. */
      termes[i] = c.picto
        ? { mot: c.recherche || c.label, picto: c.picto }
        : (c.recherche || c.label);
    });
    return termes;
  }

  global.Exemples = {
    liste: liste,
    propositions: propositions,
    preparer: preparer
  };
})(window);
