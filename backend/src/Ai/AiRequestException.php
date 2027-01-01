<?php

declare(strict_types=1);

namespace App\Ai;

use Symfony\Component\HttpFoundation\Response;

final class AiRequestException extends \RuntimeException
{
    public function isRateLimited(): bool
    {
        return Response::HTTP_TOO_MANY_REQUESTS === $this->getCode();
    }
}
