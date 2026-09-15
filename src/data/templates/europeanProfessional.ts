import { ResumeData, ResumeBlock, ResumeSection, generateId } from '../../types';
import { deepCloneResume } from '../../utils/deepClone';
import { certificationsBlock, educationBlock, experienceBlock, headingBlock, languagesBlock, personalInfoBlock, paragraphBlock, projectsBlock, skillsBlock, profileBlock, contactBlock, profileImageBlock } from '../../services/resumeBlocks';

const sections: ResumeSection[] = [
  ['summary', 'Summary'], ['experience', 'Experience'], ['education', 'Education'], ['skills', 'Skills'],
  ['languages', 'Languages'], ['projects', 'Projects'], ['certifications', 'Certifications'],
].map(([type, title], order) => ({ id: `european-section-${type}`, type: type as ResumeSection['type'], title, visible: true, order }));

const sourceResume: ResumeData = {
  id: 'european-professional-source',
  templateId: 'european-professional',
  personalInfo: {
    fullName: 'Alex Morgan', jobTitle: 'Senior Software Engineer', email: 'alex.morgan@example.com',
    phone: '+1 (555) 123-4567', location: 'San Francisco, CA', linkedin: 'linkedin.com/in/alexmorgan', github: 'github.com/alexmorgan', photo: '',
  },
  summary: 'Senior software engineer with 8+ years of experience building scalable web applications and leading engineering teams. Expert in React, TypeScript, Node.js, and cloud architecture. Passionate about developer experience, open source, and shipping products that improve users\' lives.',
  experience: [
    { id: 'european-exp-1', company: 'Stripe', position: 'Senior Software Engineer', location: 'San Francisco, CA', startDate: '2021', endDate: 'Present', current: true, description: ['Led redesign of payment processing infrastructure.', 'Improved transaction success rate by 18%.', 'Managed 3 junior engineers.', 'Established engineering code review standards.', 'Partnered with product and data science teams to ship 12+ features.'] },
    { id: 'european-exp-2', company: 'Airbnb', position: 'Software Engineer', location: 'San Francisco, CA', startDate: '2018', endDate: '2021', current: false, description: ['Built scalable React and Node.js applications.', 'Improved application performance by 30%.', 'Developed reusable component architecture.'] },
  ],
  education: [
    { id: 'european-edu-1', degree: 'Master of Engineering', institution: 'MIT', startDate: '2016', endDate: '2018', description: '' },
    { id: 'european-edu-2', degree: 'Bachelor of Science in Computer Science', institution: 'University of California, Berkeley', startDate: '2012', endDate: '2016', description: '' },
  ],
  skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker', 'PostgreSQL', 'Git', 'CI/CD'].map((name, index) => ({ id: `european-skill-${index}`, name, level: 5 })),
  languages: [{ id: 'european-lang-1', name: 'English', proficiency: 'Native' }, { id: 'european-lang-2', name: 'Spanish', proficiency: 'Professional' }, { id: 'european-lang-3', name: 'German', proficiency: 'Basic' }],
  projects: [{ id: 'european-project-1', name: 'Developer Analytics Platform', description: ['Built an internal analytics platform used by 200+ engineers.'], technologies: [], url: '' }, { id: 'european-project-2', name: 'Open Source UI Framework', description: ['Created reusable React components used by multiple teams.'], technologies: [], url: '' }],
  certifications: [], customSections: [], blocks: [], sections, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
};

sourceResume.blocks = [
  profileImageBlock({ photo: sourceResume.personalInfo.photo || '' }),
  profileBlock({ fullName: sourceResume.personalInfo.fullName, jobTitle: sourceResume.personalInfo.jobTitle }),
  contactBlock({ email: sourceResume.personalInfo.email, phone: sourceResume.personalInfo.phone, location: sourceResume.personalInfo.location, linkedin: sourceResume.personalInfo.linkedin, github: sourceResume.personalInfo.github, website: sourceResume.personalInfo.website }),
  skillsBlock(sourceResume.skills),
  languagesBlock(sourceResume.languages),
  headingBlock('About Me', { color: '#1675c1', fontSize: 15 }), paragraphBlock(sourceResume.summary),
  experienceBlock(sourceResume.experience), educationBlock(sourceResume.education),
  projectsBlock(sourceResume.projects), certificationsBlock(sourceResume.certifications),
].map((block) => {
  if (block.type === 'skills') return { ...block, style: { ...block.style, variant: 'european' } };
  if (['profile-image', 'profile', 'contact', 'social-links', 'personal-info', 'skills', 'languages'].includes(block.type)) {
    return { ...block, layout: { column: 'left' as const } };
  }
  return { ...block, layout: { column: 'right' as const } };
});

function refreshIds(block: ResumeBlock): ResumeBlock {
  const cloned = deepCloneResume({ ...sourceResume, blocks: [block] }).blocks[0];
  const content = Array.isArray(cloned.content) ? cloned.content.map((item: any) => ({ ...item, id: generateId('item') })) : cloned.content;
  return { ...cloned, id: generateId('blk'), content };
}

export function createEuropeanProfessionalResume(): ResumeData {
  const copy = deepCloneResume(sourceResume);
  copy.id = generateId('resume');
  copy.createdAt = new Date().toISOString();
  copy.updatedAt = copy.createdAt;
  copy.blocks = sourceResume.blocks.map(refreshIds);
  return copy;
}