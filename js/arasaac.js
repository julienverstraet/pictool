/* arasaac.js — accès à la banque de pictogrammes ARASAAC.
   L'API et les images autorisent le CORS (Access-Control-Allow-Origin: *) :
   aucun serveur intermédiaire n'est nécessaire. */
(function (global) {
  'use strict';

  var API = 'https://api.arasaac.org/v1';
  var STATIC = 'https://static.arasaac.org/pictograms';
  var LANG = 'fr';
  var MAX_RESULTS = 60;
  /* 150 dpi suffit pour des pictogrammes à aplats et traits épais ;
     au-delà, le PDF devient lourd sans gain visible à l'impression. */
  var TARGET_DPI = 150;

  var dataUrlCache = new Map();   // "id|size|nocolor" -> dataURL

  function variant(nocolor) { return nocolor ? '_nocolor' : ''; }

  /* ARASAAC ne publie les versions noir & blanc qu'en 500 et 2500 px :
     la vignette 300 px renvoie une 404. */
  function safeSize(size, nocolor) {
    return (nocolor && size < 500) ? 500 : size;
  }

  function imageUrl(id, size, nocolor) {
    return STATIC + '/' + id + '/' + id + variant(nocolor) + '_' + safeSize(size, nocolor) + '.png';
  }

  function thumbUrl(id, nocolor) {
    return imageUrl(id, 300, nocolor);
  }

  /* Résolution à télécharger pour qu'une image large de `mm` millimètres
     soit imprimée à au moins TARGET_DPI points par pouce. */
  function pickSize(mm, nocolor) {
    var needed = (Math.max(10, mm || 60) / 25.4) * TARGET_DPI;
    var size = needed <= 300 ? 300 : (needed <= 500 ? 500 : 2500);
    return safeSize(size, nocolor);
  }

  /* Garde le mot-clé le plus proche de la recherche, pour pré-remplir
     l'étiquette de l'étape. */
  function bestKeyword(picto, query) {
    var list = (picto.keywords || [])
      .map(function (k) { return k && k.keyword; })
      .filter(Boolean);
    if (!list.length) return '';
    var q = (query || '').trim().toLowerCase();
    for (var i = 0; i < list.length; i++) {
      if (list[i].toLowerCase() === q) return list[i];
    }
    return list[0];
  }

  /* Recherche par mot : `bestsearch` donne les correspondances exactes
     (les plus pertinentes), `search` élargit ensuite le choix. */
  async function search(word) {
    var q = (word || '').trim();
    if (!q) return [];
    var enc = encodeURIComponent(q);
    var endpoints = [
      API + '/pictograms/' + LANG + '/bestsearch/' + enc,
      API + '/pictograms/' + LANG + '/search/' + enc
    ];

    var out = [];
    var seen = new Set();
    var reached = false;

    for (var i = 0; i < endpoints.length; i++) {
      var list = null;
      try {
        var res = await fetch(endpoints[i], { cache: 'default' });
        reached = true;
        if (!res.ok) continue;           // 404 = aucun résultat pour ce mot
        list = await res.json();
      } catch (err) {
        continue;                        // réseau indisponible : on tente l'endpoint suivant
      }
      if (!Array.isArray(list)) continue;

      for (var j = 0; j < list.length; j++) {
        var p = list[j];
        var id = p && p._id;
        if (!id || seen.has(id)) continue;
        seen.add(id);
        out.push({
          id: id,
          keyword: bestKeyword(p, q),
          schematic: !!p.schematic
        });
        if (out.length >= MAX_RESULTS) return out;
      }
    }

    if (!reached) {
      throw new Error('Impossible de joindre ARASAAC. Vérifiez la connexion Internet.');
    }
    return out;
  }

  function loadImage(src, crossOrigin) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      if (crossOrigin) img.crossOrigin = 'anonymous';
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Pictogramme non chargé : ' + src)); };
      img.src = src;
    });
  }

  /* Convertit un pictogramme en dataURL utilisable par jsPDF.
     Le PNG d'ARASAAC est transparent : on l'aplatit sur du blanc.
     Renvoie { url, w, h } ; les dimensions servent à respecter les proportions. */
  async function toDataUrl(id, mmWidth, nocolor) {
    var size = pickSize(mmWidth, nocolor);
    var key = id + '|' + size + '|' + (nocolor ? 1 : 0);
    if (dataUrlCache.has(key)) return dataUrlCache.get(key);

    var img = await loadImage(imageUrl(id, size, nocolor), true);
    var canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || size;
    canvas.height = img.naturalHeight || size;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    var out = { url: canvas.toDataURL('image/png'), w: canvas.width, h: canvas.height };
    dataUrlCache.set(key, out);
    return out;
  }

  /* Image d'une carte pour le PDF : photo locale ou pictogramme ARASAAC. */
  async function loadStep(step, mmWidth, nocolor) {
    if (step.photo) {
      var img = await loadImage(step.photo, false);
      return { url: step.photo, w: img.naturalWidth, h: img.naturalHeight, format: 'JPEG' };
    }
    if (step.pictoId) {
      var res = await toDataUrl(step.pictoId, mmWidth, nocolor);
      return { url: res.url, w: res.w, h: res.h, format: 'PNG' };
    }
    return null;
  }

  /* Choisit le meilleur pictogramme pour un mot.

     Deux pièges, appris à l'usage :
     - la recherche tombe volontiers sur un homographe, d'où la préférence
       donnée au résultat dont le mot-clé correspond vraiment ;
     - la recherche renvoie parfois des pictogrammes dont l'image n'est pas
       servie, d'où la vérification avant d'accepter un candidat.

     Trois tentatives au maximum : au-delà on multiplierait les requêtes vers
     ARASAAC, qui limite le débit par adresse, sans gagner en qualité.

     Renvoie { picto, exact } ou null. */
  async function resoudre(mot, nocolor) {
    var terme = Layout.tlaSearchTerm(mot);
    var res = await search(terme);
    if (!res.length) return null;

    var exacts = [];
    var autres = [];
    res.forEach(function (p) {
      var c = { picto: p, exact: Layout.slugify(p.keyword) === Layout.slugify(terme) };
      (c.exact ? exacts : autres).push(c);
    });
    var candidats = exacts.concat(autres);

    for (var i = 0; i < candidats.length && i < 3; i++) {
      try {
        await loadImage(imageUrl(candidats[i].picto.id, 500, nocolor), false);
        return candidats[i];
      } catch (err) { /* image absente : on essaie le candidat suivant */ }
    }
    return null;
  }

  global.Arasaac = {
    search: search,
    resoudre: resoudre,
    loadStep: loadStep,
    thumbUrl: thumbUrl,
    imageUrl: imageUrl,
    toDataUrl: toDataUrl,
    pickSize: pickSize,
    loadImage: loadImage
  };
})(window);
