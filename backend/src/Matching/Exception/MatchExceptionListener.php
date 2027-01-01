<?php

declare(strict_types=1);

namespace App\Matching\Exception;

use App\Ai\AiRequestException;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\Serializer\Exception\ExceptionInterface as SerializerException;
use Symfony\Component\Validator\Exception\ValidationFailedException;

final class MatchExceptionListener
{
    #[AsEventListener]
    public function onException(ExceptionEvent $event): void
    {
        $error = self::toMatchError($event->getThrowable());
        if (null === $error) {
            return;
        }

        $event->setResponse(new JsonResponse(['code' => $error->value], $error->getStatusCode()));
    }

    private static function toMatchError(\Throwable $exception): ?MatchError
    {
        return match (true) {
            $exception instanceof MatchException => $exception->error,
            $exception instanceof AiRequestException => $exception->isRateLimited() ? MatchError::Busy : MatchError::AiUnavailable,
            $exception instanceof SerializerException => MatchError::AiUnavailable,
            $exception->getPrevious() instanceof ValidationFailedException => MatchError::InvalidNeed,
            default => null,
        };
    }
}
