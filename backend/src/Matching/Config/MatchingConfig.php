<?php

declare(strict_types=1);

namespace App\Matching\Config;

final readonly class MatchingConfig
{
    public function __construct(
        public int $maxMatches,
        public int $maxReasonLength,
    ) {
    }
}
