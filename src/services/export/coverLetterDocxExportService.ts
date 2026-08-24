import { CoverLetter } from '../../types';
import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';

export async function exportCoverLetterDOCX(coverLetter: CoverLetter, fileName: string): Promise<void> {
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
            text: coverLetter.senderName,
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.LEFT,
          }),
          new Paragraph({
            text: coverLetter.senderEmail,
            alignment: AlignmentType.LEFT,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: coverLetter.senderPhone,
            alignment: AlignmentType.LEFT,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
            alignment: AlignmentType.LEFT,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: coverLetter.recipientName,
            alignment: AlignmentType.LEFT,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: coverLetter.companyName,
            alignment: AlignmentType.LEFT,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: coverLetter.jobTitle,
            alignment: AlignmentType.LEFT,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: `Subject: Application for ${coverLetter.jobTitle} Position`,
            alignment: AlignmentType.LEFT,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: `Dear ${coverLetter.recipientName || 'Hiring Manager'},`,
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [new TextRun({ text: coverLetter.opening, size: 22 })],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [new TextRun({ text: coverLetter.body, size: 22 })],
            spacing: { after: 200 },
          }),
          new Paragraph({
            children: [new TextRun({ text: coverLetter.closing, size: 22 })],
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: 'Sincerely,',
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: coverLetter.senderName,
            alignment: AlignmentType.LEFT,
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${fileName}.docx`);
}
