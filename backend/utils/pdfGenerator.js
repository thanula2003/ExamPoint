const PDFDocument = require('pdfkit');

const PURPLE = '#6C4FE0';
const DARK = '#211B33';
const GREY = '#6B6480';
const GREEN = '#2E9B6B';
const ROSE = '#C24560';
const AMBER = '#B8860B';
const LIGHT_BG = '#F6F3FC';
const BORDER = '#E7E1F5';
const GREEN_SOFT_HEX = '#E7F6EE';
const ROSE_SOFT_HEX = '#FBEAEE';

function sanitizeFilename(name = 'exam') {
  return name.replace(/[^a-z0-9]+/gi, '_').slice(0, 60);
}

/* ------------------------------------------------------------------ */
/* Teacher-facing: full class results sheet, ranked by score          */
/* ------------------------------------------------------------------ */

function generateResultsPDF(res, { exam, subject, grade, className, results }) {
  const doc = new PDFDocument({ size: 'A4', margin: 40, bufferPages: true });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${sanitizeFilename(exam.title)}_results.pdf"`
  );
  doc.pipe(res);

  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  // ===== Header band =====
  doc.rect(0, 0, doc.page.width, 90).fill(PURPLE);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(22).text('ExamPoint', 40, 28);
  doc.font('Helvetica').fontSize(10).fillColor('#EDE8FB').text('Official Exam Result Sheet', 40, 54);

  const genDate = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  doc.font('Helvetica').fontSize(9).fillColor('#EDE8FB')
    .text(`Generated: ${genDate}`, 0, 30, { align: 'right', width: pageWidth + 40 });

  // ===== Exam info =====
  doc.fillColor(DARK).font('Helvetica-Bold').fontSize(16).text(exam.title, 40, 110);
  doc.moveDown(0.3);
  doc.font('Helvetica').fontSize(10).fillColor(GREY);
  const infoLine = [subject, grade, className].filter(Boolean).join('  •  ');
  if (infoLine) doc.text(infoLine, 40);
  doc.text(`Date: ${exam.exam_date}   Time: ${exam.start_time} – ${exam.end_time}`, 40);

  doc.moveDown(1);

  // ===== Stats boxes =====
  const total = results.length;
  const avg = total
    ? results.reduce((s, r) => s + (r.score / (r.total_questions || 1)) * 100, 0) / total
    : 0;
  const sorted = [...results].sort((a, b) => b.score - a.score);
  const top = sorted[0];
  const passCount = results.filter(
    (r) => (r.total_questions ? (r.score / r.total_questions) * 100 : 0) >= 40
  ).length;
  const passRate = total ? Math.round((passCount / total) * 100) : 0;

  const statY = doc.y + 5;
  const boxW = (pageWidth - 3 * 10) / 4;
  const stats = [
    { label: 'Submissions', value: `${total}` },
    { label: 'Class Average', value: `${avg.toFixed(1)}%` },
    { label: 'Top Score', value: top ? `${top.score}/${top.total_questions}` : '—' },
    { label: 'Pass Rate', value: `${passRate}%` },
  ];

  stats.forEach((s, i) => {
    const x = 40 + i * (boxW + 10);
    doc.roundedRect(x, statY, boxW, 50, 6).fillAndStroke(LIGHT_BG, BORDER);
    doc.fillColor(PURPLE).font('Helvetica-Bold').fontSize(16)
      .text(s.value, x, statY + 10, { width: boxW, align: 'center' });
    doc.fillColor(GREY).font('Helvetica').fontSize(8.5)
      .text(s.label, x, statY + 32, { width: boxW, align: 'center' });
  });

  doc.y = statY + 70;

  // ===== Results table =====
  const colX = { rank: 45, name: 80, email: 225, reg: 375, score: 455, pct: 505 };
  const rowH = 24;
  let y = doc.y;
  const tableTop = y;

  function drawHeaderRow(yy) {
    doc.rect(40, yy, pageWidth, rowH).fill(PURPLE);
    doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9);
    doc.text('#', colX.rank, yy + 7, { width: 30 });
    doc.text('Name', colX.name, yy + 7, { width: 140 });
    doc.text('Email', colX.email, yy + 7, { width: 145 });
    doc.text('Reg. No', colX.reg, yy + 7, { width: 75 });
    doc.text('Score', colX.score, yy + 7, { width: 45, align: 'right' });
    doc.text('%', colX.pct, yy + 7, { width: 35, align: 'right' });
  }

  drawHeaderRow(y);
  y += rowH;

  if (sorted.length === 0) {
    doc.rect(40, y, pageWidth, 40).fill('#FFFFFF');
    doc.fillColor(GREY).font('Helvetica').fontSize(10)
      .text('No submissions for this exam yet.', 40, y + 14, { width: pageWidth, align: 'center' });
    y += 40;
  }

  sorted.forEach((r, i) => {
    if (y + rowH > doc.page.height - 60) {
      doc.addPage();
      y = 40;
      drawHeaderRow(y);
      y += rowH;
    }
    const pct = r.total_questions ? Math.round((r.score / r.total_questions) * 100) : 0;
    const bg = i % 2 === 0 ? '#FFFFFF' : LIGHT_BG;
    doc.rect(40, y, pageWidth, rowH).fill(bg);

    doc.fillColor(DARK).font('Helvetica').fontSize(9);
    doc.text(`${i + 1}`, colX.rank, y + 7, { width: 30 });
    doc.text(r.name || '', colX.name, y + 7, { width: 140, ellipsis: true });
    doc.text(r.email || '', colX.email, y + 7, { width: 145, ellipsis: true });
    doc.text(r.registration_number || '-', colX.reg, y + 7, { width: 75, ellipsis: true });

    doc.font('Helvetica-Bold').fillColor(pct >= 40 ? GREEN : ROSE);
    doc.text(`${r.score}/${r.total_questions}`, colX.score, y + 7, { width: 45, align: 'right' });
    doc.text(`${pct}%`, colX.pct, y + 7, { width: 35, align: 'right' });

    y += rowH;
  });

  doc.rect(40, tableTop, pageWidth, y - tableTop).stroke(BORDER);

  // ===== Footer on every page =====
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.fontSize(8).fillColor(GREY).text(
      `ExamPoint — Confidential result sheet — Page ${i + 1} of ${range.count}`,
      40,
      doc.page.height - 40,
      { width: pageWidth, align: 'center' }
    );
  }

  doc.end();
}

