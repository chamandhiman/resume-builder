// exportService.ts
// Handles PDF, DOCX, TXT, HTML exports

import { ResumeData, ExportFormat } from '../types';

export const exportService = {
  async exportPDF(resumeElement: HTMLElement, fileName: string): Promise<void> {
    const { default: html2canvas } = await import('html2canvas');
    const { default: jsPDF } = await import('jspdf');

    const canvas = await html2canvas(resumeElement, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = pageWidth;
    const imgHeight = (canvas.height * pageWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(`${fileName}.pdf`);
  },

  async exportDOCX(data: ResumeData, fileName: string): Promise<void> {
    const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } = await import('docx');
    const { saveAs } = await import('file-saver');

    const skillsText = data.skills.map((s) => `${s.name} (${'★'.repeat(s.level)}${'☆'.repeat(5 - s.level)})`).join(' • ');

    const experienceParas = data.experience.flatMap((exp) => [
      new Paragraph({
        children: [
          new TextRun({ text: exp.title, bold: true, size: 24 }),
          new TextRun({ text: ` — ${exp.company}`, size: 24 }),
          new TextRun({ text: `  ${exp.startDate} – ${exp.endDate}`, italics: true, size: 20 }),
        ],
        spacing: { before: 200 },
      }),
      ...exp.bullets.map(
        (b) =>
          new Paragraph({
            text: `• ${b}`,
            indent: { left: 360 },
            spacing: { before: 60 },
          })
      ),
    ]);

    const educationParas = data.education.flatMap((edu) => [
      new Paragraph({
        children: [
          new TextRun({ text: edu.degree, bold: true, size: 24 }),
          new TextRun({ text: ` — ${edu.school}`, size: 24 }),
          new TextRun({ text: `  ${edu.startDate} – ${edu.endDate}`, italics: true, size: 20 }),
        ],
        spacing: { before: 200 },
      }),
    ]);

    const doc = new Document({
      sections: [
        {
          properties: {},
          children: [
            new Paragraph({
              text: data.name,
              heading: HeadingLevel.HEADING_1,
              alignment: AlignmentType.CENTER,
            }),
            new Paragraph({
              text: data.title,
              alignment: AlignmentType.CENTER,
              spacing: { after: 200 },
            }),
            new Paragraph({
              children: [
                new TextRun(`📧 ${data.contact.email}  `),
                new TextRun(`📞 ${data.contact.phone}  `),
                new TextRun(`📍 ${data.contact.location}`),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 300 },
            }),
            new Paragraph({ text: 'PROFESSIONAL SUMMARY', heading: HeadingLevel.HEADING_2 }),
            new Paragraph({ text: data.summary, spacing: { after: 200 } }),
            new Paragraph({ text: 'SKILLS', heading: HeadingLevel.HEADING_2 }),
            new Paragraph({ text: skillsText, spacing: { after: 200 } }),
            new Paragraph({ text: 'EXPERIENCE', heading: HeadingLevel.HEADING_2 }),
            ...experienceParas,
            new Paragraph({ text: 'EDUCATION', heading: HeadingLevel.HEADING_2, spacing: { before: 300 } }),
            ...educationParas,
            new Paragraph({ text: 'CERTIFICATIONS', heading: HeadingLevel.HEADING_2, spacing: { before: 300 } }),
            ...data.certifications.map(
              (c) =>
                new Paragraph({
                  children: [
                    new TextRun({ text: c.name, bold: true }),
                    new TextRun(` — ${c.issuer}, ${c.date}`),
                  ],
                  spacing: { before: 100 },
                })
            ),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `${fileName}.docx`);
  },

  exportTXT(data: ResumeData, fileName: string): void {
    const lines: string[] = [
      data.name.toUpperCase(),
      data.title,
      '',
      `Email: ${data.contact.email} | Phone: ${data.contact.phone} | Location: ${data.contact.location}`,
      `LinkedIn: ${data.contact.linkedin} | GitHub: ${data.contact.github}`,
      '',
      '─'.repeat(60),
      'PROFESSIONAL SUMMARY',
      '─'.repeat(60),
      data.summary,
      '',
      '─'.repeat(60),
      'SKILLS',
      '─'.repeat(60),
      data.skills.map((s) => `• ${s.name}`).join('\n'),
      '',
      '─'.repeat(60),
      'EXPERIENCE',
      '─'.repeat(60),
      ...data.experience.flatMap((exp) => [
        `${exp.title} — ${exp.company} (${exp.startDate} – ${exp.endDate})`,
        ...exp.bullets.map((b) => `  • ${b}`),
        '',
      ]),
      '─'.repeat(60),
      'EDUCATION',
      '─'.repeat(60),
      ...data.education.map((edu) => `${edu.degree} — ${edu.school} (${edu.startDate} – ${edu.endDate})${edu.gpa ? ' | GPA: ' + edu.gpa : ''}`),
      '',
      '─'.repeat(60),
      'PROJECTS',
      '─'.repeat(60),
      ...data.projects.flatMap((p) => [
        `${p.name}${p.url ? ' — ' + p.url : ''}`,
        ...p.bullets.map((b) => `  • ${b}`),
        '',
      ]),
      '─'.repeat(60),
      'CERTIFICATIONS',
      '─'.repeat(60),
      ...data.certifications.map((c) => `• ${c.name} — ${c.issuer} (${c.date})`),
      '',
      '─'.repeat(60),
      'LANGUAGES',
      '─'.repeat(60),
      ...data.languages.map((l) => `• ${l.language}: ${l.proficiency}`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  },

  exportHTML(data: ResumeData, fileName: string): void {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${data.name} — Resume</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; color: #1a1a1a; }
  h1 { font-size: 2.2rem; margin: 0; }
  h2 { font-size: 1rem; text-transform: uppercase; letter-spacing: 2px; border-bottom: 2px solid #E8FF5A; padding-bottom: 4px; margin-top: 2rem; }
  .subtitle { font-size: 1.1rem; color: #555; margin: 4px 0 16px; }
  .contact { color: #555; font-size: 0.9rem; }
  .exp-item { margin-bottom: 1rem; }
  .exp-header { display: flex; justify-content: space-between; font-weight: 600; }
  .exp-company { color: #555; }
  ul { padding-left: 1.2rem; }
  li { margin-bottom: 4px; color: #333; }
  .skills-grid { display: flex; flex-wrap: wrap; gap: 8px; }
  .skill-tag { background: #f3f4f6; padding: 4px 12px; border-radius: 20px; font-size: 0.85rem; }
</style>
</head>
<body>
<h1>${data.name}</h1>
<p class="subtitle">${data.title}</p>
<p class="contact">${data.contact.email} | ${data.contact.phone} | ${data.contact.location}</p>
<p class="contact">${data.contact.linkedin} | ${data.contact.github}</p>

<h2>Professional Summary</h2>
<p>${data.summary}</p>

<h2>Skills</h2>
<div class="skills-grid">${data.skills.map((s) => `<span class="skill-tag">${s.name}</span>`).join('')}</div>

<h2>Experience</h2>
${data.experience
  .map(
    (exp) => `
<div class="exp-item">
  <div class="exp-header"><span>${exp.title}</span><span>${exp.startDate} – ${exp.endDate}</span></div>
  <div class="exp-company">${exp.company}</div>
  <ul>${exp.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
</div>`
  )
  .join('')}

<h2>Education</h2>
${data.education
  .map(
    (edu) => `
<div class="exp-item">
  <div class="exp-header"><span>${edu.degree}</span><span>${edu.startDate} – ${edu.endDate}</span></div>
  <div class="exp-company">${edu.school}${edu.gpa ? ' | GPA: ' + edu.gpa : ''}</div>
</div>`
  )
  .join('')}

<h2>Projects</h2>
${data.projects
  .map(
    (p) => `
<div class="exp-item">
  <div class="exp-header"><span>${p.name}</span>${p.url ? `<a href="https://${p.url}" target="_blank">${p.url}</a>` : ''}</div>
  <ul>${p.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
</div>`
  )
  .join('')}

<h2>Certifications</h2>
<ul>${data.certifications.map((c) => `<li><strong>${c.name}</strong> — ${c.issuer} (${c.date})</li>`).join('')}</ul>

<h2>Languages</h2>
<ul>${data.languages.map((l) => `<li>${l.language}: ${l.proficiency}</li>`).join('')}</ul>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName}.html`;
    a.click();
    URL.revokeObjectURL(url);
  },

  async export(format: ExportFormat, data: ResumeData, element: HTMLElement | null, fileName = 'resume'): Promise<void> {
    switch (format) {
      case 'pdf':
        if (!element) throw new Error('Resume element required for PDF export');
        await this.exportPDF(element, fileName);
        break;
      case 'docx':
        await this.exportDOCX(data, fileName);
        break;
      case 'txt':
        this.exportTXT(data, fileName);
        break;
      case 'html':
        this.exportHTML(data, fileName);
        break;
    }
  },
};
