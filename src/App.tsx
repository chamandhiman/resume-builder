import React, { useEffect, useRef, useState } from 'react';
import { templates } from './data/templates';
import TemplateRenderer from './components/templates/TemplateRenderer';
import { defaultResumeData } from './data/defaultResume';
import { ResumeData } from './types';
import { resumeStorage } from './services/resumeStorage';
import { exportService } from './services/exportService';
import Header from './components/layout/Header';
import TemplatePanel from './components/layout/TemplatePanel';

const App: React.FC = () => {
  const [data, setData] = useState<ResumeData>(() => resumeStorage.load());
  const [selectedTemplate, setSelectedTemplate] = useState<string>(templates[0].id);
  const [zoom, setZoom] = useState<number>(1);
  const resumeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    resumeStorage.save(data);
  }, [data]);

  const handleDataChange = (updater: (prev: ResumeData) => ResumeData) => {
    setData((prev) => updater(prev));
  };

  const exportPDF = async () => {
    await exportService.export('pdf', data, resumeRef.current, `${data.name.replace(/\s+/g, '_')}-resume`);
  };

  const exportDocx = async () => {
    await exportService.export('docx', data, resumeRef.current, `${data.name.replace(/\s+/g, '_')}-resume`);
  };

  const exportTXT = () => exportService.export('txt', data, null, `${data.name.replace(/\s+/g, '_')}-resume`);
  const exportHTML = () => exportService.export('html', data, null, `${data.name.replace(/\s+/g, '_')}-resume`);

  return (
    <div className="app-layout">
      <Header
        resumeTitle={`${data.name} — ${data.title}`}
        onExportPDF={exportPDF}
        onExportDOCX={exportDocx}
        onExportTXT={exportTXT}
        onExportHTML={exportHTML}
      />

      <div className="toolbar" />

      <div className="main-content">
        <div className="canvas-area">
          <div className="resume-canvas-wrapper" style={{ transform: `scale(${zoom})` }}>
            <div className="resume-a4" ref={resumeRef}>
              <TemplateRenderer templateId={selectedTemplate} data={data} onDataChange={handleDataChange} />
            </div>
          </div>
        </div>

        <TemplatePanel
          templates={templates}
          selected={selectedTemplate}
          onSelect={(t) => setSelectedTemplate(t)}
        />
      </div>
    </div>
  );
};

export default App;
