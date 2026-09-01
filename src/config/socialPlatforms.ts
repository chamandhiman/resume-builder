export interface SocialPlatform {
  id: string;
  label: string;
  icon: string;
  defaultUrl: string;
}

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: 'Linkedin',
    defaultUrl: 'linkedin.com/in/username',
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: 'Github',
    defaultUrl: 'github.com/username',
  },
  {
    id: 'email',
    label: 'Email',
    icon: 'Mail',
    defaultUrl: 'mailto:email@example.com',
  },
  {
    id: 'website',
    label: 'Personal Website',
    icon: 'Globe',
    defaultUrl: 'yourwebsite.com',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: 'Facebook',
    defaultUrl: 'facebook.com/username',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    icon: 'Instagram',
    defaultUrl: 'instagram.com/username',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    icon: 'Youtube',
    defaultUrl: 'youtube.com/@username',
  },
  {
    id: 'twitter',
    label: 'X / Twitter',
    icon: 'Twitter',
    defaultUrl: 'x.com/username',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    icon: 'Music2',
    defaultUrl: 'tiktok.com/@username',
  },
  {
    id: 'discord',
    label: 'Discord',
    icon: 'MessageCircle',
    defaultUrl: 'discord.gg/username',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    icon: 'Send',
    defaultUrl: 't.me/username',
  },
  {
    id: 'medium',
    label: 'Medium',
    icon: 'FileText',
    defaultUrl: 'medium.com/@username',
  },
  {
    id: 'stackoverflow',
    label: 'Stack Overflow',
    icon: 'Code2',
    defaultUrl: 'stackoverflow.com/users/123456/username',
  },
];

export function getSocialPlatform(id: string): SocialPlatform | undefined {
  return SOCIAL_PLATFORMS.find((p) => p.id === id);
}

