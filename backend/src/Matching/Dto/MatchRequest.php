<?php

declare(strict_types=1);

namespace App\Matching\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class MatchRequest
{
    private const int MAX_NEED_LENGTH = 300;

    public function __construct(
        #[Assert\NotBlank(normalizer: 'trim')]
        #[Assert\Length(max: self::MAX_NEED_LENGTH, normalizer: 'trim')]
        public string $need,
    ) {
    }
}
