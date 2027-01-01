import type { ServicePoint } from '@/services/serviceCatalog.service';

export const SERVICE_POINTS: ServicePoint[] = [
  {
    id: 'market-access',
    parentId: null,
    name: 'Market Access',
    description: 'Preparing a product or company to enter a new market.',
  },
  {
    id: 'research',
    parentId: 'market-access',
    name: 'Research',
    description:
      'Studying customers, competitors and demand before making a decision.',
  },
  {
    id: 'business-planning',
    parentId: 'market-access',
    name: 'Business Planning',
    description: 'Setting out goals, costs and the steps needed to reach them.',
  },
  {
    id: 'channels',
    parentId: 'market-access',
    name: 'Channels',
    description:
      'Choosing how a product reaches its buyers, such as distributors, shops or online stores.',
  },
  {
    id: 'entrepreneurial-finance',
    parentId: null,
    name: 'Entrepreneurial Finance',
    description:
      'The financial side of starting, growing or selling a company.',
  },
  {
    id: 'valuations',
    parentId: 'entrepreneurial-finance',
    name: 'Valuations',
    description: 'Estimating what a company is worth.',
  },
  {
    id: 'issuance',
    parentId: 'entrepreneurial-finance',
    name: 'Issuance',
    description: 'Creating new shares or debt to raise money for a company.',
  },
  {
    id: 'venture-capital',
    parentId: 'issuance',
    name: 'Venture Capital',
    description:
      'Funding for young companies in exchange for a share of ownership.',
  },
  {
    id: 'private-placements',
    parentId: 'issuance',
    name: 'Private Placements',
    description:
      'Selling shares or debt directly to a small group of chosen investors.',
  },
  {
    id: 'mergers-and-acquisitions',
    parentId: 'entrepreneurial-finance',
    name: 'Mergers and Acquisitions',
    description: 'Combining two companies, or buying or selling one.',
  },
  {
    id: 'talents',
    parentId: null,
    name: 'Talents',
    description: 'Finding people and helping them move to where they work.',
  },
  {
    id: 'technical-recruiting',
    parentId: 'talents',
    name: 'Technical Recruiting',
    description:
      'Finding and assessing candidates for engineering and other technical jobs.',
  },
  {
    id: 'global-mobility',
    parentId: 'talents',
    name: 'Global Mobility',
    description:
      'Organising the visas, moves and paperwork of staff who work abroad.',
  },
  {
    id: 'operations',
    parentId: null,
    name: 'Operations',
    description: 'Keeping the everyday work of a company running.',
  },
  {
    id: 'intellectual-property',
    parentId: 'operations',
    name: 'Intellectual Property',
    description:
      'Managing rights over inventions, brands, designs and creative work.',
  },
  {
    id: 'dispute-resolution',
    parentId: 'operations',
    name: 'Dispute Resolution',
    description:
      'Settling disagreements through negotiation, mediation, arbitration or court.',
  },
  {
    id: 'fiduciary-management',
    parentId: null,
    name: 'Fiduciary Management',
    description: 'Looking after the finances and records of a company for it.',
  },
  {
    id: 'fractional-cfo',
    parentId: 'fiduciary-management',
    name: 'Fractional CFO',
    description:
      'A finance director who works for a company part-time or for a set period.',
  },
  {
    id: 'administration',
    parentId: 'fiduciary-management',
    name: 'Administration',
    description:
      'Handling bookkeeping, payroll, filings and other routine paperwork.',
  },
  {
    id: 'compliance',
    parentId: 'fiduciary-management',
    name: 'Compliance',
    description:
      'Checking that a company follows the laws and rules that apply to it.',
  },
];
