import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ResumeData } from '../../types';
import TemplateRenderer from '../templates/TemplateRenderer';
import { exportPDF } from '../../services/export/pdfExportService';

interface Props {
  resume: ResumeData;
  fileName: string;
  onComplete: (success: boolean, error?: string) => void;
}

const OffscreenPdfExport: React.FC<Props> = ({ resume, fileName, onComplete }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    const raf = requestAnimationFrame(() => {
      if (cancelled) return;
      (async () => {
        try {
          const el = containerRef.current;
          if (!el) {
            if (!cancelled) onComplete(false, 'Resume element required for PDF export.');
            return;
          }
          await exportPDF(resume, el, fileName);
          if (!cancelled) onComplete(true);
        } catch {
          if (!cancelled) onComplete(false, 'Unable to generate PDF. Please try again.');
        }
      })();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [mounted, resume, fileName, onComplete]);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ position: 'fixed', left: '-9999px', top: 0, width: '794px', background: '#ffffff', zIndex: -1 }}>
      <div ref={containerRef} className="resume-a4">
        <TemplateRenderer templateId={resume.templateId} resume={resume} />
      </div>
    </div>
  );
};

export default OffscreenPdfExport;
