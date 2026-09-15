import { ResumeData, ResumeBlock, ResumeSection, generateId } from '../../types';
import { deepCloneResume } from '../../utils/deepClone';
import { certificationsBlock, educationBlock, experienceBlock, headingBlock, languagesBlock, personalInfoBlock, paragraphBlock, projectsBlock, skillsBlock, profileBlock, contactBlock, profileImageBlock, socialLinksBlock, summaryBlock } from '../../services/resumeBlocks';

const sections: ResumeSection[] = [
  ['summary', 'Summary'],
  ['experience', 'Experience'],
  ['education', 'Education'],
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['certifications', 'Certifications'],
].map(([type, title], order) => ({ id: `modern-section-${type}`, type: type as ResumeSection['type'], title, visible: true, order }));

const sourceResume: ResumeData = {
  id: 'modern-executive-source',
  templateId: 'modern-executive',
  personalInfo: {
    fullName: 'John Doe',
    jobTitle: 'Full Stack Developer',
    email: 'john.doe@email.com',
    phone: '+1 (555) 123-4567',
    location: 'New York, NY, USA',
    linkedin: 'linkedin.com/in/johndoe',
    github: 'github.com/johndoe',
    website: 'www.johndoe.dev',
    photo: '',
  },
  summary: 'Results-driven Full Stack Developer with 3+ years of experience building scalable web applications. Proficient in modern JavaScript frameworks, real-time databases, and cloud technologies. Passionate about creating seamless user experiences and clean, maintainable code.',
  experience: [
    { id: 'modern-exp-1', company: 'Tech Solutions Inc.', position: 'Senior Full Stack Developer', location: 'New York, NY', startDate: 'Jan 2023', endDate: 'Present', current: true, description: ['Developed and maintained scalable web applications using React.js, Next.js, and Node.js.', 'Integrated Firebase services for authentication, database, and storage.', 'Improved application performance by 30% through code optimization and best practices.'] },
    { id: 'modern-exp-2', company: 'Web Creators Pvt. Ltd.', position: 'Full Stack Developer', location: 'Remote', startDate: 'Jul 2021', endDate: 'Dec 2022', current: false, description: ['Built responsive user interfaces using React and Tailwind CSS.', 'Developed RESTful APIs using Node.js and Express.', 'Collaborated with cross-functional teams to deliver high-quality features.'] },
    { id: 'modern-exp-3', company: 'Digital Innovations', position: 'Frontend Developer Intern', location: 'Boston, MA', startDate: 'Jan 2021', endDate: 'Jun 2021', current: false, description: ['Assisted in building UI components and pages.', 'Fixed bugs and improved application UI/UX.', 'Gained hands-on experience in Agile development.'] },
  ],
  education: [
    { id: 'modern-edu-1', institution: 'University of California, Los Angeles', degree: 'Bachelor of Technology in Computer Science', startDate: '2017', endDate: '2021', description: '' },
  ],
  skills: [
    { id: 'modern-skill-1', name: 'JavaScript', level: 5 },
    { id: 'modern-skill-2', name: 'TypeScript', level: 4 },
    { id: 'modern-skill-3', name: 'React.js', level: 5 },
    { id: 'modern-skill-4', name: 'Next.js', level: 4 },
    { id: 'modern-skill-5', name: 'Node.js', level: 4 },
    { id: 'modern-skill-6', name: 'Tailwind CSS', level: 4 },
    { id: 'modern-skill-7', name: 'Firebase', level: 3 },
    { id: 'modern-skill-8', name: 'MongoDB', level: 3 },
    { id: 'modern-skill-9', name: 'REST APIs', level: 4 },
    { id: 'modern-skill-10', name: 'Git & GitHub', level: 4 },
  ],
  languages: [],
  projects: [
    { id: 'modern-proj-1', name: 'Resume Builder Web App', description: ['An online resume builder that allows users to create, customize, and download professional resumes.'], technologies: ['React.js', 'Firebase', 'Tailwind CSS'], url: '' },
    { id: 'modern-proj-2', name: 'Task Management Dashboard', description: ['A task management application with real-time updates, role-based access and analytics dashboard.'], technologies: ['Next.js', 'Node.js', 'MongoDB'], url: '' },
  ],
  certifications: [
    { id: 'modern-cert-1', name: 'AWS Certified Developer', issuer: 'Amazon Web Services', date: '2023', url: '', credentialId: '' },
    { id: 'modern-cert-2', name: 'Meta Front-End Developer', issuer: 'Meta', date: '2022', url: '', credentialId: '' },
    { id: 'modern-cert-3', name: 'JavaScript Algorithms and Data Structures', issuer: 'freeCodeCamp', date: '2021', url: '', credentialId: '' },
    { id: 'modern-cert-4', name: 'React.js Developer Certification', issuer: 'Meta', date: '2022', url: '', credentialId: '' },
  ],
  customSections: [],
  blocks: [],
  sections,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

sourceResume.blocks = [
  profileBlock({ fullName: sourceResume.personalInfo.fullName, jobTitle: sourceResume.personalInfo.jobTitle }),
  contactBlock({ email: sourceResume.personalInfo.email, phone: sourceResume.personalInfo.phone, location: sourceResume.personalInfo.location, linkedin: sourceResume.personalInfo.linkedin, github: sourceResume.personalInfo.github, website: sourceResume.personalInfo.website }),
  summaryBlock('Professional Summary', sourceResume.summary),
  experienceBlock(sourceResume.experience),
  educationBlock(sourceResume.education),
  skillsBlock(sourceResume.skills),
  projectsBlock(sourceResume.projects),
  certificationsBlock(sourceResume.certifications),
  languagesBlock([{ id: 'modern-lang-1', name: 'English', proficiency: 'Fluent' }, { id: 'modern-lang-2', name: 'Spanish', proficiency: 'Intermediate' }]),
  socialLinksBlock({ linkedin: 'linkedin.com/in/johndoe', github: 'github.com/johndoe', website: 'www.johndoe.dev' }),
].map((block) => {
  if (block.type === 'skills') return { ...block, style: { ...block.style, variant: 'tags' } };
  if (block.type === 'experience') return { ...block, style: { ...block.style, variant: 'timeline' } };
  if (block.type === 'projects') return { ...block, style: { ...block.style, variant: 'cards' } };
  if (block.type === 'education') return { ...block, style: { ...block.style, variant: 'simple' } };
  if (block.type === 'certifications') return { ...block, style: { ...block.style, variant: 'compact' } };
  if (block.type === 'languages') return { ...block, style: { ...block.style, variant: 'levels' } };
  if (block.type === 'social-links') return { ...block, style: { ...block.style, variant: 'icons' } };
  if (block.type === 'contact') return { ...block, style: { ...block.style, variant: 'inline' } };
  if (block.type === 'profile') return { ...block, style: { ...block.style, variant: 'simple' } };
  if (block.type === 'summary') return { ...block, style: { ...block.style, variant: 'accent' } };
  return block;
});

function refreshIds(block: ResumeBlock): ResumeBlock {
  const cloned = deepCloneResume({ ...sourceResume, blocks: [block] }).blocks[0];
  const content = Array.isArray(cloned.content) ? cloned.content.map((item: any) => ({ ...item, id: generateId('item') })) : cloned.content;
  return { ...cloned, id: generateId('blk'), content };
}

export function createModernExecutiveResume(): ResumeData {
  const copy = deepCloneResume(sourceResume);
  copy.id = generateId('resume');
  copy.createdAt = new Date().toISOString();
  copy.updatedAt = copy.createdAt;
  copy.blocks = sourceResume.blocks.map(refreshIds);
  return copy;
}
