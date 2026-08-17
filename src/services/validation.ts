import { ResumeData, PersonalInfo, Experience, Education, Skill, Project, Certification, Language } from '../types';
import { defaultResumeData } from '../data/defaultResume';

export function validateResumeData(raw: unknown): ResumeData {
  if (!raw || typeof raw !== 'object') return { ...defaultResumeData };

  const obj = raw as Partial<ResumeData>;

  const personalInfo: PersonalInfo = {
    fullName: typeof obj.personalInfo?.fullName === 'string' ? obj.personalInfo.fullName : defaultResumeData.personalInfo.fullName,
    jobTitle: typeof obj.personalInfo?.jobTitle === 'string' ? obj.personalInfo.jobTitle : defaultResumeData.personalInfo.jobTitle,
    email: typeof obj.personalInfo?.email === 'string' ? obj.personalInfo.email : defaultResumeData.personalInfo.email,
    phone: typeof obj.personalInfo?.phone === 'string' ? obj.personalInfo.phone : defaultResumeData.personalInfo.phone,
    location: typeof obj.personalInfo?.location === 'string' ? obj.personalInfo.location : defaultResumeData.personalInfo.location,
    linkedin: typeof obj.personalInfo?.linkedin === 'string' ? obj.personalInfo.linkedin : defaultResumeData.personalInfo.linkedin,
    github: typeof obj.personalInfo?.github === 'string' ? obj.personalInfo.github : defaultResumeData.personalInfo.github,
    website: typeof obj.personalInfo?.website === 'string' ? obj.personalInfo.website : defaultResumeData.personalInfo.website,
    photo: typeof obj.personalInfo?.photo === 'string' ? obj.personalInfo.photo : defaultResumeData.personalInfo.photo,
  };

  const experience: Experience[] = Array.isArray(obj.experience) ? obj.experience.map((exp: unknown) => {
    if (!exp || typeof exp !== 'object') return { ...defaultResumeData.experience[0] };
    const e = exp as Partial<Experience>;
    return {
      id: typeof e.id === 'string' ? e.id : `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      company: typeof e.company === 'string' ? e.company : '',
      position: typeof e.position === 'string' ? e.position : '',
      location: typeof e.location === 'string' ? e.location : undefined,
      startDate: typeof e.startDate === 'string' ? e.startDate : '',
      endDate: typeof e.endDate === 'string' ? e.endDate : undefined,
      current: typeof e.current === 'boolean' ? e.current : false,
      description: Array.isArray(e.description) ? e.description.filter((d: unknown) => typeof d === 'string') : [''],
    };
  }) : defaultResumeData.experience;

  const education: Education[] = Array.isArray(obj.education) ? obj.education.map((edu: unknown) => {
    if (!edu || typeof edu !== 'object') return { ...defaultResumeData.education[0] };
    const e = edu as Partial<Education>;
    return {
      id: typeof e.id === 'string' ? e.id : `edu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      institution: typeof e.institution === 'string' ? e.institution : '',
      degree: typeof e.degree === 'string' ? e.degree : '',
      field: typeof e.field === 'string' ? e.field : undefined,
      startDate: typeof e.startDate === 'string' ? e.startDate : undefined,
      endDate: typeof e.endDate === 'string' ? e.endDate : undefined,
      description: typeof e.description === 'string' ? e.description : undefined,
    };
  }) : defaultResumeData.education;

  const skills: Skill[] = Array.isArray(obj.skills) ? obj.skills.map((skill: unknown) => {
    if (!skill || typeof skill !== 'object') return { ...defaultResumeData.skills[0] };
    const s = skill as Partial<Skill>;
    return {
      id: typeof s.id === 'string' ? s.id : `skill-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: typeof s.name === 'string' ? s.name : '',
      level: typeof s.level === 'number' ? s.level : undefined,
    };
  }) : defaultResumeData.skills;

  const projects: Project[] = Array.isArray(obj.projects) ? obj.projects.map((proj: unknown) => {
    if (!proj || typeof proj !== 'object') return { ...defaultResumeData.projects[0] };
    const p = proj as Partial<Project>;
    return {
      id: typeof p.id === 'string' ? p.id : `proj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: typeof p.name === 'string' ? p.name : '',
      description: typeof p.description === 'string' ? p.description : '',
      technologies: Array.isArray(p.technologies) ? p.technologies.filter((t: unknown) => typeof t === 'string') : [],
      url: typeof p.url === 'string' ? p.url : undefined,
    };
  }) : defaultResumeData.projects;

  const certifications: Certification[] = Array.isArray(obj.certifications) ? obj.certifications.map((cert: unknown) => {
    if (!cert || typeof cert !== 'object') return { ...defaultResumeData.certifications[0] };
    const c = cert as Partial<Certification>;
    return {
      id: typeof c.id === 'string' ? c.id : `cert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: typeof c.name === 'string' ? c.name : '',
      issuer: typeof c.issuer === 'string' ? c.issuer : undefined,
      date: typeof c.date === 'string' ? c.date : undefined,
      url: typeof c.url === 'string' ? c.url : undefined,
    };
  }) : defaultResumeData.certifications;

  const languages: Language[] = Array.isArray(obj.languages) ? obj.languages.map((lang: unknown) => {
    if (!lang || typeof lang !== 'object') return { ...defaultResumeData.languages[0] };
    const l = lang as Partial<Language>;
    return {
      id: typeof l.id === 'string' ? l.id : `lang-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: typeof l.name === 'string' ? l.name : '',
      proficiency: typeof l.proficiency === 'string' ? l.proficiency : undefined,
    };
  }) : defaultResumeData.languages;

  return {
    id: typeof obj.id === 'string' ? obj.id : defaultResumeData.id,
    templateId: typeof obj.templateId === 'string' ? obj.templateId : defaultResumeData.templateId,
    personalInfo,
    summary: typeof obj.summary === 'string' ? obj.summary : defaultResumeData.summary,
    experience,
    education,
    skills,
    projects,
    certifications,
    languages,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}
