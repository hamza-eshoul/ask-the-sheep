<?php

declare(strict_types=1);

namespace App\Matching\Dto;

final readonly class MatchResponse
{
    public function __construct(public array $matches)
    {
    }
}
