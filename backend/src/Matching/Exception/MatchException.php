<?php

declare(strict_types=1);

namespace App\Matching\Exception;

final class MatchException extends \RuntimeException
{
    public function __construct(public readonly MatchError $error)
    {
        parent::__construct("Match refused: $error->value.");
    }
}
