<?php

declare(strict_types=1);

namespace App\Matching\Dto;

final readonly class ServiceMatch
{
    public function __construct(
        public string $serviceId,
        public string $reason,
    ) {
    }
}