/* ------------------------------------------------------------------ */
/* Student-facing: individual result with a per-question breakdown    */
/* ------------------------------------------------------------------ */

function generateStudentResultPDF(res, { exam, subject, grade, className, student, submission, questions }) {
  const doc = new PDFDocument({ size: 'A4', margin: 40, bufferPages: true });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${sanitizeFilename(exam.title)}_${sanitizeFilename(student.name)}_result.pdf"`
  );
  doc.pipe(res);

  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  // ===== Header band =====
  doc.rect(0, 0, doc.page.width, 90).fill(PURPLE);
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(22).text('ExamPoint', 40, 28);
  doc.font('Helvetica').fontSize(10).fillColor('#EDE8FB').text('Student Result Sheet', 40, 54);

  const genDate = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
  doc.font('Helvetica').fontSize(9).fillColor('#EDE8FB')
    .text(`Generated: ${genDate}`, 0, 30, { align: 'right', width: pageWidth + 40 });

  // ===== Student + exam info =====
  doc.fillColor(DARK).font('Helvetica-Bold').fontSize(15).text(exam.title, 40, 108);
  doc.font('Helvetica').fontSize(10).fillColor(GREY);
  const infoLine = [subject, grade, className].filter(Boolean).join('  •  ');
  if (infoLine) doc.text(infoLine, 40);
  doc.text(`Date: ${exam.exam_date}   Time: ${exam.start_time} – ${exam.end_time}`, 40);

  doc.moveDown(0.4);
  doc.font('Helvetica-Bold').fontSize(11).fillColor(DARK).text(student.name, 40);
  doc.font('Helvetica').fontSize(9.5).fillColor(GREY);
  const studentLine = [student.email, student.registration_number].filter(Boolean).join('   •   ');
  doc.text(studentLine, 40);

  doc.moveDown(0.8);

  // ===== Score stat boxes =====
  const total = submission.total_questions || questions.length || 0;
  const score = submission.score || 0;
  const incorrectCount = questions.filter((q) => q.selected_option && !q.is_correct).length;
  const unansweredCount = questions.filter((q) => !q.selected_option).length;
  const pct = total ? Math.round((score / total) * 100) : 0;

  const statY = doc.y + 5;
  const boxW = (pageWidth - 3 * 10) / 4;
  const stats = [
    { label: 'Score', value: `${score}/${total}` },
    { label: 'Percentage', value: `${pct}%` },
    { label: 'Incorrect', value: `${incorrectCount}` },
    { label: 'Unanswered', value: `${unansweredCount}` },
  ];

  stats.forEach((s, i) => {
    const x = 40 + i * (boxW + 10);
    doc.roundedRect(x, statY, boxW, 50, 6).fillAndStroke(LIGHT_BG, BORDER);
    doc.fillColor(i === 0 || i === 1 ? (pct >= 40 ? GREEN : ROSE) : PURPLE)
      .font('Helvetica-Bold').fontSize(16)
      .text(s.value, x, statY + 10, { width: boxW, align: 'center' });
    doc.fillColor(GREY).font('Helvetica').fontSize(8.5)
      .text(s.label, x, statY + 32, { width: boxW, align: 'center' });
  });

  doc.y = statY + 68;

  // ===== Pass/fail badge =====
  doc.font('Helvetica-Bold').fontSize(11)
    .fillColor(pct >= 40 ? GREEN : ROSE)
    .text(pct >= 40 ? '● PASS' : '● NOT PASSED', 40, doc.y);
  doc.moveDown(1);

  // ===== Per-question breakdown =====
  doc.font('Helvetica-Bold').fontSize(12).fillColor(DARK).text('Question-by-Question Review', 40, doc.y);
  doc.moveDown(0.5);

  const optWidth = pageWidth - 20;

  questions.forEach((q, i) => {
    const optionLetters = ['A', 'B', 'C', 'D'];
    const optionTexts = [q.option_a, q.option_b, q.option_c, q.option_d];

    // Estimate block height to decide on a page break before drawing.
    const qHeight = doc.heightOfString(`Q${i + 1}. ${q.question_text}`, {
      width: optWidth,
      font: 'Helvetica-Bold',
      fontSize: 10.5,
    });
    const estBlockHeight = qHeight + 4 * 16 + 30;

    if (doc.y + estBlockHeight > doc.page.height - 60) {
      doc.addPage();
      doc.y = 40;
    }

    const blockTop = doc.y;

    // Question text
    doc.font('Helvetica-Bold').fontSize(10.5).fillColor(DARK)
      .text(`Q${i + 1}. ${q.question_text}`, 40, blockTop, { width: optWidth });

    let y = doc.y + 4;

    // Options
    optionLetters.forEach((letter, idx) => {
      const isCorrectOpt = q.correct_option === letter;
      const isSelectedOpt = q.selected_option === letter;

      let bg = null;
      let textColor = DARK;
      let marker = '';

      if (isCorrectOpt) {
        bg = GREEN_SOFT_HEX;
        textColor = GREEN;
        marker = ' \u2713 Correct answer';
      }
      if (isSelectedOpt && !isCorrectOpt) {
        bg = ROSE_SOFT_HEX;
        textColor = ROSE;
        marker = ' \u2717 Your answer';
      } else if (isSelectedOpt && isCorrectOpt) {
        marker = ' \u2713 Your answer (Correct)';
      }

      const lineText = `${letter}) ${optionTexts[idx]}${marker}`;
      const lineH = doc.heightOfString(lineText, { width: optWidth - 10, font: 'Helvetica', fontSize: 9.5 });

      if (bg) {
        doc.rect(46, y - 2, optWidth - 6, lineH + 4).fill(bg);
      }
      doc.font(isCorrectOpt || isSelectedOpt ? 'Helvetica-Bold' : 'Helvetica')
        .fontSize(9.5).fillColor(bg ? textColor : GREY)
        .text(lineText, 50, y, { width: optWidth - 10 });

      y = doc.y + 3;
    });

    if (!q.selected_option) {
      doc.font('Helvetica-Oblique').fontSize(9).fillColor(AMBER)
        .text('Not answered', 50, y);
      y = doc.y + 3;
    }

    doc.moveTo(40, y + 4).lineTo(40 + pageWidth, y + 4).strokeColor(BORDER).stroke();
    doc.y = y + 12;
  });

  // ===== Footer on every page =====
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.fontSize(8).fillColor(GREY).text(
      `ExamPoint — ${student.name} — Page ${i + 1} of ${range.count}`,
      40,
      doc.page.height - 40,
      { width: pageWidth, align: 'center' }
    );
  }

  doc.end();
}

module.exports = { generateResultsPDF, generateStudentResultPDF };