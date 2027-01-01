<?php

declare(strict_types=1);

namespace App\Matching\Exception;

use Symfony\Component\HttpFoundation\Response;

enum MatchError: string
{
    case InvalidNeed = 'invalid_need';
    case VisitorLimit = 'visitor_limit';
    case Busy = 'busy';
    case DailyLimit = 'daily_limit';
    case AiUnavailable = 'ai_unavailable';

    public function getStatusCode(): int
    {
        return match ($this) {
            self::InvalidNeed => Response::HTTP_UNPROCESSABLE_ENTITY,
            self::VisitorLimit => Response::HTTP_TOO_MANY_REQUESTS,
            self::Busy, self::DailyLimit, self::AiUnavailable => Response::HTTP_SERVICE_UNAVAILABLE,
        };
    }
}
