import { ResumeData, ExportFormat } from '../types';
import { exportPDF } from './export/pdfExportService';
import { exportDOCX } from './export/docxExportService';
import { sanitizeFileName } from './export/fileName';

export interface ExportResult {
  success: boolean;
  error?: string;
}

function stripHtml(html: string | undefined | null): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html || '';
  return tmp.textContent || tmp.innerText || '';
}

export const exportService = {
  async export(format: ExportFormat, data: ResumeData, element: HTMLElement | null, fileName = 'resume'): Promise<ExportResult> {
    try {
      if (!data || !data.personalInfo) {
        return { success: false, error: 'Invalid resume data.' };
      }

      const hasContent = [
        data.summary,
        ...data.experience.map((e: any) => e.company),
        ...data.education.map((e: any) => e.institution),
        ...data.skills.map((s: any) => s.name),
      ].some(Boolean);

      if (!hasContent) {
        return { success: false, error: 'Add some resume content before downloading.' };
      }

      const safeName = sanitizeFileName(fileName || data.personalInfo.fullName || 'resume');

      switch (format) {
        case 'pdf':
          if (!element) return { success: false, error: 'Resume element required for PDF export.' };
          await exportPDF(data, element, safeName);
          return { success: true };
        case 'docx':
          await exportDOCX(data, safeName);
          return { success: true };
        case 'txt':
          exportService.exportTXT(data, safeName);
          return { success: true };
        case 'html':
          exportService.exportHTML(data, safeName);
          return { success: true };
        default:
          return { success: false, error: `Unsupported export format: ${format}` };
      }
    } catch (err) {
      return { success: false, error: 'Unable to generate the file. Please try again.' };
    }
  },

  exportTXT(data: ResumeData, fileName: string): void {
    const lines: string[] = [
      stripHtml(data.personalInfo.fullName).toUpperCase(),
      stripHtml(data.personalInfo.jobTitle),
      '',
      `Email: ${stripHtml(data.personalInfo.email)} | Phone: ${stripHtml(data.personalInfo.phone)} | Location: ${stripHtml(data.personalInfo.location)}`,
      `LinkedIn: ${stripHtml(data.personalInfo.linkedin)} | GitHub: ${stripHtml(data.personalInfo.github)}`,
      '',
      '─'.repeat(60),
      'PROFESSIONAL SUMMARY',
      '─'.repeat(60),
      stripHtml(data.summary),
      '',
      '─'.repeat(60),
      'SKILLS',
      '─'.repeat(60),
      data.skills.map((s: any) => `• ${stripHtml(s.name)}`).join('\n'),
      '',
      '─'.repeat(60),
      'EXPERIENCE',
      '─'.repeat(60),
      ...data.experience.flatMap((exp: any) => [
        `${stripHtml(exp.position)} — ${stripHtml(exp.company)} (${exp.startDate} – ${exp.current ? 'Present' : exp.endDate})`,
        ...exp.description.map((b: any) => `  • ${stripHtml(b)}`),
        '',
      ]),
      '─'.repeat(60),
      'EDUCATION',
      '─'.repeat(60),
      ...data.education.map((edu: any) => `${stripHtml(edu.degree)} — ${stripHtml(edu.institution)} (${edu.startDate ?? ''} – ${edu.endDate ?? ''})`),
      '',
      '─'.repeat(60),
      'PROJECTS',
      '─'.repeat(60),
      ...data.projects.flatMap((p: any) => [
        `${stripHtml(p.name)}${p.url ? ' — ' + p.url : ''}`,
        ...(p.description ? [stripHtml(p.description)] : []),
        '',
      ]),
      '─'.repeat(60),
      'CERTIFICATIONS',
      '─'.repeat(60),
      ...data.certifications.map((c: any) => `• ${stripHtml(c.name)} — ${stripHtml(c.issuer)} (${c.date})`),
      '',
      '─'.repeat(60),
      'LANGUAGES',
      '─'.repeat(60),
      ...data.languages.map((l: any) => `• ${stripHtml(l.name)}: ${l.proficiency}`),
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
    const escapeHtml = (text: string | undefined | null): string => {
      const div = document.createElement('div');
      div.textContent = text || '';
      return div.innerHTML;
    };

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(data.personalInfo.fullName)} — Resume</title>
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
<h1>${escapeHtml(data.personalInfo.fullName)}</h1>
<p class="subtitle">${escapeHtml(data.personalInfo.jobTitle)}</p>
<p class="contact">${escapeHtml(data.personalInfo.email)} | ${escapeHtml(data.personalInfo.phone)} | ${escapeHtml(data.personalInfo.location)}</p>
<p class="contact">${escapeHtml(data.personalInfo.linkedin)} | ${escapeHtml(data.personalInfo.github)}</p>

<h2>Professional Summary</h2>
<p>${data.summary}</p>

<h2>Skills</h2>
<div class="skills-grid">${data.skills.map((s: any) => `<span class="skill-tag">${escapeHtml(s.name)}</span>`).join('')}</div>

<h2>Experience</h2>
${data.experience
  .map(
    (exp: any) => `
<div class="exp-item">
  <div class="exp-header"><span>${escapeHtml(exp.position)}</span><span>${escapeHtml(exp.startDate)} – ${exp.current ? 'Present' : escapeHtml(exp.endDate)}</span></div>
  <div class="exp-company">${escapeHtml(exp.company)}</div>
  <ul>${exp.description.map((b: any) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
</div>`
  )
  .join('')}

<h2>Education</h2>
${data.education
  .map(
    (edu: any) => `
<div class="exp-item">
  <div class="exp-header"><span>${escapeHtml(edu.degree)}</span><span>${escapeHtml(edu.startDate ?? '')} – ${escapeHtml(edu.endDate ?? '')}</span></div>
  <div class="exp-company">${escapeHtml(edu.institution)}${edu.field ? ' · ' + escapeHtml(edu.field) : ''}</div>
</div>`
  )
  .join('')}

<h2>Projects</h2>
${data.projects
  .map(
    (p: any) => `
<div class="exp-item">
  <div class="exp-header"><span>${escapeHtml(p.name)}</span>${p.url ? `<a href="https://${p.url}" target="_blank">${escapeHtml(p.url)}</a>` : ''}</div>
  <div>${escapeHtml(p.description)}</div>
  <div>${(p.technologies || []).map((t: any) => `<span class="skill-tag">${escapeHtml(t)}</span>`).join(' ')}</div>
</div>`
  )
  .join('')}

<h2>Certifications</h2>
<ul>${data.certifications.map((c: any) => `<li><strong>${escapeHtml(c.name)}</strong> — ${escapeHtml(c.issuer)} (${c.date})</li>`).join('')}</ul>

<h2>Languages</h2>
<ul>${data.languages.map((l: any) => `<li>${escapeHtml(l.name)}: ${l.proficiency}</li>`).join('')}</ul>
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
};
