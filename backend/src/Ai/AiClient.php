<?php

declare(strict_types=1);

namespace App\Ai;

interface AiClient
{
    public function complete(AiPrompt $prompt): string;
}
