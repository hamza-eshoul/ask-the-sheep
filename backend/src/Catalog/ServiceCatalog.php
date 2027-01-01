<?php

declare(strict_types=1);

namespace App\Catalog;

final class ServiceCatalog
{
    public function getServices(): array
    {
        return [
            new ServicePoint('market-access', null, 'Market Access', 'Preparing a product or company to enter a new market.'),
            new ServicePoint('research', 'market-access', 'Research', 'Studying customers, competitors and demand before making a decision.'),
            new ServicePoint('business-planning', 'market-access', 'Business Planning', 'Setting out goals, costs and the steps needed to reach them.'),
            new ServicePoint('channels', 'market-access', 'Channels', 'Choosing how a product reaches its buyers, such as distributors, shops or online stores.'),
            new ServicePoint('entrepreneurial-finance', null, 'Entrepreneurial Finance', 'The financial side of starting, growing or selling a company.'),
            new ServicePoint('valuations', 'entrepreneurial-finance', 'Valuations', 'Estimating what a company is worth.'),
            new ServicePoint('issuance', 'entrepreneurial-finance', 'Issuance', 'Creating new shares or debt to raise money for a company.'),
            new ServicePoint('venture-capital', 'issuance', 'Venture Capital', 'Funding for young companies in exchange for a share of ownership.'),
            new ServicePoint('private-placements', 'issuance', 'Private Placements', 'Selling shares or debt directly to a small group of chosen investors.'),
            new ServicePoint('mergers-and-acquisitions', 'entrepreneurial-finance', 'Mergers and Acquisitions', 'Combining two companies, or buying or selling one.'),
            new ServicePoint('talents', null, 'Talents', 'Finding people and helping them move to where they work.'),
            new ServicePoint('technical-recruiting', 'talents', 'Technical Recruiting', 'Finding and assessing candidates for engineering and other technical jobs.'),
            new ServicePoint('global-mobility', 'talents', 'Global Mobility', 'Organising the visas, moves and paperwork of staff who work abroad.'),
            new ServicePoint('operations', null, 'Operations', 'Keeping the everyday work of a company running.'),
            new ServicePoint('intellectual-property', 'operations', 'Intellectual Property', 'Managing rights over inventions, brands, designs and creative work.'),
            new ServicePoint('dispute-resolution', 'operations', 'Dispute Resolution', 'Settling disagreements through negotiation, mediation, arbitration or court.'),
            new ServicePoint('fiduciary-management', null, 'Fiduciary Management', 'Looking after the finances and records of a company for it.'),
            new ServicePoint('fractional-cfo', 'fiduciary-management', 'Fractional CFO', 'A finance director who works for a company part-time or for a set period.'),
            new ServicePoint('administration', 'fiduciary-management', 'Administration', 'Handling bookkeeping, payroll, filings and other routine paperwork.'),
            new ServicePoint('compliance', 'fiduciary-management', 'Compliance', 'Checking that a company follows the laws and rules that apply to it.'),
        ];
    }

    public function getMatchableServices(): array
    {
        $matchable = array_filter($this->getServices(), static fn (ServicePoint $point): bool => null !== $point->parentId);

        return array_column($matchable, null, 'id');
    }

    public function getDescription(string $serviceId): string
    {
        return $this->getMatchableServices()[$serviceId]->description;
    }

    public function isMatchable(string $serviceId): bool
    {
        return isset($this->getMatchableServices()[$serviceId]);
    }
}
