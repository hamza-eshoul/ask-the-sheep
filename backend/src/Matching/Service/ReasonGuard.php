<?php

declare(strict_types=1);

namespace App\Matching\Service;

use App\Matching\Config\MatchingConfig;

final readonly class ReasonGuard
{
    private const string LINK_OR_HTML = '~://|www\.|\.(com|org|net|io)\b|[<>]~i';
    private const string FORBIDDEN_WORDS = '~\b(we|our|guarantee[sd]?|promises?|advice|risk-free)\b~i';

    public function __construct(private MatchingConfig $config)
    {
    }

    public function accepts(string $reason): bool
    {
        return '' !== trim($reason)
            && mb_strlen($reason) <= $this->config->maxReasonLength
            && !preg_match(self::LINK_OR_HTML, $reason)
            && !preg_match(self::FORBIDDEN_WORDS, $reason);
    }
}
