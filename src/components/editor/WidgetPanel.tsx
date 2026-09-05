import React, { useState, memo } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Plus, Type, FileText, List, ListOrdered, Minus, Square, Briefcase, GraduationCap, Wrench, FolderOpen, Award, Languages, User, Mail, Image, Link, Table } from 'lucide-react';
import { useResume } from '../../hooks/useResume';
import { ResumeBlockType, generateId } from '../../types';
import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, spacerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, customSectionBlock, personalInfoBlock, profileBlock, contactBlock, profileImageBlock, socialLinksBlock, tableBlock } from '../../services/resumeBlocks';
import { useEditor } from '../../context/EditorContext';
import { useCanvasDnD } from '../../context/CanvasDnDContext';

interface WidgetItemProps {
  widget: {
    label: string;
    icon: React.ReactNode;
    type: ResumeBlockType;
    create: () => any;
  };
  onAddWidget: (widget: { type: ResumeBlockType; create: () => any }) => void;
}

const WidgetItem: React.FC<WidgetItemProps> = memo(({ widget, onAddWidget }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `widget-${widget.type}`,
    data: { type: 'widget', widgetType: widget.type },
  });

  const handleClick = () => {
    onAddWidget(widget);
  };

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: 'grab',
      }}
    >
      <button
        type="button"
        onClick={handleClick}
        className="widget-item"
        style={{ cursor: 'pointer' }}
      >
        <span className="widget-item-icon">
          {widget.icon}
        </span>
        <span>{widget.label}</span>
      </button>
    </div>
  );
});

WidgetItem.displayName = 'WidgetItem';

interface WidgetGroup {
  label: string;
  items: {
    label: string;
    icon: React.ReactNode;
    type: ResumeBlockType;
    create: () => any;
  }[];
}

const WIDGET_GROUPS: WidgetGroup[] = [
  {
    label: 'CONTENT',
    items: [
      { label: 'About Me', icon: <User size={14} />, type: 'custom-section', create: () => customSectionBlock('About Me', [{ id: generateId('item'), content: 'Add your professional summary here.' }]) },
      { label: 'Summary', icon: <FileText size={14} />, type: 'paragraph', create: () => paragraphBlock('Add your professional summary here.') },
      { label: 'Heading', icon: <Type size={14} />, type: 'heading', create: () => headingBlock('New Heading') },
      { label: 'Paragraph', icon: <FileText size={14} />, type: 'paragraph', create: () => paragraphBlock('Add your text here. Click to edit.') },
      { label: 'Bullet List', icon: <List size={14} />, type: 'bullet-list', create: () => bulletBlock('First bullet item') },
      { label: 'Numbered List', icon: <ListOrdered size={14} />, type: 'numbered-list', create: () => ({ id: '', type: 'numbered-list' as ResumeBlockType, content: ['First item', 'Second item', 'Third item'], style: {} }) },
      { label: 'Divider', icon: <Minus size={14} />, type: 'divider', create: () => dividerBlock() },
      { label: 'Spacer', icon: <Square size={14} />, type: 'spacer', create: () => spacerBlock(16) },
      { label: 'Table', icon: <Table size={14} />, type: 'table', create: () => tableBlock() },
    ],
  },
  {
    label: 'CAREER',
    items: [
      { label: 'Experience', icon: <Briefcase size={14} />, type: 'experience', create: () => experienceBlock([{ id: generateId('exp'), company: 'Company Name', position: 'Job Title', location: 'City, State', startDate: '2024', endDate: 'Present', current: true, description: ['Describe your responsibilities, achievements, and impact here.'] }]) },
      { label: 'Education', icon: <GraduationCap size={14} />, type: 'education', create: () => educationBlock([{ id: generateId('edu'), institution: 'University Name', degree: 'Degree / Program', field: 'Field of Study', startDate: '2020', endDate: '2024', description: '' }]) },
      { label: 'Skills', icon: <Wrench size={14} />, type: 'skills', create: () => skillsBlock([{ id: generateId('skill'), name: 'Skill Name', level: 3 }]) },
      { label: 'Projects', icon: <FolderOpen size={14} />, type: 'projects', create: () => projectsBlock([{ id: generateId('proj'), name: 'Project Name', description: 'Describe your project, technologies used, and results here.', technologies: [], url: '' }]) },
      { label: 'Certifications', icon: <Award size={14} />, type: 'certifications', create: () => certificationsBlock([{ id: generateId('cert'), name: 'Certification Name', issuer: 'Issuing Organization', date: '2024', url: '', credentialId: '' }]) },
      { label: 'Languages', icon: <Languages size={14} />, type: 'languages', create: () => languagesBlock([{ id: generateId('lang'), name: 'Language', proficiency: 'Fluent' }]) },
    ],
  },
  {
    label: 'PERSONAL',
    items: [
      { label: 'Profile', icon: <User size={14} />, type: 'profile', create: () => profileBlock({ fullName: 'Your Name', jobTitle: 'Job Title' }) },
      { label: 'Contact Information', icon: <Mail size={14} />, type: 'contact', create: () => contactBlock({ email: 'email@example.com', phone: '+1 (555) 123-4567', location: 'City, State' }) },
      { label: 'Profile Image', icon: <Image size={14} />, type: 'profile-image', create: () => profileImageBlock({ photo: '' }) },
      { label: 'Social Links', icon: <Link size={14} />, type: 'social-links', create: () => socialLinksBlock({ linkedin: 'linkedin.com/in/username', github: 'github.com/username', website: 'yourwebsite.com' }) },
    ],
  },
];

const WidgetPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const { addBlockAfter, blocks } = useResume();
  const { selectNode } = useEditor();
  const { insertionTargetId, insertionPosition, setActiveDrag, insertWidgetAt } = useCanvasDnD();

  const handleAddWidget = (widget: { type: ResumeBlockType; create: () => any }) => {
    const newBlock = widget.create();
    if (insertionTargetId && insertionPosition) {
      insertWidgetAt(widget.type, insertionTargetId, insertionPosition);
    } else {
      const afterId = blocks.length > 0 ? blocks[blocks.length - 1].id : 'start';
      addBlockAfter(afterId, newBlock);
    }
    setTimeout(() => {
      selectNode(`block-${newBlock.id}`, newBlock.type, newBlock.id);
    }, 50);
  };

  if (!isOpen) {
    return (
      <div className="widget-toggle">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="widget-toggle-btn"
          title="Open widgets"
        >
          <Plus size={18} />
        </button>
      </div>
    );
  }

  return (
    <div className="widget-panel">
      <div className="widget-panel-header">
        <span className="widget-panel-title">Widgets</span>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="widget-panel-close"
          title="Close panel"
        >
          ×
        </button>
      </div>
      <div className="widget-panel-body">
        {WIDGET_GROUPS.map((group) => (
          <div key={group.label} className="widget-group">
            <div className="widget-group-label">{group.label}</div>
            {group.items.map((widget) => (
              <WidgetItem
                key={widget.type}
                widget={widget}
                onAddWidget={handleAddWidget}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WidgetPanel;
