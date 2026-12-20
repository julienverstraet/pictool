/* pdfexport.js — fabrication du PDF A4 / A3 avec jsPDF.
   Le PDF est construit en millimètres, comme l'aperçu : textes vectoriels,
   pictogrammes téléchargés à la résolution utile pour l'impression.
   Traits noirs et épais : sur ces supports, c'est le contraste qui porte
   la lisibilité, pas la couleur. */
(function (global) {
  'use strict';

  var MM_PER_PT = 0.352778;
  var CELL_PAD = Layout.CELL_PAD;
  var MEDIA_PAD = Layout.MEDIA_PAD;
  var BADGE_R = 3.5;         // rayon du rond de numéro
  var BORDER_W = 0.9;        // cadre d'étape et cadre de titre
  var MEDIA_BORDER_W = 0.4;  // cadre de l'image en disposition latérale
  var ARROW_SHAFT = 1.4;
  var ARROW_LEN = 4.4;
  var ARROW_HALF = 3;
  var LICENCE_PT = 7;
  var END_H = 14;            // hauteur de l'encadré « C'est fini ! »
  var END_GAP = 3;

  var COLOR = {
    ink: [0, 0, 0],
    border: [0, 0, 0],
    badge: [0, 0, 0],
    arrow: [0, 0, 0],
    end: [31, 122, 61],       // vert de validation, identique à l'aperçu
    rule: [214, 218, 226],
    footer: [107, 114, 128]
  };

  function lineHeight(sizePt) { return sizePt * MM_PER_PT * 1.2; }

  function isSide(doc) {
    return doc.labelPosition === 'left' || doc.labelPosition === 'right';
  }

  /* Place une image dans une boîte sans la déformer. */
  function fitBox(natW, natH, box) {
    var scale = Math.min(box.w / natW, box.h / natH);
    var w = natW * scale;
    var h = natH * scale;
    return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w: w, h: h };
  }

  function labelText(doc, step) {
    var t = step.label || '';
    return doc.uppercase ? t.toUpperCase() : t;
  }

  /* Charge l'image d'une étape : photo locale ou pictogramme ARASAAC. */
  async function loadStepImage(step, mmWidth, nocolor) {
    if (step.photo) {
      var img = await Arasaac.loadImage(step.photo, false);
      return { url: step.photo, w: img.naturalWidth, h: img.naturalHeight, format: 'JPEG' };
    }
    if (step.pictoId) {
      var res = await Arasaac.toDataUrl(step.pictoId, mmWidth, nocolor);
      return { url: res.url, w: res.w, h: res.h, format: 'PNG' };
    }
    return null;
  }

  /* Le texte est réduit jusqu'à tenir dans sa boîte : rien n'est tronqué,
     rien ne chevauche l'image ni le cadre. */
  function drawLabel(pdf, text, lab, maxPt) {
    if (!text || !lab) return;
    var fit = Layout.fitText(text, lab.w, lab.h, maxPt, true);

    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(fit.pt);
    pdf.setTextColor(COLOR.ink[0], COLOR.ink[1], COLOR.ink[2]);

    var lh = lineHeight(fit.pt);
    var blockH = fit.lines.length * lh;
    var top = lab.y + (lab.h - blockH) / 2;
    var x = lab.align === 'left' ? lab.x : lab.x + lab.w / 2;

    for (var i = 0; i < fit.lines.length; i++) {
      pdf.text(fit.lines[i], x, top + lh * (i + 0.5), {
        align: lab.align === 'left' ? 'left' : 'center',
        baseline: 'middle'
      });
    }
  }

  /* Numéro : en haut à gauche, ou centré sur le bord en disposition latérale. */
  function drawBadge(pdf, cx, cy, cellH, n, side) {
    var bx = cx + CELL_PAD / 2 + BADGE_R;
    var by = side ? cy + cellH / 2 : cy + CELL_PAD / 2 + BADGE_R;

    pdf.setFillColor(COLOR.badge[0], COLOR.badge[1], COLOR.badge[2]);
    pdf.circle(bx, by, BADGE_R, 'F');
    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(11);
    pdf.setTextColor(255, 255, 255);
    pdf.text(String(n), bx, by, { align: 'center', baseline: 'middle' });
  }

  /* Flèche épaisse : une hampe puis une pointe, comme sur les supports existants. */
  function drawArrow(pdf, dir, cx, cy, cellW, cellH, gap) {
    pdf.setFillColor(COLOR.arrow[0], COLOR.arrow[1], COLOR.arrow[2]);

    if (dir === 'right') {
      var ax = cx + cellW;
      var ay = cy + cellH / 2;
      pdf.rect(ax, ay - ARROW_SHAFT / 2, gap.x - ARROW_LEN, ARROW_SHAFT, 'F');
      pdf.triangle(ax + gap.x - ARROW_LEN, ay - ARROW_HALF,
                   ax + gap.x - ARROW_LEN, ay + ARROW_HALF,
                   ax + gap.x, ay, 'F');
    } else {
      var bx = cx + cellW / 2;
      var by = cy + cellH;
      pdf.rect(bx - ARROW_SHAFT / 2, by, ARROW_SHAFT, gap.y - ARROW_LEN, 'F');
      pdf.triangle(bx - ARROW_HALF, by + gap.y - ARROW_LEN,
                   bx + ARROW_HALF, by + gap.y - ARROW_LEN,
                   bx, by + gap.y, 'F');
    }
  }

  /* Encadré final « C'est fini ! » : cadre rouge, pastille et coche. */
  function drawEndBox(pdf, x, y, w, h, titlePt) {
    pdf.setDrawColor(COLOR.end[0], COLOR.end[1], COLOR.end[2]);
    pdf.setLineWidth(BORDER_W);
    pdf.roundedRect(x, y, w, h, 3, 3, 'S');

    var r = 4;
    var ecx = x + w / 2 - 22;
    var ecy = y + h / 2;
    pdf.setFillColor(COLOR.end[0], COLOR.end[1], COLOR.end[2]);
    pdf.circle(ecx, ecy, r, 'F');

    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(1.1);
    pdf.setLineCap('round');
    pdf.line(ecx - 1.8, ecy + 0.1, ecx - 0.5, ecy + 1.5);
    pdf.line(ecx - 0.5, ecy + 1.5, ecx + 2, ecy - 1.7);
    pdf.setLineCap('butt');

    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(titlePt * 0.82);
    pdf.setTextColor(COLOR.ink[0], COLOR.ink[1], COLOR.ink[2]);
    pdf.text(Layout.END_TEXT, ecx + r + 5, ecy, { align: 'left', baseline: 'middle' });
  }

  function hasArrow(i, n, cols, doc) {
    if (!doc.showArrows) return null;
    if (doc.orientation === 'vertical') return (i + cols < n) ? 'down' : null;
    var lastInRow = ((i + 1) % cols === 0);
    return (!lastInRow && i + 1 < n) ? 'right' : null;
  }

  /* ─────────────── export ─────────────── */

  /* Hauteur du pied de page et tracé de la mention ARASAAC : partagés par
     tous les types de support, qui doivent tous la porter. */
  function footerHeight(pdf, bodyW) {
    pdf.setFont(Layout.pdfFontName(), 'normal');
    pdf.setFontSize(LICENCE_PT);
    return pdf.splitTextToSize(Layout.LICENCE, bodyW).length * lineHeight(LICENCE_PT) + 3;
  }

  /* Encadré du titre, commun aux cinq supports : rempli de la couleur choisie
     s'il y en a une. Rend l'encre à écrire par-dessus, pour qu'aucun type
     n'ait à connaître la palette ; rend null quand aucune couleur n'est
     demandée, et dans ce cas rien n'est dessiné. */
  function drawTitleBox(pdf, doc, x, y, w, h) {
    var c = Layout.couleur(doc.titleColor);
    if (!c || !(w > 0) || !(h > 0)) return null;
    var fond = Layout.hexToRgb(c.fill);
    pdf.setFillColor(fond[0], fond[1], fond[2]);
    pdf.roundedRect(x, y, w, h, 3, 3, 'F');
    return Layout.hexToRgb(c.ink);
  }

  function drawFooter(pdf, W, H, M) {
    var bodyW = W - 2 * M;
    pdf.setFont(Layout.pdfFontName(), 'normal');
    pdf.setFontSize(LICENCE_PT);
    var lines = pdf.splitTextToSize(Layout.LICENCE, bodyW);
    var licLineH = lineHeight(LICENCE_PT);
    var footTop = H - M - (lines.length * licLineH + 3) + 3;

    pdf.setDrawColor(COLOR.rule[0], COLOR.rule[1], COLOR.rule[2]);
    pdf.setLineWidth(0.25);
    pdf.line(M, footTop - 2.5, W - M, footTop - 2.5);

    pdf.setTextColor(COLOR.footer[0], COLOR.footer[1], COLOR.footer[2]);
    for (var f = 0; f < lines.length; f++) {
      pdf.text(lines[f], W / 2, footTop + licLineH * (f + 0.5),
        { align: 'center', baseline: 'middle' });
    }
  }

  /* Crée le document PDF et y embarque la police si le support en demande
     une qui ne soit pas intégrée au format. Tous les types de support passent
     par ici : c'est le seul endroit où un document est créé. */
  async function newDocument(doc, ctor) {
    var pdf = new ctor({
      unit: 'mm',
      format: doc.format.toLowerCase(),
      orientation: doc.paper === 'landscape' ? 'landscape' : 'portrait',
      compress: true
    });
    Layout.useFont(doc.font);
    await Fonts.preparerPdf(pdf, doc.font);
    return pdf;
  }

  async function build(doc, onProgress) {
    var ctor = global.jspdf && global.jspdf.jsPDF;
    if (!ctor) throw new Error('Bibliothèque PDF introuvable (lib/jspdf.umd.min.js).');

    if (doc.kind === 'week') return TypeWeek.build(doc, onProgress, ctor);
    if (doc.kind === 'month') return TypeMonth.build(doc, onProgress, ctor);
    if (doc.kind === 'cards') return TypeCards.build(doc, onProgress, ctor);
    if (doc.kind === 'tla') return TypeTla.build(doc, onProgress, ctor);

    var pt = Layout.TEXT_PT[doc.textSize] || Layout.TEXT_PT.m;
    var pdf = await newDocument(doc, ctor);

    var W = pdf.internal.pageSize.getWidth();
    var H = pdf.internal.pageSize.getHeight();
    var M = Layout.MARGIN_MM;
    var bodyW = W - 2 * M;

    /* ── en-tête, éventuellement encadré ──
       Une couleur de titre vaut encadré : le texte a besoin de respirer
       dans son bandeau, que le cadre noir soit demandé ou non. */
    var encadre = doc.titleBox || !!Layout.couleur(doc.titleColor);
    var padV = encadre ? 2.5 : 0;
    var padH = encadre ? 4 : 0;
    var headTextW = bodyW - 2 * padH;

    var titleLines = [];
    var subLines = [];
    if (doc.title) {
      pdf.setFont(Layout.pdfFontName(), 'bold');
      pdf.setFontSize(pt.title);
      titleLines = pdf.splitTextToSize(doc.title, headTextW);
    }
    if (doc.subtitle) {
      pdf.setFont(Layout.pdfFontName(), 'bold');
      pdf.setFontSize(pt.subtitle);
      subLines = pdf.splitTextToSize(doc.subtitle, headTextW);
    }

    var headInner = titleLines.length * lineHeight(pt.title);
    if (subLines.length) headInner += 1.5 + subLines.length * lineHeight(pt.subtitle);
    var headH = headInner ? headInner + 2 * padV : 0;
    var headSpace = headH ? headH + 4 : 0;

    /* ── pied de page (licence ARASAAC, toujours présent) ── */
    pdf.setFont(Layout.pdfFontName(), 'normal');
    pdf.setFontSize(LICENCE_PT);
    var licLines = pdf.splitTextToSize(Layout.LICENCE, bodyW);
    var licLineH = lineHeight(LICENCE_PT);
    var footerH = licLines.length * licLineH + 3;

    /* ── grille ── */
    var n = doc.steps.length;
    var cols = Layout.resolveCols(doc, bodyW);
    var rows = Math.ceil(n / cols);
    var gap = Layout.gaps(doc);
    var endSpace = doc.endBox ? END_H + END_GAP : 0;
    var bodyTop = M + headSpace;
    var bodyH = H - M - footerH - bodyTop - endSpace;
    var cellW = (bodyW - (cols - 1) * gap.x) / cols;
    var cellH = Layout.cellHeight(doc, cellW, bodyH, rows);
    var gridH = rows * cellH + (rows - 1) * gap.y;
    var gridTop = bodyTop + Math.max(0, (bodyH - gridH) / 2);

    /* Hauteur de texte réservée, identique pour toutes les étapes. */
    var labelled = doc.steps.map(function (s) { return { label: labelText(doc, s) }; });
    var bandH = Layout.labelBand(doc, labelled, cellW, cellH, pt.label);
    var geom = Layout.cellGeometry(doc, cellW, cellH, bandH);

    /* ── préchargement des images ── */
    var innerImgW = geom.framed ? geom.img.w - 2 * MEDIA_PAD : geom.img.w;
    var images = new Array(n);
    var loadErrors = 0;
    for (var k = 0; k < n; k++) {
      if (onProgress) onProgress(k, n);
      try {
        images[k] = await loadStepImage(doc.steps[k], innerImgW, doc.nocolor);
      } catch (err) {
        images[k] = null;
        if (doc.steps[k].pictoId || doc.steps[k].photo) loadErrors++;
      }
    }
    if (onProgress) onProgress(n, n);

    /* ── en-tête ── */
    if (headH) {
      var encre = drawTitleBox(pdf, doc, M, M, bodyW, headH);
      if (doc.titleBox) {
        pdf.setDrawColor(COLOR.border[0], COLOR.border[1], COLOR.border[2]);
        pdf.setLineWidth(BORDER_W);
        pdf.roundedRect(M, M, bodyW, headH, 3, 3, 'S');
      }
      var y = M + padV;
      if (encre) pdf.setTextColor(encre[0], encre[1], encre[2]);
      else pdf.setTextColor(COLOR.ink[0], COLOR.ink[1], COLOR.ink[2]);
      if (titleLines.length) {
        pdf.setFont(Layout.pdfFontName(), 'bold');
        pdf.setFontSize(pt.title);
        for (var t = 0; t < titleLines.length; t++) {
          pdf.text(titleLines[t], W / 2, y + lineHeight(pt.title) * (t + 0.5),
            { align: 'center', baseline: 'middle' });
        }
        y += titleLines.length * lineHeight(pt.title);
      }
      if (subLines.length) {
        y += 1.5;
        pdf.setFont(Layout.pdfFontName(), 'bold');
        pdf.setFontSize(pt.subtitle);
        for (var s = 0; s < subLines.length; s++) {
          pdf.text(subLines[s], W / 2, y + lineHeight(pt.subtitle) * (s + 0.5),
            { align: 'center', baseline: 'middle' });
        }
      }
    }

    /* ── étapes ── */
    for (var idx = 0; idx < n; idx++) {
      var col = idx % cols;
      var row = Math.floor(idx / cols);
      var cx = M + col * (cellW + gap.x);
      var cy = gridTop + row * (cellH + gap.y);

      if (doc.borders) {
        pdf.setDrawColor(COLOR.border[0], COLOR.border[1], COLOR.border[2]);
        pdf.setLineWidth(BORDER_W);
        pdf.roundedRect(cx, cy, cellW, cellH, 2.5, 2.5, 'S');
      }

      var imgBox = {
        x: cx + geom.img.x, y: cy + geom.img.y,
        w: geom.img.w, h: geom.img.h
      };

      if (geom.framed && doc.borders) {
        pdf.setLineWidth(MEDIA_BORDER_W);
        pdf.roundedRect(imgBox.x, imgBox.y, imgBox.w, imgBox.h, 1.8, 1.8, 'S');
      }

      var pic = images[idx];
      if (pic) {
        var inner = geom.framed
          ? { x: imgBox.x + MEDIA_PAD, y: imgBox.y + MEDIA_PAD,
              w: imgBox.w - 2 * MEDIA_PAD, h: imgBox.h - 2 * MEDIA_PAD }
          : imgBox;
        var placed = fitBox(pic.w, pic.h, inner);
        pdf.addImage(pic.url, pic.format, placed.x, placed.y, placed.w, placed.h);
      }

      if (geom.lab) {
        drawLabel(pdf, labelText(doc, doc.steps[idx]), {
          x: cx + geom.lab.x, y: cy + geom.lab.y,
          w: geom.lab.w, h: geom.lab.h, align: geom.lab.align
        }, pt.label);
      }

      if (doc.showNumbers) drawBadge(pdf, cx, cy, cellH, idx + 1, isSide(doc));

      var dir = hasArrow(idx, n, cols, doc);
      if (dir) drawArrow(pdf, dir, cx, cy, cellW, cellH, gap);
    }

    /* ── encadré final ── */
    if (doc.endBox) {
      var endW = Math.max(70, bodyW * 0.5);
      drawEndBox(pdf, M + (bodyW - endW) / 2, bodyTop + bodyH + END_GAP, endW, END_H, pt.title);
    }

    /* ── pied de page ── */
    var footTop = H - M - footerH + 3;
    pdf.setDrawColor(COLOR.rule[0], COLOR.rule[1], COLOR.rule[2]);
    pdf.setLineWidth(0.25);
    pdf.line(M, footTop - 2.5, W - M, footTop - 2.5);

    pdf.setFont(Layout.pdfFontName(), 'normal');
    pdf.setFontSize(LICENCE_PT);
    pdf.setTextColor(COLOR.footer[0], COLOR.footer[1], COLOR.footer[2]);
    for (var f = 0; f < licLines.length; f++) {
      pdf.text(licLines[f], W / 2, footTop + licLineH * (f + 0.5),
        { align: 'center', baseline: 'middle' });
    }

    return { pdf: pdf, cellW: cellW, cellH: cellH, loadErrors: loadErrors };
  }

  async function exportPdf(doc, onProgress) {
    var built = await build(doc, onProgress);
    var name = Layout.slugify(doc.title) + '-' + doc.format.toLowerCase() + '.pdf';
    if (built.loadErrors && !confirm(built.loadErrors +
        ' image(s) manquante(s). Annulez pour vérifier le support. Télécharger quand même ?')) {
      return { annule: true };
    }
    built.pdf.save(name);

    var warnings = [];
    if (built.loadErrors) {
      warnings.push(built.loadErrors + ' image(s) n\'ont pas pu être téléchargées.');
    }
    if (built.cellW < 34 || built.cellH < 28) {
      warnings.push('Les étapes sont petites : réduisez leur nombre, passez en A3 '
        + 'ou changez le nombre de colonnes.');
    }
    return { name: name, warnings: warnings };
  }

  global.PdfExport = {
    exportPdf: exportPdf,
    newDocument: newDocument,
    build: build,
    footerHeight: footerHeight,
    drawFooter: drawFooter,
    drawTitleBox: drawTitleBox
  };
})(window);
