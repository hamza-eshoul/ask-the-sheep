<?php

declare(strict_types=1);

namespace App\Matching\Service;

use App\Matching\Exception\MatchError;
use App\Matching\Exception\MatchException;
use Symfony\Component\RateLimiter\RateLimiterFactoryInterface;

final readonly class MatchLimiter
{
    public function __construct(
        private RateLimiterFactoryInterface $visitorLimiter,
        private RateLimiterFactoryInterface $dailyLimiter,
    ) {
    }

    public function consume(string $visitorIp): void
    {
        if (!$this->visitorLimiter->create($visitorIp)->consume()->isAccepted()) {
            throw new MatchException(MatchError::VisitorLimit);
        }

        if (!$this->dailyLimiter->create()->consume()->isAccepted()) {
            throw new MatchException(MatchError::DailyLimit);
        }
    }
}
