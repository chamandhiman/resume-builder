import { ResumeData, CustomSection } from '../../types';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import { extractFontFamilyFromCss } from '../../config/fonts';

function stripHtml(html: string | undefined | null): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html || '';
  return tmp.textContent || tmp.innerText || '';
}

function htmlToRuns(html: string): any[] {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const runs: any[] = [];

  function walk(node: Node) {
    if (node.nodeType === 3) {
      const text = node.textContent || '';
      if (text) runs.push(new TextRun({ text }));
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const style = el.getAttribute('style') || '';
    const colorMatch = style.match(/color:\s*([^;]+)/);
    const color = colorMatch ? colorMatch[1].trim() : undefined;

    if (tag === 'b' || tag === 'strong') {
      runs.push(new TextRun({ text: el.textContent || '', bold: true, color }));
    } else if (tag === 'i' || tag === 'em') {
      runs.push(new TextRun({ text: el.textContent || '', italics: true, color }));
    } else if (tag === 'u') {
      runs.push(new TextRun({ text: el.textContent || '', underline: {}, color }));
    } else if (tag === 'span' || tag === 'div') {
      const childRuns: any[] = [];
      el.childNodes.forEach((child) => {
        if (child.nodeType === 3) {
          const text = child.textContent || '';
          if (text) childRuns.push(new TextRun({ text, color }));
        } else if (child.nodeType === 1) {
          const childEl = child as HTMLElement;
          const childTag = childEl.tagName.toLowerCase();
          const childText = childEl.textContent || '';
          const childStyle = childEl.getAttribute('style') || '';
          const childColorMatch = childStyle.match(/color:\s*([^;]+)/);
          const childColor = childColorMatch ? childColorMatch[1].trim() : color;
          if (childTag === 'b' || childTag === 'strong') {
            childRuns.push(new TextRun({ text: childText, bold: true, color: childColor }));
          } else if (childTag === 'i' || childTag === 'em') {
            childRuns.push(new TextRun({ text: childText, italics: true, color: childColor }));
          } else if (childTag === 'u') {
            childRuns.push(new TextRun({ text: childText, underline: {}, color: childColor }));
          } else {
            childRuns.push(new TextRun({ text: childText, color: childColor }));
          }
        }
      });
      if (childRuns.length > 0) {
        runs.push(...childRuns);
      } else if (el.textContent) {
        runs.push(new TextRun({ text: el.textContent, color }));
      }
    } else if (tag === 'br') {
      runs.push(new TextRun({ text: '\n' }));
    } else if (tag === 'font') {
      const fontColor = el.getAttribute('color') || color;
      runs.push(new TextRun({ text: el.textContent || '', color: fontColor }));
    } else {
      runs.push(new TextRun({ text: el.textContent || '', color }));
    }
  }

  tmp.childNodes.forEach(walk);
  return runs.length > 0 ? runs : [new TextRun({ text: html })];
}

export async function exportDOCX(resume: ResumeData, fileName: string): Promise<void> {
  const accentColor = resume.templateId === 'neon-pro' ? '#E8FF5A' : '#3B82F6';
  const primaryFont = extractFontFamilyFromCss(resume.blocks?.[0]?.style?.fontFamily as string | undefined) || 'Arial';

  const contactInfo = [
    resume.personalInfo.email,
    resume.personalInfo.phone,
    resume.personalInfo.location,
    resume.personalInfo.linkedin,
    resume.personalInfo.github,
  ].filter(Boolean).join('  •  ');

  const experienceParagraphs = resume.experience.flatMap((exp) => {
    const headerRuns = [
      new TextRun({ text: stripHtml(exp.position), bold: true, size: 24 }),
      new TextRun({ text: ` at ${stripHtml(exp.company)}`, size: 24 }),
    ];
    const header = new Paragraph({
      children: headerRuns,
      spacing: { before: 200 },
    });

    const meta = new Paragraph({
      children: [
        new TextRun({ text: `${exp.startDate} – ${exp.current ? 'Present' : exp.endDate}`, italics: true, size: 20 }),
        ...(exp.location ? [new TextRun({ text: ` • ${exp.location}`, size: 20 })] : []),
      ],
      spacing: { after: 100 },
    });

    const bullets = exp.description.map(
      (b) =>
        new Paragraph({
          children: [new TextRun({ text: `• ${stripHtml(b)}`, size: 22 })],
          indent: { left: 360 },
          spacing: { before: 60 },
        })
    );

    return [header, meta, ...bullets];
  });

  const educationParagraphs = resume.education.flatMap((edu) => {
    const header = new Paragraph({
      children: [
        new TextRun({ text: stripHtml(edu.degree), bold: true, size: 24 }),
        ...(edu.field ? [new TextRun({ text: ` in ${stripHtml(edu.field)}`, size: 24 })] : []),
      ],
      spacing: { before: 200 },
    });

    const meta = new Paragraph({
      children: [
        new TextRun({ text: stripHtml(edu.institution), size: 22 }),
        ...(edu.startDate || edu.endDate
          ? [
              new TextRun({
                text: ` • ${edu.startDate ?? ''}${edu.startDate && edu.endDate ? ' – ' : ''}${edu.endDate ?? ''}`,
                size: 20,
                italics: true,
              }),
            ]
          : []),
      ],
      spacing: { after: 100 },
    });

    const description = edu.description
      ? new Paragraph({
          children: [new TextRun({ text: stripHtml(edu.description), size: 22 })],
          spacing: { after: 100 },
        })
      : null;

    return [header, meta, ...(description ? [description] : [])];
  });

  const skillsParagraph = new Paragraph({
    children: [new TextRun({ text: resume.skills.map((s) => stripHtml(s.name)).join(', '), size: 22 })],
    spacing: { after: 200 },
  });

  const projectsParagraphs = resume.projects.flatMap((proj) => {
    const header = new Paragraph({
      children: [
        new TextRun({ text: stripHtml(proj.name), bold: true, size: 22 }),
        ...(proj.url ? [new TextRun({ text: ` • ${proj.url}`, size: 20 })] : []),
      ],
      spacing: { before: 200 },
    });

    const body = proj.description?.length
      ? new Paragraph({
          children: [new TextRun({ text: stripHtml(proj.description.join('\n')), size: 22 })],
          spacing: { after: 100 },
        })
      : null;

    const techs = proj.technologies?.length
      ? new Paragraph({
          children: [new TextRun({ text: `Technologies: ${proj.technologies.join(', ')}`, size: 22 })],
          spacing: { after: 100 },
        })
      : null;

    return [header, ...(body ? [body] : []), ...(techs ? [techs] : [])];
  });

  const certificationParagraphs = resume.certifications.map(
    (cert) =>
      new Paragraph({
        children: [
          new TextRun({ text: stripHtml(cert.name), bold: true }),
          ...(cert.issuer ? [new TextRun({ text: ` – ${stripHtml(cert.issuer)}` })] : []),
          ...(cert.date ? [new TextRun({ text: ` (${cert.date})`, italics: true })] : []),
        ],
        spacing: { before: 100 },
      })
  );

  const languageParagraphs = resume.languages.map(
    (lang) =>
      new Paragraph({
        children: [
          new TextRun({ text: stripHtml(lang.name), bold: true }),
          ...(lang.proficiency ? [new TextRun({ text: ` – ${lang.proficiency}` })] : []),
        ],
        spacing: { before: 60 },
      })
  );

  const blockParagraphs = (resume.blocks || []).flatMap((block) => {
    const text = stripHtml(typeof block.content === 'string' ? block.content : '');
    if (!text && block.type !== 'divider' && block.type !== 'spacer') return [];
    switch (block.type) {
      case 'heading':
        return [new Paragraph({ text: text.toUpperCase(), heading: HeadingLevel.HEADING_2, spacing: { before: 300 } })];
      case 'paragraph':
        return [new Paragraph({ children: [new TextRun({ text, size: 22 })], spacing: { after: 100 } })];
      case 'bullet-list':
        return [new Paragraph({ children: [new TextRun({ text: `• ${text}`, size: 22 })], indent: { left: 360 }, spacing: { before: 60 } })];
      case 'numbered-list':
        return [new Paragraph({ children: [new TextRun({ text: `1. ${text}`, size: 22 })], indent: { left: 360 }, spacing: { before: 60 } })];
      case 'divider':
        return [new Paragraph({ text: '─'.repeat(40), spacing: { before: 100, after: 100 } })];
      case 'spacer':
        return [new Paragraph({ text: '', spacing: { before: 100 } })];
      case 'social-links': {
        const items = Array.isArray(block.content) ? block.content : [];
        return items.map((item: any) => {
          const value = stripHtml(String(item.value || '')).trim();
          if (!value) return [];
          return [new Paragraph({ children: [new TextRun({ text: value, size: 22 })], spacing: { before: 40 } })];
        }).flat();
      }
      default:
        return [];
    }
  });

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440,
            },
          },
        },
        children: [
          new Paragraph({
            text: stripHtml(resume.personalInfo.fullName),
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          ...(resume.personalInfo.jobTitle
            ? [
                new Paragraph({
                  text: stripHtml(resume.personalInfo.jobTitle),
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 200 },
                }),
              ]
            : []),
          ...(contactInfo
            ? [
                new Paragraph({
                  text: contactInfo,
                  alignment: AlignmentType.CENTER,
                  spacing: { after: 300 },
                }),
              ]
            : []),
          ...(resume.summary
            ? [
                new Paragraph({
                  text: 'PROFESSIONAL SUMMARY',
                  heading: HeadingLevel.HEADING_2,
                }),
                new Paragraph({
                  children: [new TextRun({ text: stripHtml(resume.summary), size: 22 })],
                  spacing: { after: 200 },
                }),
              ]
            : []),
          new Paragraph({
            text: 'EXPERIENCE',
            heading: HeadingLevel.HEADING_2,
          }),
          ...experienceParagraphs,
          new Paragraph({
            text: 'EDUCATION',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300 },
          }),
          ...educationParagraphs,
          new Paragraph({
            text: 'SKILLS',
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 300 },
          }),
          skillsParagraph,
          ...(resume.projects.length > 0
            ? [
                new Paragraph({
                  text: 'PROJECTS',
                  heading: HeadingLevel.HEADING_2,
                  spacing: { before: 300 },
                }),
                ...projectsParagraphs,
              ]
            : []),
          ...(resume.certifications.length > 0
            ? [
                new Paragraph({
                  text: 'CERTIFICATIONS',
                  heading: HeadingLevel.HEADING_2,
                  spacing: { before: 300 },
                }),
                ...certificationParagraphs,
              ]
            : []),
           ...(resume.languages.length > 0
             ? [
                 new Paragraph({
                   text: 'LANGUAGES',
                   heading: HeadingLevel.HEADING_2,
                   spacing: { before: 300 },
                 }),
                 ...languageParagraphs,
               ]
             : []),
            ...(blockParagraphs.length > 0
              ? [
                  new Paragraph({
                    text: 'CUSTOM CONTENT',
                    heading: HeadingLevel.HEADING_2,
                    spacing: { before: 300 },
                  }),
                  ...blockParagraphs,
                ]
              : []),
            ...(resume.customSections.length > 0
              ? resume.customSections.flatMap((section: CustomSection) => {
                  const items = section.items.map(
                    (item) =>
                      new Paragraph({
                        text: stripHtml(item.content),
                        spacing: { after: 100 },
                      })
                  );
                  return [
                    new Paragraph({
                      text: section.title.toUpperCase(),
                      heading: HeadingLevel.HEADING_2,
                      spacing: { before: 300 },
                    }),
                    ...(items.length > 0 ? items : [new Paragraph({ text: '', spacing: { after: 100 } })]),
                  ];
                })
              : []),
          ],
       },
     ],
   });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${fileName}.docx`);
}
