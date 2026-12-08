// Sources: khaliddev.com, github.com/coderkhalide

export const PROFILE = {
  name: 'Khalid Saifullah',
  first: 'KHALID',
  role: 'Software Engineer',
  roleAlt: 'Founder of KS Devware',
  focus: 'Web · Mobile · UI/UX',
  location: 'Dhaka, Bangladesh',
  email: 'khalideofficial@gmail.com',
  phone: '+880 17874 63481',
  links: {
    linkedin: 'https://www.linkedin.com/in/coderkhalid',
    github: 'https://github.com/coderkhalide',
    site: 'https://www.khaliddev.com',
    youtube: 'https://www.youtube.com/c/khalidsaifullahKS',
    resume: 'https://docs.google.com/document/d/1APRM9vrs3bSMCw41v4UHBuLj1xRmBdJ0NLxxpAoWlrY/edit?usp=sharing',
  },
};

export const GROUPS = {
  Frontend: ['JavaScript', 'React', 'Next.js', 'Redux', 'HTML/CSS', 'SCSS', 'Tailwind', 'Material UI'],
  Backend: ['Node.js', 'Express', 'REST APIs', 'PHP', 'Serverless'],
  Data: ['MongoDB', 'MySQL', 'Firebase', 'Redis'],
  Mobile: ['React Native', 'Expo', 'Unity', 'C#'],
  Payments: ['Stripe', 'PayPal', 'SSLCommerz', 'bKash'],
  'Cloud & Tools': ['AWS', 'Google Cloud', 'DigitalOcean', 'Vercel', 'Git', 'Figma', 'WordPress', 'Mapbox', 'Blockchain'],
};
export const SKILLS = Object.entries(GROUPS).flatMap(([g, ws]) => ws.map((w) => ({ w, g })));

export const PROJECTS = [
  {
    tag: 'Health · Web3',
    title: 'Health',
    em: 'Hero',
    desc: 'Re-designed and rebuilt the main web app, which now tracks 2.5 million steps every week, with user engagement up 35%. Also built the metaverse land and rebuilt the NFT minting flow on Polygon.',
    stack: ['React', 'Next.js', 'UI/UX', 'Polygon', 'NFT', 'Figma'],
  },
  {
    tag: 'Mobility · Apps',
    title: 'Egoo',
    em: 'Rides',
    desc: 'Rebuilt the rider and driver apps in React Native, then designed and built the admin portal, a branded landing page and a serverless backend behind them.',
    stack: ['React Native', 'Node.js', 'Serverless', 'Admin portal', 'Figma'],
  },
  {
    tag: 'Social · Dev tools',
    title: 'eSomaz',
    em: 'Social',
    desc: 'Built the beta of eSomaz, a social network used by 20K+ active users, and a VS Code extension that connects programmers right inside the editor.',
    stack: ['React', 'Node.js', 'MongoDB', 'VS Code API'],
  },
];

export const STATS = [
  { label: 'Years building', value: 7, suffix: '+', h: 2.4 },
  { label: 'Projects shipped', value: 29, suffix: '', h: 3.5 },
  { label: 'Students trained', value: 500, suffix: '+', h: 5.0 },
  { label: 'GitHub followers', value: 353, suffix: '', h: 4.2 },
];

export const JOURNEY = [
  { year: '2020', role: 'Trainer & Full-Stack Developer', place: 'FN Softwares & Institute', note: 'Aug 2020 · 500+ students trained · eSomaz, 20K+ users' },
  { year: '2021', role: 'Founder', place: 'KS Devware', note: 'Mar 2021 — Present · Revenue-generating apps, small to large scale' },
  { year: '2022', role: 'Senior Frontend Developer & UI/UX', place: 'Health Hero, Inc', note: 'Sep 2022 · 2.5M steps tracked weekly · +35% engagement' },
];

// Companies and clients, shown as the orbiting cards: [company, role]
export const CERTS = [
  ['Health Hero, Inc', 'Senior Frontend & UI/UX'],
  ['Egoo Technologies', 'Senior App Developer'],
  ['OpticEngine', 'Senior Lead Full-Stack Developer'],
  ['KS Devware', 'Founder'],
  ['WorksLee', 'Founder'],
  ['FN Softwares', 'Trainer & Full-Stack Developer'],
  ['Ganlax Group', 'Web Developer'],
  ['DP-Websolutions', 'Client — Web Development'],
];
