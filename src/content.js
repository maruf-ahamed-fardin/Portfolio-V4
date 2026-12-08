// Sources: github.com/coderkhalide (current), khaliddev.com (earlier experience)

export const PROFILE = {
  name: 'Khalid Saifullah',
  first: 'KHALID',
  role: 'Founder, SeloraX',
  roleAlt: 'Full-Stack Software Engineer',
  focus: 'Web · Mobile · AI',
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
    tag: 'Founder · Since 2024',
    title: 'SeloraX',
    em: 'Agents',
    desc: 'Founded SeloraX in 2024: AI voice agents for phone calls, XChat AI agents for WhatsApp, Messenger and Instagram, and a commerce OS, used by 700+ businesses in Bangladesh, in Bangla and English.',
    stack: ['AI agents', 'Voice', 'XChat', 'Commerce'],
  },
  {
    tag: 'Real-time · Video',
    title: 'KS',
    em: 'Dekto',
    desc: 'A video calling app in the spirit of Zoom and Google Meet: create your own channel, invite people and talk to them over video or audio.',
    stack: ['JavaScript', 'Agora RTC', 'WebRTC', 'HTML/CSS'],
  },
  {
    tag: 'Mobile · Maps',
    title: 'Uber',
    em: 'Clone',
    desc: 'A ride-hailing app in React Native with Google Places autocomplete, map directions, and fares from the distance matrix.',
    stack: ['React Native', 'Expo', 'Redux Toolkit', 'Google Maps', 'Tailwind'],
  },
  {
    tag: 'Mobile · Food',
    title: 'Uber Eats',
    em: 'Clone',
    desc: 'A food delivery app in React Native: restaurants from the Yelp API, a cart, Stripe checkout, and Firebase for sign-in and data.',
    stack: ['React Native', 'Expo', 'Stripe', 'Firebase', 'Yelp API'],
  },
  {
    tag: 'Web · Next.js',
    title: 'Airbnb',
    em: 'Clone',
    desc: 'A stays marketplace in Next.js: search places, pick dates with a range picker, and browse the results on a live map.',
    stack: ['Next.js', 'Tailwind', 'Redux Toolkit', 'Mapbox'],
  },
];

export const STATS = [
  { label: 'Years building', value: 7, suffix: '+', h: 2.2 },
  { label: 'Contributions, last year', value: 7016, suffix: '', h: 5.0 },
  { label: 'Students trained', value: 500, suffix: '+', h: 3.2 },
  { label: 'GitHub followers', value: 353, suffix: '', h: 2.8 },
];

// Every role, oldest first. The corridor builds one doorway per entry.
export const JOURNEY = [
  { year: '2020', role: 'Web Developer', place: 'Ganlax Group', note: 'May 2020 · Custom WordPress themes, SEO and site upkeep' },
  { year: '2020', role: 'Trainer & Full-Stack Developer', place: 'FN Softwares & Institute', note: 'Aug 2020 · 500+ students trained · eSomaz, 20K+ users' },
  { year: '2021', role: 'Founder', place: 'KS Devware', note: 'Mar 2021 · Revenue-generating apps, small to large scale' },
  { year: '2021', role: 'Senior Lead Full-Stack Developer', place: 'OpticEngine', note: 'Jun — Oct 2021 · React, Node.js and React Native apps, Figma mockups' },
  { year: '2022', role: 'Founder', place: 'WorksLee', note: 'Jan 2022 · Peer-to-peer marketplace for part-time handy work' },
  { year: '2022', role: 'Senior Frontend Developer & UI/UX', place: 'Health Hero, Inc', note: 'Sep 2022 · 2.5M steps tracked weekly · +35% engagement' },
  { year: '2022', role: 'Senior App Developer', place: 'Egoo Technologies', note: 'Dec 2022 · Rider & driver apps, admin portal, serverless backend' },
  { year: '2024', role: 'Founder', place: 'SeloraX', note: '2024 — Present · AI voice agents, XChat and commerce for 700+ businesses' },
];

// Companies and clients, shown as the orbiting cards: [company, role]
export const CERTS = [
  ['SeloraX', 'Founder'],
  ['Health Hero, Inc', 'Senior Frontend & UI/UX'],
  ['Egoo Technologies', 'Senior App Developer'],
  ['OpticEngine', 'Senior Lead Full-Stack Developer'],
  ['KS Devware', 'Founder'],
  ['FN Softwares', 'Trainer & Full-Stack Developer'],
  ['Ganlax Group', 'Web Developer'],
  ['DP-Websolutions', 'Client — Web Development'],
];
