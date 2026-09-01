import { ResumeData, ResumeBlock, ResumeSection } from '../types';

const INITIAL_BLOCKS: ResumeBlock[] = [
  { id: 'blk-summary', type: 'summary', content: { title: 'Professional Summary', text: 'Innovative software engineer with 5+ years of experience building scalable web applications using modern technologies. Passionate about clean code, UI/UX, and solving real-world problems with elegant solutions. Proven track record in delivering high-quality software from conception to deployment.' }, style: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 } },
  { id: 'blk-div-1', type: 'divider', content: '', style: { marginTop: 10, marginBottom: 10, borderTop: '1px solid #e5e7eb' } },
  { id: 'blk-exp-heading', type: 'heading', content: 'Experience', style: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 } },
  { id: 'blk-div-2', type: 'divider', content: '', style: { marginTop: 10, marginBottom: 10, borderTop: '1px solid #e5e7eb' } },
  { id: 'blk-edu-heading', type: 'heading', content: 'Education', style: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 } },
  { id: 'blk-div-3', type: 'divider', content: '', style: { marginTop: 10, marginBottom: 10, borderTop: '1px solid #e5e7eb' } },
  { id: 'blk-skills-heading', type: 'heading', content: 'Skills', style: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 } },
  { id: 'blk-div-4', type: 'divider', content: '', style: { marginTop: 10, marginBottom: 10, borderTop: '1px solid #e5e7eb' } },
  { id: 'blk-proj-heading', type: 'heading', content: 'Projects', style: { fontSize: 16, fontWeight: '700', color: '#1a1a1a', marginTop: 18, marginBottom: 6 } },
  { id: 'blk-div-5', type: 'divider', content: '', style: { marginTop: 10, marginBottom: 10, borderTop: '1px solid #e5e7eb' } },
  { id: 'blk-social', type: 'social-links', content: { items: [
    { id: 'sl-1', platform: 'linkedin', label: 'LinkedIn', value: 'linkedin.com/in/username' },
    { id: 'sl-2', platform: 'github', label: 'GitHub', value: 'github.com/username' },
    { id: 'sl-3', platform: 'website', label: 'Website', value: 'yourwebsite.com' },
  ] }, style: {} },
];

const DEFAULT_SECTIONS: ResumeSection[] = [
  { id: 'sec-summary', type: 'summary', title: 'Summary', visible: true, order: 0 },
  { id: 'sec-experience', type: 'experience', title: 'Experience', visible: true, order: 1 },
  { id: 'sec-education', type: 'education', title: 'Education', visible: true, order: 2 },
  { id: 'sec-skills', type: 'skills', title: 'Skills', visible: true, order: 3 },
  { id: 'sec-projects', type: 'projects', title: 'Projects', visible: true, order: 4 },
  { id: 'sec-certifications', type: 'certifications', title: 'Certifications', visible: true, order: 5 },
  { id: 'sec-languages', type: 'languages', title: 'Languages', visible: true, order: 6 },
];

export const defaultResumeData: ResumeData = {
  id: 'default-resume-1',
  templateId: 'neon-pro',
  personalInfo: {
    fullName: 'John Doe',
    jobTitle: 'Senior Software Engineer',
    email: 'john.doe@example.com',
    phone: '+1 (555) 123-4567',
    location: 'New York, NY',
    linkedin: 'linkedin.com/in/johndoe',
    github: 'github.com/johndoe',
  },
  summary:
    'Innovative software engineer with 5+ years of experience building scalable web applications using modern technologies. Passionate about clean code, UI/UX, and solving real-world problems with elegant solutions. Proven track record in delivering high-quality software from conception to deployment.',
  experience: [
    {
      id: 'exp-1',
      company: 'ABC Enterprise',
      position: 'Senior Full Stack Developer',
      location: 'Remote',
      startDate: '2021',
      endDate: 'Present',
      current: true,
      description: [
        'Developed and maintained multiple client projects using React, Node.js and TypeScript',
        'Optimized application performance by 40% through code splitting and lazy loading',
        'Collaborated with cross-functional teams to deliver quality solutions on schedule',
        'Mentored junior developers and conducted code reviews to maintain code quality',
      ],
    },
    {
      id: 'exp-2',
      company: 'XYZ Solutions',
      position: 'Full Stack Developer',
      location: 'San Francisco, CA',
      startDate: '2018',
      endDate: '2021',
      current: false,
      description: [
        'Built responsive websites and web applications for diverse client base',
        'Integrated REST APIs and third-party services to extend application functionality',
        'Worked with Agile methodologies and participated in daily standups and sprint planning',
        'Reduced load time by 35% through database optimization and caching strategies',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      institution: 'University of Example',
      degree: 'B.Tech in Computer Science',
      field: 'Computer Science',
      startDate: '2013',
      endDate: '2017',
      description: "Dean's List 2016-2017 · Programming Club President",
    },
  ],
  skills: [
    { id: 'skill-1', name: 'JavaScript', level: 5 },
    { id: 'skill-2', name: 'React.js', level: 5 },
    { id: 'skill-3', name: 'Node.js', level: 4 },
    { id: 'skill-4', name: 'TypeScript', level: 4 },
    { id: 'skill-5', name: 'Next.js', level: 4 },
    { id: 'skill-6', name: 'MongoDB', level: 4 },
    { id: 'skill-7', name: 'Tailwind CSS', level: 5 },
    { id: 'skill-8', name: 'Git & GitHub', level: 5 },
    { id: 'skill-9', name: 'PostgreSQL', level: 3 },
    { id: 'skill-10', name: 'Docker', level: 3 },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'E-Commerce Platform',
      description: 'Full-stack e-commerce solution with payment processing and inventory management',
      technologies: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
      url: 'github.com/johndoe/ecommerce',
    },
    {
      id: 'proj-2',
      name: 'Task Management App',
      description: 'Collaborative project management tool with real-time updates',
      technologies: ['Next.js', 'PostgreSQL', 'Tailwind CSS'],
      url: 'github.com/johndoe/taskapp',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'React - The Complete Guide',
      issuer: 'Udemy',
      date: '2023',
    },
    {
      id: 'cert-2',
      name: 'AWS Certified Developer - Associate',
      issuer: 'Amazon Web Services',
      date: '2022',
    },
    {
      id: 'cert-3',
      name: 'Node.js Advanced Concepts',
      issuer: 'Udemy',
      date: '2021',
    },
  ],
  languages: [
    { id: 'lang-1', name: 'English', proficiency: 'Native' },
    { id: 'lang-2', name: 'Spanish', proficiency: 'Professional' },
    { id: 'lang-3', name: 'French', proficiency: 'Conversational' },
  ],
  customSections: [],
  blocks: INITIAL_BLOCKS,
  sections: DEFAULT_SECTIONS,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

