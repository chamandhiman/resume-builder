import type { ResumeBlock } from '../types';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PAGE_PADDING_PX = 38;
const USABLE_HEIGHT_PX = A4_HEIGHT_PX - PAGE_PADDING_PX * 2;

export interface PaginatedPages {
  pages: ResumeBlock[][];
  pageBreakIndices: number[];
}

export function paginateResumeBlocks(blocks: ResumeBlock[]): PaginatedPages {
  if (!blocks || blocks.length === 0) {
    return { pages: [blocks || []], pageBreakIndices: [0] };
  }

  const sections = groupIntoSections(blocks);
  const measured = sections.map((section) => ({
    section,
    height: estimateSectionHeight(section),
  }));

  const pages: ResumeBlock[][] = [];
  let currentPage: ResumeBlock[] = [];
  let currentHeight = 0;

  measured.forEach(({ section, height }) => {
    if (currentHeight + height > USABLE_HEIGHT_PX && currentPage.length > 0) {
      pages.push(currentPage);
      currentPage = [];
      currentHeight = 0;
    }
    currentPage.push(...section);
    currentHeight += height;
  });

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  const pageBreakIndices: number[] = [0];
  pages.forEach((page, index) => {
    if (index > 0) {
      pageBreakIndices.push(pageBreakIndices[index - 1] + pages[index - 1].length);
    }
  });

  return { pages, pageBreakIndices };
}

interface SectionedBlock {
  section: ResumeBlock[];
  height: number;
}

function groupIntoSections(blocks: ResumeBlock[]): ResumeBlock[][] {
  const sections: ResumeBlock[][] = [];
  let currentSection: ResumeBlock[] = [];
  let currentType: string | null = null;

  blocks.forEach((block) => {
    const blockType = block.type;
    if (currentType !== blockType) {
      if (currentSection.length > 0) {
        sections.push(currentSection);
      }
      currentSection = [block];
      currentType = blockType;
    } else {
      currentSection.push(block);
    }
  });

  if (currentSection.length > 0) {
    sections.push(currentSection);
  }

  return sections;
}

function estimateSectionHeight(section: ResumeBlock[]): number {
  if (section.length === 0) return 0;

  const firstBlock = section[0];
  const baseStyle = (firstBlock.style || {}) as Record<string, unknown>;
  const fontSize = typeof baseStyle.fontSize === 'number' ? baseStyle.fontSize : 12;
  const lineHeight = typeof baseStyle.lineHeight === 'number' ? baseStyle.lineHeight : 1.5;
  const padding = typeof baseStyle.padding === 'number' ? baseStyle.padding : 12;
  const marginBottom = typeof baseStyle.marginBottom === 'number' ? baseStyle.marginBottom : 10;

  let totalTextHeight = 0;

  section.forEach((block) => {
    const content = block.content;
    if (typeof content === 'string') {
      const lines = Math.max(1, Math.ceil(content.length / 80));
      totalTextHeight += lines * fontSize * lineHeight;
    } else if (Array.isArray(content)) {
      content.forEach((item: unknown) => {
        if (item && typeof item === 'object') {
          const record = item as Record<string, unknown>;
          const desc = record.description;
          if (Array.isArray(desc)) {
            desc.forEach((line: unknown) => {
              const str = typeof line === 'string' ? line : String(line || '');
              const lines = Math.max(1, Math.ceil(str.length / 80));
              totalTextHeight += lines * fontSize * lineHeight;
            });
          } else if (typeof desc === 'string' && desc.trim()) {
            const lines = Math.max(1, Math.ceil(desc.length / 80));
            totalTextHeight += lines * fontSize * lineHeight;
          }
          const name = record.name;
          if (typeof name === 'string' && name.trim()) {
            totalTextHeight += fontSize * lineHeight;
          }
          const position = record.position;
          if (typeof position === 'string' && position.trim()) {
            totalTextHeight += fontSize * lineHeight * 0.9;
          }
        }
      });
    }
  });

  const headingHeight = ['heading', 'summary'].includes(firstBlock.type) ? fontSize * 2.5 : 0;
  const itemSpacing = section.length > 1 ? (section.length - 1) * 6 : 0;
  const total = headingHeight + padding * 2 + totalTextHeight + marginBottom + itemSpacing;

  return Math.max(60, total);
}
