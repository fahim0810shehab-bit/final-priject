import { VibeBuilderProject, VibeBuilderPage } from './types';
import { v4 as uuidv4 } from 'uuid';

export interface VibeBuilderTemplate {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  generateProject: (userId: string, projectName: string) => VibeBuilderProject;
}

const generatePortfolioPages = (): VibeBuilderPage[] => [
  {
    id: 'home',
    name: 'Home',
    slug: '/home',
    meta: { title: 'John Doe - Portfolio', description: 'Creative Developer & Designer' },
    layout: [
      {
        id: uuidv4(),
        type: 'section',
        props: {
          backgroundColor: '#0F1115',
          padding: '80px 20px',
          children: [
            {
              id: uuidv4(),
              type: 'text',
              props: {
                content: "Hi, I'm John Doe",
                fontSize: '48px',
                color: '#ffffff',
                textAlign: 'center',
                fontWeight: 'bold'
              }
            },
            {
              id: uuidv4(),
              type: 'text',
              props: {
                content: "I build beautiful digital experiences.",
                fontSize: '24px',
                color: '#888888',
                textAlign: 'center'
              }
            },
            {
              id: uuidv4(),
              type: 'button',
              props: {
                label: 'View My Work',
                linkTo: 'projects',
                backgroundColor: '#5E43FF'
              }
            }
          ]
        }
      }
    ]
  },
  {
    id: 'projects',
    name: 'Projects',
    slug: '/projects',
    meta: { title: 'Projects', description: 'My recent work' },
    layout: [
      {
        id: uuidv4(),
        type: 'section',
        props: {
          backgroundColor: '#1A1D24',
          padding: '60px 20px',
          children: [
            {
              id: uuidv4(),
              type: 'text',
              props: { content: 'My Projects', fontSize: '36px', color: '#fff' }
            }
          ]
        }
      }
    ]
  }
];

const generateBusinessPages = (): VibeBuilderPage[] => [
  {
    id: 'home',
    name: 'Home',
    slug: '/home',
    meta: { title: 'Acme Corp', description: 'Business Solutions' },
    layout: [
      {
        id: uuidv4(),
        type: 'section',
        props: {
          backgroundColor: '#ffffff',
          padding: '100px 20px',
          children: [
            {
              id: uuidv4(),
              type: 'text',
              props: {
                content: "Enterprise Solutions for Modern Teams",
                fontSize: '56px',
                color: '#111111',
                textAlign: 'center',
                fontWeight: '900'
              }
            },
            {
              id: uuidv4(),
              type: 'button',
              props: {
                label: 'Contact Us',
                linkTo: 'contact',
                backgroundColor: '#000000',
                color: '#ffffff'
              }
            }
          ]
        }
      }
    ]
  },
  {
    id: 'contact',
    name: 'Contact',
    slug: '/contact',
    meta: { title: 'Contact Us', description: 'Get in touch' },
    layout: [
      {
        id: uuidv4(),
        type: 'section',
        props: {
          backgroundColor: '#f5f5f5',
          padding: '60px 20px',
          children: [
            {
              id: uuidv4(),
              type: 'text',
              props: { content: 'Contact Our Sales Team', fontSize: '36px', color: '#000' }
            }
          ]
        }
      }
    ]
  }
];

const generateSaaSPages = (): VibeBuilderPage[] => [
  {
    id: 'home',
    name: 'Home',
    slug: '/home',
    meta: { title: 'Nexus SaaS', description: 'The ultimate tool' },
    layout: [
      {
        id: uuidv4(),
        type: 'section',
        props: {
          backgroundColor: '#5E43FF',
          padding: '120px 20px',
          children: [
            {
              id: uuidv4(),
              type: 'text',
              props: {
                content: "Scale Your Workflow 10x Faster",
                fontSize: '64px',
                color: '#ffffff',
                textAlign: 'center',
                fontWeight: '800'
              }
            },
            {
              id: uuidv4(),
              type: 'button',
              props: {
                label: 'Start Free Trial',
                linkTo: 'pricing',
                backgroundColor: '#ffffff',
                color: '#5E43FF'
              }
            }
          ]
        }
      }
    ]
  },
  {
    id: 'pricing',
    name: 'Pricing',
    slug: '/pricing',
    meta: { title: 'Pricing', description: 'Simple plans' },
    layout: [
      {
        id: uuidv4(),
        type: 'section',
        props: {
          backgroundColor: '#0F1115',
          padding: '80px 20px',
          children: [
            {
              id: uuidv4(),
              type: 'text',
              props: { content: 'Simple, Transparent Pricing', fontSize: '48px', color: '#fff', textAlign: 'center' }
            }
          ]
        }
      }
    ]
  }
];

export const vibeTemplates: VibeBuilderTemplate[] = [
  {
    id: 'blank',
    name: 'Blank Canvas',
    description: 'Start from scratch with a completely empty project.',
    thumbnail: 'https://placehold.co/400x300/1A1D24/FFFFFF?text=Blank+Canvas',
    generateProject: (userId, name) => ({
      projectId: uuidv4(),
      userId,
      name,
      published: false,
      settings: { siteTitle: name, favicon: '', seo: { description: '' } },
      pages: [
        {
          id: 'home',
          name: 'Home',
          slug: '/home',
          layout: [],
          meta: { title: 'Home', description: '' }
        }
      ]
    })
  },
  {
    id: 'portfolio',
    name: 'Creative Portfolio',
    description: 'A dark-themed portfolio perfect for designers and developers.',
    thumbnail: 'https://placehold.co/400x300/0F1115/5E43FF?text=Portfolio',
    generateProject: (userId, name) => ({
      projectId: uuidv4(),
      userId,
      name,
      published: false,
      settings: { siteTitle: name, favicon: '', seo: { description: 'My Creative Portfolio' } },
      pages: generatePortfolioPages()
    })
  },
  {
    id: 'business',
    name: 'Business Landing',
    description: 'A clean, bright landing page for corporate and local businesses.',
    thumbnail: 'https://placehold.co/400x300/FFFFFF/111111?text=Business',
    generateProject: (userId, name) => ({
      projectId: uuidv4(),
      userId,
      name,
      published: false,
      settings: { siteTitle: name, favicon: '', seo: { description: 'Business Solutions' } },
      pages: generateBusinessPages()
    })
  },
  {
    id: 'saas',
    name: 'SaaS Product',
    description: 'High-conversion landing page for software products.',
    thumbnail: 'https://placehold.co/400x300/5E43FF/FFFFFF?text=SaaS',
    generateProject: (userId, name) => ({
      projectId: uuidv4(),
      userId,
      name,
      published: false,
      settings: { siteTitle: name, favicon: '', seo: { description: 'Software Product' } },
      pages: generateSaaSPages()
    })
  }
];
