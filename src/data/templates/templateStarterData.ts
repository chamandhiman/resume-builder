import { ResumeBlock, Experience, Education, Skill, Project, Certification, Language, ResumeData, generateId } from '../../types';

import { headingBlock, paragraphBlock, bulletBlock, dividerBlock, experienceBlock, educationBlock, skillsBlock, projectsBlock, certificationsBlock, languagesBlock, personalInfoBlock, customSectionBlock } from '../../services/resumeBlocks';

export function createResumeFromTemplate(templateId: string): ResumeData {
  const now = new Date().toISOString();
  const blocks = createTemplateStarterBlocks(templateId);
  return {
    id: generateId('resume'),
    templateId,
    personalInfo: {
      fullName: 'Alex Morgan',
      jobTitle: 'Senior Software Engineer',
      email: 'alex.morgan@example.com',
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      linkedin: 'linkedin.com/in/alexmorgan',
      github: 'github.com/alexmorgan',
      website: 'alexmorgan.dev',
    },
    summary: 'Senior software engineer with 8+ years of experience building scalable web applications and leading engineering teams. Expert in React, TypeScript, and cloud architecture. Passionate about developer experience, open source, and shipping products that improve users\' lives.',
    experience: [
      {
        id: generateId('exp'),
        company: 'Stripe',
        position: 'Senior Software Engineer',
        location: 'San Francisco, CA',
        startDate: '2021-03',
        endDate: '',
        current: true,
        description: [
          'Led redesign of payment processing pipeline, improving transaction success rate by 18%',
          'Managed 3 junior engineers and established team code review standards',
          'Partnered with product and data science to ship 12+ features',
        ],
      },
      {
        id: generateId('exp'),
        company: 'Airbnb',
        position: 'Software Engineer',
        location: 'San Francisco, CA',
        startDate: '2018-06',
        endDate: '2021-02',
        current: false,
        description: [
          'Built host onboarding flows that reduced drop-off by 22%',
          'Partnered with PMs and designers to launch a redesigned search experience',
          'Ran weekly tech talks and mentored 2 junior engineers',
        ],
      },
      {
        id: generateId('exp'),
        company: 'Google',
        position: 'Software Engineer Intern',
        location: 'Mountain View, CA',
        startDate: '2017-06',
        endDate: '2017-09',
        current: false,
        description: [
          'Developed internal tools for Android performance testing',
          'Collaborated with senior engineers on Go microservices',
        ],
      },
    ],
    education: [
      {
        id: generateId('edu'),
        institution: 'Stanford University',
        degree: 'Bachelor of Science',
        field: 'Computer Science',
        startDate: '2013-09-01',
        endDate: '2017-05-01',
        description: 'Focus on distributed systems and human-computer interaction',
      },
      {
        id: generateId('edu'),
        institution: 'MIT',
        degree: 'Master of Engineering',
        field: 'Computer Science',
        startDate: '2017-09-01',
        endDate: '2019-05-01',
        description: 'Research in software engineering and programming languages',
      },
    ],
    skills: [
      { id: generateId('skill'), name: 'React', level: 5 },
      { id: generateId('skill'), name: 'TypeScript', level: 5 },
      { id: generateId('skill'), name: 'Node.js', level: 4 },
      { id: generateId('skill'), name: 'Python', level: 4 },
      { id: generateId('skill'), name: 'GraphQL', level: 3 },
      { id: generateId('skill'), name: 'Docker', level: 4 },
      { id: generateId('skill'), name: 'AWS', level: 3 },
      { id: generateId('skill'), name: 'PostgreSQL', level: 4 },
    ],
    projects: [
      {
        id: generateId('proj'),
        name: 'Open Source CLI Tool',
        description: 'Built a cross-platform CLI tool for automating deployment workflows, used by 2,000+ developers.',
        technologies: ['Go', 'Docker', 'GitHub Actions'],
        url: 'github.com/alexmorgan/cli-tool',
      },
      {
        id: generateId('proj'),
        name: 'Real-time Analytics Dashboard',
        description: 'Led development of a real-time analytics platform processing 1M+ events per day.',
        technologies: ['React', 'TypeScript', 'WebSocket', 'PostgreSQL'],
        url: 'github.com/alexmorgan/analytics-dashboard',
      },
    ],
    certifications: [
      {
        id: generateId('cert'),
        name: 'AWS Certified Solutions Architect',
        issuer: 'Amazon Web Services',
        date: '2022-03-01',
        url: 'aws.amazon.com/certification/alexmorgan',
      },
      {
        id: generateId('cert'),
        name: 'Google Cloud Professional Developer',
        issuer: 'Google Cloud',
        date: '2022-09-01',
        url: 'cloud.google.com/certification/alexmorgan',
      },
    ],
    languages: [
      { id: generateId('lang'), name: 'English', proficiency: 'Native' },
      { id: generateId('lang'), name: 'Spanish', proficiency: 'Professional Working' },
      { id: generateId('lang'), name: 'French', proficiency: 'Elementary' },
    ],
    customSections: [
      {
        id: generateId('custom'),
        title: 'Interests',
        items: [
          { id: generateId('item'), content: 'Open source contribution' },
          { id: generateId('item'), content: 'Technical writing and blogging' },
          { id: generateId('item'), content: 'Hiking and photography' },
        ],
      },
    ],
    blocks,
    sections: [
      { id: generateId('sec'), type: 'summary', title: 'Summary', visible: true, order: 0 },
      { id: generateId('sec'), type: 'experience', title: 'Experience', visible: true, order: 1 },
      { id: generateId('sec'), type: 'education', title: 'Education', visible: true, order: 2 },
      { id: generateId('sec'), type: 'skills', title: 'Skills', visible: true, order: 3 },
      { id: generateId('sec'), type: 'projects', title: 'Projects', visible: true, order: 4 },
      { id: generateId('sec'), type: 'certifications', title: 'Certifications', visible: true, order: 5 },
      { id: generateId('sec'), type: 'languages', title: 'Languages', visible: true, order: 6 },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function createTemplateStarterBlocks(templateId: string): ResumeBlock[] {
  const personal = personalInfoBlock({
    fullName: 'Alex Morgan',
    jobTitle: 'Senior Software Engineer',
    email: 'alex.morgan@example.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexmorgan',
    github: 'github.com/alexmorgan',
    website: 'alexmorgan.dev',
  });

  const summary = headingBlock('Professional Summary');
  const summaryText = paragraphBlock('Senior software engineer with 8+ years of experience building scalable web applications and leading engineering teams. Expert in React, TypeScript, and cloud architecture. Passionate about developer experience, open source, and shipping products that improve users\' lives.');

  const experience = experienceBlock([
    {
      id: generateId('exp'),
      company: 'Stripe',
      position: 'Senior Software Engineer',
      location: 'San Francisco, CA',
      startDate: '2021-03',
      endDate: 'Present',
      current: true,
      description: [
        'Led redesign of payment processing pipeline, improving transaction success rate by 18%',
        'Managed 3 junior engineers and established team code review standards',
        'Partnered with product and data science to ship 12+ features',
      ],
    },
    {
      id: generateId('exp'),
      company: 'Airbnb',
      position: 'Software Engineer',
      location: 'San Francisco, CA',
      startDate: '2018-06',
      endDate: '2021-02',
      current: false,
      description: [
        'Built host onboarding flows that reduced drop-off by 22%',
        'Partnered with PMs and designers to launch a redesigned search experience',
        'Ran weekly tech talks and mentored 2 junior engineers',
      ],
    },
    {
      id: generateId('exp'),
      company: 'Google',
      position: 'Software Engineer Intern',
      location: 'Mountain View, CA',
      startDate: '2017-06',
      endDate: '2017-09',
      current: false,
      description: [
        'Developed internal tools for Android performance testing',
        'Collaborated with senior engineers on Go microservices',
      ],
    },
  ]);

  const education = educationBlock([
    {
      id: generateId('edu'),
      institution: 'Stanford University',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      startDate: '2013-09-01',
      endDate: '2017-05-01',
      description: 'Focus on distributed systems and human-computer interaction',
    },
    {
      id: generateId('edu'),
      institution: 'MIT',
      degree: 'Master of Engineering',
      field: 'Computer Science',
      startDate: '2017-09-01',
      endDate: '2019-05-01',
      description: 'Research in software engineering and programming languages',
    },
  ]);

  const skills = skillsBlock([
    { id: generateId('skill'), name: 'React', level: 5 },
    { id: generateId('skill'), name: 'TypeScript', level: 5 },
    { id: generateId('skill'), name: 'Node.js', level: 4 },
    { id: generateId('skill'), name: 'Python', level: 4 },
    { id: generateId('skill'), name: 'GraphQL', level: 3 },
    { id: generateId('skill'), name: 'Docker', level: 4 },
    { id: generateId('skill'), name: 'AWS', level: 3 },
    { id: generateId('skill'), name: 'PostgreSQL', level: 4 },
  ]);

  const projects = projectsBlock([
    {
      id: generateId('proj'),
      name: 'Open Source CLI Tool',
      description: 'Built a cross-platform CLI tool for automating deployment workflows, used by 2,000+ developers.',
      technologies: ['Go', 'Docker', 'GitHub Actions'],
      url: 'github.com/alexmorgan/cli-tool',
    },
    {
      id: generateId('proj'),
      name: 'Real-time Analytics Dashboard',
      description: 'Led development of a real-time analytics platform processing 1M+ events per day.',
      technologies: ['React', 'TypeScript', 'WebSocket', 'PostgreSQL'],
      url: 'github.com/alexmorgan/analytics-dashboard',
    },
  ]);

  const certifications = certificationsBlock([
    { id: generateId('cert'), name: 'AWS Certified Solutions Architect', issuer: 'Amazon Web Services', date: '2022-03-01', url: 'aws.amazon.com/certification/alexmorgan' },
    { id: generateId('cert'), name: 'Google Cloud Professional Developer', issuer: 'Google Cloud', date: '2022-09-01', url: 'cloud.google.com/certification/alexmorgan' },
  ]);

  const languages = languagesBlock([
    { id: generateId('lang'), name: 'English', proficiency: 'Native' },
    { id: generateId('lang'), name: 'Spanish', proficiency: 'Professional Working' },
    { id: generateId('lang'), name: 'French', proficiency: 'Elementary' },
  ]);

  const custom = customSectionBlock('Interests', [
    { id: generateId('item'), content: 'Open source contribution' },
    { id: generateId('item'), content: 'Technical writing and blogging' },
    { id: generateId('item'), content: 'Hiking and photography' },
  ]);

  return [
    personal,
    dividerBlock(),
    summary,
    summaryText,
    dividerBlock(),
    experience,
    dividerBlock(),
    education,
    dividerBlock(),
    skills,
    dividerBlock(),
    projects,
    dividerBlock(),
    certifications,
    dividerBlock(),
    languages,
    dividerBlock(),
    custom,
  ];
}
