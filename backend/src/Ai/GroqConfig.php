<?php

declare(strict_types=1);

namespace App\Ai;

final readonly class GroqConfig
{
    public function __construct(
        public string $apiKey,
        public string $url,
        public string $model,
        public string $reasoningEffort,
        public int $maxCompletionTokens,
        public int $timeoutSeconds,
    ) {
    }
}
