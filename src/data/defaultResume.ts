import { ResumeData } from '../types';

export const defaultResumeData: ResumeData = {
  id: 'default-resume-1',
  name: 'Chaman Dhiman',
  title: 'Full Stack Developer',
  summary:
    'Innovative Full Stack Developer with 5+ years of experience building scalable web applications using modern technologies. Passionate about clean code, UI/UX, and solving real-world problems with elegant solutions. Proven track record in delivering high-quality software from conception to deployment.',
  photo: '',
  contact: {
    email: 'chaman.dhiman@email.com',
    phone: '+91 98765 43210',
    location: 'Delhi, India',
    linkedin: 'linkedin.com/in/chamandhiman',
    github: 'github.com/chamandhiman',
  },
  skills: [
    { name: 'JavaScript', level: 5 },
    { name: 'React.js', level: 5 },
    { name: 'Node.js', level: 4 },
    { name: 'TypeScript', level: 4 },
    { name: 'Next.js', level: 4 },
    { name: 'MongoDB', level: 4 },
    { name: 'Tailwind CSS', level: 5 },
    { name: 'Git & GitHub', level: 5 },
    { name: 'PostgreSQL', level: 3 },
    { name: 'Docker', level: 3 },
  ],
  experience: [
    {
      id: 'exp-1',
      title: 'Senior Full Stack Developer',
      company: 'Netsmartz IT Solutions',
      startDate: '2021',
      endDate: 'Present',
      current: true,
      bullets: [
        'Developed and maintained multiple client projects using React, Node.js and TypeScript',
        'Optimized application performance by 40% through code splitting and lazy loading',
        'Collaborated with cross-functional teams to deliver quality solutions on schedule',
        'Mentored junior developers and conducted code reviews to maintain code quality',
      ],
    },
    {
      id: 'exp-2',
      title: 'Full Stack Developer',
      company: 'Kindlebit Solutions',
      startDate: '2018',
      endDate: '2021',
      current: false,
      bullets: [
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
      degree: 'B.Tech in Computer Science',
      school: 'Kurukshetra University',
      startDate: '2013',
      endDate: '2017',
      gpa: '7.8',
      highlights: ['Dean\'s List 2016-2017', 'Programming Club President'],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Resume Builder App',
      url: 'github.com/chamandhiman/resume-builder',
      description: 'AI powered resume builder with multiple templates',
      bullets: [
        'Built with React, TypeScript and modern web technologies',
        'Export resume in PDF, DOCX, HTML formats',
        'Real-time preview with multiple premium templates',
      ],
      technologies: ['React', 'TypeScript', 'Node.js', 'MongoDB'],
    },
    {
      id: 'proj-2',
      name: 'E-Commerce Dashboard',
      url: 'github.com/chamandhiman/ecommerce',
      description: 'Admin dashboard for managing products and orders',
      bullets: [
        'Full-featured admin panel with analytics and reporting',
        'Real-time inventory management with stock alerts',
      ],
      technologies: ['Next.js', 'PostgreSQL', 'Tailwind CSS', 'Chart.js'],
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
    { id: 'lang-1', language: 'English', proficiency: 'Native' },
    { id: 'lang-2', language: 'Hindi', proficiency: 'Native' },
    { id: 'lang-3', language: 'Punjabi', proficiency: 'Conversational' },
  ],
};
