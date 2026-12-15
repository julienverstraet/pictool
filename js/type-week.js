/* type-week.js — planning hebdomadaire.
   Une colonne par jour, avec son code couleur ; les cartes d'activité sont
   rangées à plat dans doc.steps (jour × créneau), ce qui permet de réutiliser
   l'édition du séquentiel. Une ligne « repas » sépare matin et après-midi. */
(function (global) {
  'use strict';

  var COL_GAP = 2;        // écart entre colonnes, en mm
  var PAD = 1.6;          // marge de la colonne autour de ses cartes
  var HEAD_H = 13;        // bandeau du nom du jour
  var MEAL_H = 10;        // ligne « repas »
  var BORDER_W = 0.7;
  var CARD_PAD = 1.6;
  var PHOTO_H = 18;       // hauteur de la photo du jeune, en en-tête

  function slots(doc) { return Layout.weekSlots(doc); }
  function stepIndex(doc, day, slot) { return day * slots(doc) + slot; }

  /* ─────────────── aperçu écran ─────────────── */

  function renderPreview(doc, ctx) {
    var grid = ctx.grid;
    var nDays = doc.dayCount;
    var total = slots(doc);

    grid.className = 'sheet-week';

    var shape = ['week', nDays, doc.rowsMorning, doc.rowsAfternoon, doc.showMeal].join('|');
    ctx.rebuildIfNeeded(shape, function () { build(doc, ctx); });

    /* Après la reconstruction, qui remet le style de la grille à zéro. */
    grid.style.setProperty('--days', nDays);
    grid.style.setProperty('--head-h', HEAD_H);
    grid.style.setProperty('--meal-h', doc.showMeal ? MEAL_H : 0);
    grid.style.gridTemplateColumns = 'repeat(' + nDays + ', minmax(0, 1fr))';
    grid.style.gridTemplateRows = rowTemplate(doc);

    /* contenu des cartes */
    for (var d = 0; d < nDays; d++) {
      for (var s = 0; s < total; s++) {
        var index = stepIndex(doc, d, s);
        var step = doc.steps[index];
        if (!step || !ctx.cells[index]) continue;
        ctx.fillCell(ctx.cells[index], step, index, {
          labelPosition: 'below',
          number: null,
          arrow: null,
          nocolor: doc.nocolor,
          removable: false
        });
      }
    }

    sizeTexts(doc, ctx);
  }

  /* La première ligne englobe la marge haute de la colonne, la dernière est
     une ligne de garde : la grille tient ainsi exactement dans sa hauteur. */
  function rowTemplate(doc) {
    var rows = ['calc((var(--head-h) + ' + PAD + ') * var(--mm))'];
    for (var i = 0; i < doc.rowsMorning; i++) rows.push('minmax(0, 1fr)');
    if (doc.showMeal) rows.push('calc(var(--meal-h) * var(--mm))');
    for (var j = 0; j < doc.rowsAfternoon; j++) rows.push('minmax(0, 1fr)');
    rows.push('calc(' + PAD + ' * var(--mm))');
    return rows.join(' ');
  }

  function build(doc, ctx) {
    var grid = ctx.grid;
    var nDays = doc.dayCount;
    var mealRow = doc.rowsMorning + 2;      // 1 = bandeau du jour
    var total = slots(doc);

    for (var d = 0; d < nDays; d++) {
      var day = Layout.DAYS[d];

      var column = document.createElement('div');
      column.className = 'week-col';
      column.style.gridColumn = String(d + 1);
      column.style.gridRow = '1 / -1';
      column.style.setProperty('--day-fill', day.fill);
      grid.appendChild(column);

      var head = document.createElement('div');
      head.className = 'week-head';
      head.style.gridColumn = String(d + 1);
      head.style.gridRow = '1';
      head.style.setProperty('--day-ink', day.ink);
      head.textContent = day.nom;
      grid.appendChild(head);

      var row = 2;
      for (var s = 0; s < total; s++) {
        if (doc.showMeal && s === doc.rowsMorning) row++;   // saute la ligne repas
        var cell = ctx.cells[stepIndex(doc, d, s)];
        if (!cell) continue;
        cell.style.gridColumn = String(d + 1);
        cell.style.gridRow = String(row);
        grid.appendChild(cell);
        row++;
      }

      if (doc.showMeal) {
        var meal = document.createElement('div');
        meal.className = 'week-meal';
        meal.style.gridColumn = String(d + 1);
        meal.style.gridRow = String(mealRow);
        meal.textContent = doc.mealLabel || 'REPAS';
        grid.appendChild(meal);
      }
    }
  }

  /* Taille des étiquettes : mesurée en millimètres, comme au PDF. */
  function sizeTexts(doc, ctx) {
    var page = ctx.page;
    var pxPerMm = ctx.sheet.clientWidth / page.w;
    if (!pxPerMm) return;

    var nDays = doc.dayCount;
    var total = slots(doc);
    var maxPt = (Layout.TEXT_PT[doc.textSize] || Layout.TEXT_PT.m).label;

    for (var d = 0; d < nDays; d++) {
      for (var s = 0; s < total; s++) {
        var cell = ctx.cells[stepIndex(doc, d, s)];
        if (!cell) continue;
        var rect = cell.getBoundingClientRect();
        var cardW = rect.width / pxPerMm;
        var cardH = rect.height / pxPerMm;
        if (cardW <= 0 || cardH <= 0) continue;

        var box = cardTextBox(cardW, cardH);
        ctx.sizeLabel(cell, ctx.labelText(doc, doc.steps[stepIndex(doc, d, s)]), box, maxPt);
      }
    }
  }

  /* Boîte de texte d'une carte : un tiers de la hauteur, sous l'image. */
  function cardTextBox(cardW, cardH) {
    var inner = { w: cardW - 2 * CARD_PAD, h: cardH - 2 * CARD_PAD };
    return { w: inner.w, h: Math.max(4, inner.h * 0.3), align: 'center' };
  }

  /* ─────────────── PDF ─────────────── */

  async function build_pdf(doc, onProgress, ctor) {
    var pdf = await PdfExport.newDocument(doc, ctor);

    var W = pdf.internal.pageSize.getWidth();
    var H = pdf.internal.pageSize.getHeight();
    var M = Layout.MARGIN_MM;
    var bodyW = W - 2 * M;
    var pt = Layout.TEXT_PT[doc.textSize] || Layout.TEXT_PT.m;

    /* en-tête : titre et photo du jeune */
    var headH = 0;
    if (doc.title) headH = Math.max(headH, pt.title * 0.352778 * 1.25);
    if (doc.photo) headH = Math.max(headH, PHOTO_H);
    if (doc.subtitle) headH += pt.subtitle * 0.352778 * 1.3;
    var headSpace = headH ? headH + 4 : 0;

    var footerH = PdfExport.footerHeight(pdf, bodyW);

    var nDays = doc.dayCount;
    var total = slots(doc);
    var colW = (bodyW - (nDays - 1) * COL_GAP) / nDays;
    var gridTop = M + headSpace;
    var gridH = H - M - footerH - gridTop;

    var mealH = doc.showMeal ? MEAL_H : 0;
    var cardsH = gridH - HEAD_H - mealH - 2 * PAD - (total + (doc.showMeal ? 1 : 0) - 1) * PAD;
    var cardH = Math.max(8, cardsH / total);
    var cardW = colW - 2 * PAD;

    /* préchargement des images */
    var images = new Array(doc.steps.length);
    var loadErrors = 0;
    var imgBoxW = cardW - 2 * CARD_PAD;
    for (var k = 0; k < doc.steps.length; k++) {
      if (onProgress) onProgress(k, doc.steps.length);
      try {
        images[k] = await Arasaac.loadStep(doc.steps[k], imgBoxW, doc.nocolor);
      } catch (err) {
        images[k] = null;
        if (doc.steps[k].pictoId || doc.steps[k].photo) loadErrors++;
      }
    }
    if (onProgress) onProgress(doc.steps.length, doc.steps.length);

    drawHeader(pdf, doc, W, M, headH, pt);

    for (var d = 0; d < nDays; d++) {
      var day = Layout.DAYS[d];
      var cx = M + d * (colW + COL_GAP);
      drawColumn(pdf, doc, day, cx, gridTop, colW, gridH, cardH, pt, images, d);
    }

    PdfExport.drawFooter(pdf, W, H, M);
    return { pdf: pdf, cellW: cardW, cellH: cardH, loadErrors: loadErrors };
  }

  function drawHeader(pdf, doc, W, M, headH, pt) {
    if (!headH) return;
    /* L'encadré d'abord : le titre et la photo se posent par-dessus. */
    var encre = PdfExport.drawTitleBox(pdf, doc, M, M, W - 2 * M, headH);
    var centre = W / 2;
    var photoW = 0;

    if (doc.photo) photoW = PHOTO_H * 0.8;
    var titleW = 0;
    if (doc.title) {
      pdf.setFont(Layout.pdfFontName(), 'bold');
      pdf.setFontSize(pt.title);
      titleW = pdf.getTextWidth(doc.title);
    }
    var totalW = titleW + (photoW ? photoW + 5 : 0);
    var x = centre - totalW / 2;

    if (doc.title) {
      if (encre) pdf.setTextColor(encre[0], encre[1], encre[2]);
      else pdf.setTextColor(0, 0, 0);
      pdf.text(doc.title, x, M + headH / 2, { align: 'left', baseline: 'middle' });
    }
    if (doc.photo) {
      var px = x + titleW + (titleW ? 5 : 0);
      pdf.setDrawColor(0, 0, 0);
      pdf.setLineWidth(0.6);
      try {
        pdf.addImage(doc.photo, 'JPEG', px, M + headH / 2 - PHOTO_H / 2, photoW, PHOTO_H);
      } catch (err) { /* photo illisible : on continue sans */ }
      pdf.rect(px, M + headH / 2 - PHOTO_H / 2, photoW, PHOTO_H, 'S');
    }
    if (doc.subtitle) {
      pdf.setFont(Layout.pdfFontName(), 'bold');
      pdf.setFontSize(pt.subtitle);
      pdf.setTextColor(0, 0, 0);
      pdf.text(doc.subtitle, centre, M + headH + pt.subtitle * 0.352778 * 0.7,
        { align: 'center', baseline: 'middle' });
    }
  }

  function drawColumn(pdf, doc, day, cx, top, colW, colH, cardH, pt, images, dayIndex) {
    var fill = Layout.hexToRgb(day.fill);
    var ink = Layout.hexToRgb(day.ink);

    pdf.setFillColor(fill[0], fill[1], fill[2]);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(BORDER_W);
    pdf.roundedRect(cx, top, colW, colH, 2, 2, 'FD');

    /* bandeau du jour, en blanc */
    var hx = cx + PAD;
    var hw = colW - 2 * PAD;
    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(hx, top + PAD, hw, HEAD_H, 1.6, 1.6, 'FD');

    var fitDay = Layout.fitText(day.nom, hw - 3, HEAD_H - 2, pt.title * 0.8, true);
    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(fitDay.pt);
    pdf.setTextColor(ink[0], ink[1], ink[2]);
    pdf.text(fitDay.lines[0], cx + colW / 2, top + PAD + HEAD_H / 2,
      { align: 'center', baseline: 'middle' });

    var total = slots(doc);
    var y = top + PAD + HEAD_H + PAD;

    for (var s = 0; s < total; s++) {
      if (doc.showMeal && s === doc.rowsMorning) {
        drawMeal(pdf, doc, hx, y, hw, pt);
        y += MEAL_H + PAD;
      }
      var index = stepIndex(doc, dayIndex, s);
      drawCard(pdf, doc, hx, y, hw, cardH, doc.steps[index], images[index], pt);
      y += cardH + PAD;
    }
  }

  function drawMeal(pdf, doc, x, y, w, pt) {
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(BORDER_W);
    pdf.roundedRect(x, y, w, MEAL_H, MEAL_H / 2, MEAL_H / 2, 'FD');

    var text = doc.mealLabel || 'REPAS';
    var fit = Layout.fitText(text, w - 6, MEAL_H - 2, pt.label * 1.1, true);
    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(fit.pt);
    pdf.setTextColor(0, 0, 0);
    pdf.text(fit.lines[0], x + w / 2, y + MEAL_H / 2, { align: 'center', baseline: 'middle' });
  }

  function drawCard(pdf, doc, x, y, w, h, step, image, pt) {
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(BORDER_W);
    pdf.roundedRect(x, y, w, h, 1.6, 1.6, 'FD');

    if (!step) return;
    var box = cardTextBox(w, h);
    var innerX = x + CARD_PAD;
    var innerY = y + CARD_PAD;
    var innerW = w - 2 * CARD_PAD;
    var innerH = h - 2 * CARD_PAD;
    var imgH = innerH - box.h;

    if (image && imgH > 3) {
      var scale = Math.min(innerW / image.w, imgH / image.h);
      var iw = image.w * scale;
      var ih = image.h * scale;
      try {
        pdf.addImage(image.url, image.format,
          innerX + (innerW - iw) / 2, innerY + (imgH - ih) / 2, iw, ih);
      } catch (err) { /* image illisible */ }
    }

    var text = doc.uppercase ? (step.label || '').toUpperCase() : (step.label || '');
    if (!text) return;

    var fit = Layout.fitText(text, box.w, box.h, pt.label, true);
    var lh = fit.pt * 0.352778 * 1.2;
    var blockH = fit.lines.length * lh;
    var topText = innerY + imgH + (box.h - blockH) / 2;

    pdf.setFont(Layout.pdfFontName(), 'bold');
    pdf.setFontSize(fit.pt);
    pdf.setTextColor(0, 0, 0);
    for (var i = 0; i < fit.lines.length; i++) {
      pdf.text(fit.lines[i], x + w / 2, topText + lh * (i + 0.5),
        { align: 'center', baseline: 'middle' });
    }
  }

  global.TypeWeek = {
    renderPreview: renderPreview,
    build: build_pdf,
    stepIndex: stepIndex
  };
})(window);
