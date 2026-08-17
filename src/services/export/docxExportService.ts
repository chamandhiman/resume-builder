import { ResumeData } from '../../types';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell, WidthType, BorderStyle } from 'docx';
import { saveAs } from 'file-saver';

export async function exportDOCX(resume: ResumeData, fileName: string): Promise<void> {
  const accentColor = resume.templateId === 'neon-pro' ? '#E8FF5A' : '#3B82F6';

  const contactInfo = [
    resume.personalInfo.email,
    resume.personalInfo.phone,
    resume.personalInfo.location,
    resume.personalInfo.linkedin,
    resume.personalInfo.github,
  ].filter(Boolean).join('  •  ');

  const experienceParagraphs = resume.experience.flatMap((exp) => {
    const header = new Paragraph({
      children: [
        new TextRun({ text: exp.position, bold: true, size: 24 }),
        new TextRun({ text: ` at ${exp.company}`, size: 24 }),
      ],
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
          text: `• ${b}`,
          indent: { left: 360 },
          spacing: { before: 60 },
        })
    );

    return [header, meta, ...bullets];
  });

  const educationParagraphs = resume.education.flatMap((edu) => {
    const header = new Paragraph({
      children: [
        new TextRun({ text: edu.degree, bold: true, size: 24 }),
        ...(edu.field ? [new TextRun({ text: ` in ${edu.field}`, size: 24 })] : []),
      ],
      spacing: { before: 200 },
    });

    const meta = new Paragraph({
      children: [
        new TextRun({ text: edu.institution, size: 22 }),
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
          text: edu.description,
          spacing: { after: 100 },
        })
      : null;

    return [header, meta, ...(description ? [description] : [])];
  });

  const skillsParagraph = new Paragraph({
    text: resume.skills.map((s) => s.name).join(', '),
    spacing: { after: 200 },
  });

  const projectsParagraphs = resume.projects.flatMap((proj) => {
    const header = new Paragraph({
      children: [
        new TextRun({ text: proj.name, bold: true, size: 22 }),
        ...(proj.url ? [new TextRun({ text: ` • ${proj.url}`, size: 20 })] : []),
      ],
      spacing: { before: 200 },
    });

    const body = proj.description
      ? new Paragraph({
          text: proj.description,
          spacing: { after: 100 },
        })
      : null;

    const techs = proj.technologies?.length
      ? new Paragraph({
          text: `Technologies: ${proj.technologies.join(', ')}`,
          spacing: { after: 100 },
        })
      : null;

    return [header, ...(body ? [body] : []), ...(techs ? [techs] : [])];
  });

  const certificationParagraphs = resume.certifications.map(
    (cert) =>
      new Paragraph({
        children: [
          new TextRun({ text: cert.name, bold: true }),
          ...(cert.issuer ? [new TextRun({ text: ` – ${cert.issuer}` })] : []),
          ...(cert.date ? [new TextRun({ text: ` (${cert.date})`, italics: true })] : []),
        ],
        spacing: { before: 100 },
      })
  );

  const languageParagraphs = resume.languages.map(
    (lang) =>
      new Paragraph({
        children: [
          new TextRun({ text: lang.name, bold: true }),
          ...(lang.proficiency ? [new TextRun({ text: ` – ${lang.proficiency}` })] : []),
        ],
        spacing: { before: 60 },
      })
  );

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
            text: resume.personalInfo.fullName,
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          ...(resume.personalInfo.jobTitle
            ? [
                new Paragraph({
                  text: resume.personalInfo.jobTitle,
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
                  text: resume.summary,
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
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${fileName}.docx`);
}
