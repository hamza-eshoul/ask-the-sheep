<?php

declare(strict_types=1);

namespace App\Catalog;

final readonly class ServicePoint
{
    public function __construct(
        public string $id,
        public ?string $parentId,
        public string $name,
        public string $description,
    ) {
    }
}
