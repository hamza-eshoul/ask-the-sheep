<?php

declare(strict_types=1);

namespace App\Matching\Service;

use App\Catalog\ServiceCatalog;
use App\Matching\Config\MatchingConfig;
use App\Matching\Dto\MatchResponse;
use App\Matching\Dto\ServiceMatch;

final readonly class MatchService
{
    public function __construct(
        private MatchLimiter $limiter,
        private MatchSuggester $suggester,
        private ServiceCatalog $catalog,
        private ReasonGuard $reasonGuard,
        private MatchingConfig $config,
    ) {
    }

    public function findMatches(string $need, string $visitorIp): MatchResponse
    {
        $this->limiter->consume($visitorIp);

        $suggestions = $this->suggester->suggest(trim($need));

        return new MatchResponse($this->keepBestMatches($suggestions));
    }

    private function keepBestMatches(array $suggestions): array
    {
        $known = array_filter($suggestions, fn (ServiceMatch $match): bool => $this->catalog->isMatchable($match->serviceId));
        $onePerService = array_column($known, null, 'serviceId');
        $best = \array_slice($onePerService, 0, $this->config->maxMatches);

        return array_map($this->withSafeReason(...), array_values($best));
    }

    private function withSafeReason(ServiceMatch $match): ServiceMatch
    {
        if ($this->reasonGuard->accepts($match->reason)) {
            return $match;
        }

        return new ServiceMatch($match->serviceId, $this->catalog->getDescription($match->serviceId));
    }
}
