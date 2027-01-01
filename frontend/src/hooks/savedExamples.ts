import type { ServiceMatch } from '@/services/match.service';

interface SavedExample {
  need: string;
  matches: ServiceMatch[];
}

export const SAVED_EXAMPLES: SavedExample[] = [
  {
    need: 'I want to sell my Italian food in the US',
    matches: [
      {
        serviceId: 'channels',
        reason:
          'Selling food in the US starts with the right route to buyers, such as importers, shops or online stores.',
      },
      {
        serviceId: 'research',
        reason:
          'Research shows who buys Italian food there, at what price, and who already sells it.',
      },
    ],
  },
  {
    need: 'I need to hire engineers from abroad',
    matches: [
      {
        serviceId: 'technical-recruiting',
        reason:
          'Hiring engineers means finding candidates and assessing their technical skills.',
      },
      {
        serviceId: 'global-mobility',
        reason:
          'Candidates from abroad may need visas, relocation and local paperwork.',
      },
    ],
  },
  {
    need: 'I want to raise money for my startup',
    matches: [
      {
        serviceId: 'venture-capital',
        reason:
          'Venture capital funds young companies in exchange for a share of ownership.',
      },
      {
        serviceId: 'valuations',
        reason:
          'Founders and investors need a view of what the startup is worth before agreeing terms.',
      },
      {
        serviceId: 'private-placements',
        reason:
          'Shares can also be sold directly to a small group of chosen investors.',
      },
    ],
  },
];

export const EXAMPLE_NEEDS = SAVED_EXAMPLES.map(({ need }) => need);
