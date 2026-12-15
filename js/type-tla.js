/* type-tla.js — tableau de langage assisté (TLA).
   Une grille de mots du quotidien, colorée par fonction grammaticale selon la
   clé de Fitzgerald — la convention que suivent TD Snap et ARASAAC. Le jeune
   compose une phrase en pointant les cases de gauche à droite : pronom, verbe,
   descriptif, nom ; la dernière ligne porte les mots outils.

   Contrairement à l'onglet Planche, où l'on compose librement, ce support est
   cadré : l'agencement et les couleurs sont proposés d'office, pour qu'une
   personne non formée obtienne un tableau juste sans rien connaître de la CAA. */
(function (global) {
  'use strict';

  var GAP = 1.6;            // écart entre deux cases, en mm
  var PAD = 1.4;            // marge intérieure d'une case
  var BORDER_W = 1.4;       // cadre coloré : c'est lui qui porte l'information
  var STRIP_H = 16;         // bande de phrase, en haut
  var LEGEND_H = 9;         // rappel des couleurs, en bas
  var LABEL_RATIO = 0.26;   // part de la case réservée au mot
  var MARGE_SURETE = 1;     // mm retirés au mot, à l'écran seulement
  var RADIUS = 1.4;

  var stripEl = null;
  var legendEl = null;

  function cellCount(doc) { return Math.max(1, doc.tlaCols * doc.tlaRows); }

  function categoryOf(doc, index) {
    var step = doc.steps[index];
    return Layout.tlaCategory(step && step.category);
  }

  /* Couleur du cadre. En noir et blanc tout passe au noir : le tableau reste
     utilisable, il perd seulement son repère de couleur. */
  function frameColor(doc, index) {
    if (doc.nocolor) return '#000000';
    return categoryOf(doc, index).fill;
  }

  /* Catégories réellement présentes, dans l'ordre de la clé : c'est ce que
     reprend la légende. */
  function categoriesUsed(doc) {
    var out = [];
    Layout.TLA_CATEGORIES.forEach(function (cat) {
      for (var i = 0; i < doc.steps.length; i++) {
        if (categoryOf(doc, i).id === cat.id) { out.push(cat); return; }
      }
    });
    return out;
  }

  /* Géométrie commune à l'aperçu et au PDF. */
  function geometry(doc, bodyW, availH) {
    var cols = Math.max(1, doc.tlaCols);
    var rows = Math.max(1, doc.tlaRows);
    var stripH = doc.showStrip ? STRIP_H : 0;
    var legendH = doc.showLegend ? LEGEND_H : 0;

    var gridH = availH - stripH - legendH
      - (stripH ? GAP * 2 : 0) - (legendH ? GAP * 2 : 0);

    var cellW = (bodyW - (cols - 1) * GAP) / cols;
    var cellH = Math.max(10, (gridH - (rows - 1) * GAP) / rows);
    var labelH = Math.max(4, (cellH - 2 * PAD) * LABEL_RATIO);

    return {
      cols: cols, rows: rows,
      cellW: cellW, cellH: cellH, labelH: labelH,
      stripH: stripH, legendH: legendH
    };
  }

  /* ─────────────── aperçu écran ─────────────── */

  function renderPreview(doc, ctx) {
    var grid = ctx.grid;
    var n = cellCount(doc);

    grid.className = 'sheet-tla';

    var shape = ['tla', doc.tlaCols, doc.tlaRows, doc.showStrip, doc.showLegend].join('|');
    ctx.rebuildIfNeeded(shape, function () { build(doc, ctx, n); });

    var rowsTpl = [];
    if (doc.showStrip) rowsTpl.push('calc(' + STRIP_H + ' * var(--mm))');
    for (var r = 0; r < doc.tlaRows; r++) rowsTpl.push('minmax(0, 1fr)');
    if (doc.showLegend) rowsTpl.push('calc(' + LEGEND_H + ' * var(--mm))');

    grid.style.gridTemplateColumns = 'repeat(' + doc.tlaCols + ', minmax(0, 1fr))';
    grid.style.gridTemplateRows = rowsTpl.join(' ');
    grid.style.setProperty('--tla-pad', PAD);
    grid.style.setProperty('--tla-border', doc.borders ? BORDER_W : 0);

    for (var i = 0; i < n; i++) {
      var cell = ctx.cells[i];
      if (!cell || !doc.steps[i]) continue;
      ctx.fillCell(cell, doc.steps[i], i, {
        labelPosition: 'below',
        number: null,
        arrow: null,
        nocolor: doc.nocolor,
        removable: false
      });
      cell.dataset.cat = categoryOf(doc, i).id;
      cell.style.setProperty('--cat-fill', frameColor(doc, i));
    }

    fillLegend(doc);
    sizeTexts(doc, ctx);
  }

  function build(doc, ctx, n) {
    var grid = ctx.grid;
    var premiereLigne = doc.showStrip ? 2 : 1;
    stripEl = null;
    legendEl = null;

    if (doc.showStrip) {
      stripEl = document.createElement('div');
      stripEl.className = 'tla-strip';
      stripEl.style.gridColumn = '1 / -1';
      stripEl.style.gridRow = '1';
      var hint = document.createElement('span');
      hint.className = 'tla-strip-label';
      hint.textContent = 'Ma phrase';
      stripEl.appendChild(hint);
      grid.appendChild(stripEl);
    }

    for (var i = 0; i < n; i++) {
      var cell = ctx.cells[i];
      if (!cell) continue;
      cell.style.gridColumn = String((i % doc.tlaCols) + 1);
      cell.style.gridRow = String(Math.floor(i / doc.tlaCols) + premiereLigne);
      grid.appendChild(cell);
    }

    if (doc.showLegend) {
      legendEl = document.createElement('div');
      legendEl.className = 'tla-legend';
      legendEl.style.gridColumn = '1 / -1';
      legendEl.style.gridRow = String(doc.tlaRows + premiereLigne);
      grid.appendChild(legendEl);
    }
  }

  /* La légende est refaite à chaque rendu : les catégories changent sans que
     la grille change de forme. */
  function fillLegend(doc) {
    if (!legendEl) return;
    legendEl.textContent = '';

    if (doc.nocolor) {
      legendEl.classList.add('is-plain');
      legendEl.textContent = 'Tableau en noir et blanc : le repère de couleur est désactivé.';
      return;
    }
    legendEl.classList.remove('is-plain');

    categoriesUsed(doc).forEach(function (cat) {
      var item = document.createElement('span');
      item.className = 'tla-legend-item';

      var puce = document.createElement('span');
      puce.className = 'tla-legend-chip';
      puce.style.background = cat.fill;

      var nom = document.createElement('span');
      nom.textContent = cat.nom;

      item.appendChild(puce);
      item.appendChild(nom);
      legendEl.appendChild(item);
    });
  }

  function sizeTexts(doc, ctx) {
    var pxPerMm = ctx.sheet.clientWidth / ctx.page.w;
    if (!pxPerMm) return;
    var maxPt = (Layout.TEXT_PT[doc.textSize] || Layout.TEXT_PT.s).label;
    var n = cellCount(doc);

    for (var i = 0; i < n; i++) {
      var cell = ctx.cells[i];
      if (!cell) continue;
      var rect = cell.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      var cellW = rect.width / pxPerMm;
      var cellH = rect.height / pxPerMm;
      /* MARGE_SURETE : l'écran mesure en Arial, le PDF en Helvetica, et les
         deux diffèrent d'une fraction de point. Sans ce demi-millimètre, un
         mot juste à la limite tient sur une ligne dans le PDF mais passe à la
         ligne à l'écran, où la case n'en affiche qu'une : il serait coupé. */
      ctx.sizeLabel(cell, ctx.labelText(doc, doc.steps[i]), {
        w: cellW - 2 * PAD - MARGE_SURETE,
        h: Math.max(4, (cellH - 2 * PAD) * LABEL_RATIO),
        align: 'center'
      }, maxPt);
    }
  }

  /* ─────────────── PDF ─────────────── */

  async function build_pdf(doc, onProgress, ctor) {
    var pdf = await PdfExport.newDocument(doc, ctor);

    var W = pdf.internal.pageSize.getWidth();
    var H = pdf.internal.pageSize.getHeight();
    var M = Layout.MARGIN_MM;
    var bodyW = W - 2 * M;
    var pt = Layout.TEXT_PT[doc.textSize] || Layout.TEXT_PT.s;
    var mm = 0.352778;

    var titleLines = [];
    if (doc.title) {
      pdf.setFont(Layout.pdfFontName(), 'bold');
      pdf.setFontSize(pt.title);
      titleLines = pdf.splitTextToSize(doc.title, bodyW);
    }
    var headH = titleLines.length * pt.title * mm * 1.2;
    var headSpace = headH ? headH + 3 : 0;

    var footerH = PdfExport.footerHeight(pdf, bodyW);
    var top = M + headSpace;
    var availH = H - M - footerH - top;
    var g = geometry(doc, bodyW, availH);
    var n = cellCount(doc);

    var images = new Array(n);
    var loadErrors = 0;
    var imgW = g.cellW - 2 * PAD;
    for (var k = 0; k < n; k++) {
      if (onProgress) onProgress(k, n);
      try {
        images[k] = await Arasaac.loadStep(doc.steps[k], imgW, doc.nocolor);
      } catch (err) {
        images[k] = null;
        if (doc.steps[k].pictoId || doc.steps[k].photo) loadErrors++;
      }
    }
    if (onProgress) onProgress(n, n);

    if (titleLines.length) {
      /* L'encadré déborde un peu du texte, sinon la couleur colle aux lettres. */
      var encre = PdfExport.drawTitleBox(pdf, doc, M, M - 2, bodyW, headH + 4);
      pdf.setFont(Layout.pdfFontName(), 'bold');
      pdf.setFontSize(pt.title);
      if (encre) pdf.setTextColor(encre[0], encre[1], encre[2]);
      else pdf.setTextColor(0, 0, 0);
      for (var t = 0; t < titleLines.length; t++) {
        pdf.text(titleLines[t], W / 2, M + pt.title * mm * 1.2 * (t + 0.5),
          { align: 'center', baseline: 'middle' });
      }
    }

    var y = top;
    if (g.stripH) {
      drawStrip(pdf, M, y, bodyW, g.stripH, pt);
      y += g.stripH + GAP * 2;
    }

    for (var i = 0; i < n; i++) {
      var cx = M + (i % g.cols) * (g.cellW + GAP);
      var cy = y + Math.floor(i / g.cols) * (g.cellH + GAP);
      drawCell(pdf, doc, cx, cy, g, doc.steps[i], images[i], frameColor(doc, i), pt);
    }

    if (g.legendH) {
      var ly = y + g.rows * g.cellH + (g.rows - 1) * GAP + GAP * 2;
      drawLegend(pdf, doc, M, ly, bodyW, g.legendH);
    }

    PdfExport.drawFooter(pdf, W, H, M);
    return { pdf: pdf, cellW: g.cellW, cellH: g.cellH, loadErrors: loadErrors };
  }

  function drawStrip(pdf, x, y, w, h, pt) {
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.6);
    pdf.roundedRect(x, y, w, h, 2, 2, 'FD');

    pdf.setFont(Layout.pdfFontName(), 'normal');
    pdf.setFontSize(Math.min(10, pt.label));
    pdf.setTextColor(150, 150, 150);
    pdf.text('Ma phrase', x + 3, y + h / 2, { align: 'left', baseline: 'middle' });
  }

  function drawCell(pdf, doc, x, y, g, step, image, couleur, pt) {
    var rgb = Layout.hexToRgb(couleur);

    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(x, y, g.cellW, g.cellH, RADIUS, RADIUS, 'F');
    if (doc.borders) {
      pdf.setDrawColor(rgb[0], rgb[1], rgb[2]);
      pdf.setLineWidth(BORDER_W);
      pdf.roundedRect(x, y, g.cellW, g.cellH, RADIUS, RADIUS, 'S');
    }
    if (!step) return;

    var innerW = g.cellW - 2 * PAD;
    var imgH = g.cellH - 2 * PAD - g.labelH;
    if (image && imgH > 2) {
      var scale = Math.min(innerW / image.w, imgH / image.h);
      var iw = image.w * scale;
      var ih = image.h * scale;
      try {
        pdf.addImage(image.url, image.format,
          x + PAD + (innerW - iw) / 2, y + PAD + (imgH - ih) / 2, iw, ih);
      } catch (err) { /* image illisible */ }
    }

    var text = doc.uppercase ? (step.label || '').toUpperCase() : (step.label || '');
    if (!text) return;

    var fit = Layout.fitText(text, innerW, g.labelH, pt.label, true);
    var lh = fit.pt * 0.352778 * 1.2;
    var topText = y + PAD + imgH + (g.labelH - fit.lines.length * lh) / 2;

    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(fit.pt);
    pdf.setTextColor(0, 0, 0);
    for (var i = 0; i < fit.lines.length; i++) {
      pdf.text(fit.lines[i], x + g.cellW / 2, topText + lh * (i + 0.5),
        { align: 'center', baseline: 'middle' });
    }
  }

  function drawLegend(pdf, doc, x, y, w, h) {
    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(8);

    if (doc.nocolor) {
      pdf.setTextColor(120, 120, 120);
      pdf.text('Tableau en noir et blanc : le repère de couleur est désactivé.',
        x + w / 2, y + h / 2, { align: 'center', baseline: 'middle' });
      return;
    }

    var cats = categoriesUsed(doc);
    if (!cats.length) return;

    var chip = 4;
    var largeurs = cats.map(function (cat) {
      return chip + 1.5 + pdf.getTextWidth(cat.nom);
    });
    var total = largeurs.reduce(function (a, b) { return a + b; }, 0) + (cats.length - 1) * 5;
    var cx = x + Math.max(0, (w - total) / 2);

    cats.forEach(function (cat, i) {
      var rgb = Layout.hexToRgb(cat.fill);
      pdf.setFillColor(rgb[0], rgb[1], rgb[2]);
      pdf.setDrawColor(90, 90, 90);
      pdf.setLineWidth(0.2);
      pdf.roundedRect(cx, y + h / 2 - chip / 2, chip, chip, 0.8, 0.8, 'FD');
      pdf.setTextColor(60, 60, 60);
      pdf.text(cat.nom, cx + chip + 1.5, y + h / 2, { align: 'left', baseline: 'middle' });
      cx += largeurs[i] + 5;
    });
  }

  global.TypeTla = {
    renderPreview: renderPreview,
    build: build_pdf,
    cellCount: cellCount,
    categoriesUsed: categoriesUsed
  };
})(window);
