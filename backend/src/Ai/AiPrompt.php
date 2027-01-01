<?php

declare(strict_types=1);

namespace App\Ai;

final readonly class AiPrompt
{
    public function __construct(
        public string $instructions,
        public string $input,
        public array $answerSchema,
    ) {
    }
}
