<?php

declare(strict_types=1);

namespace App\Tests;

final class CatalogTest extends ApiTestCase
{
    public function testItListsFiveBranchesAndFifteenServices(): void
    {
        $this->browser->request('GET', '/api/services');

        $points = $this->readAnswer();
        $branches = array_filter($points, static fn (array $point): bool => null === $point['parentId']);

        self::assertCount(20, $points);
        self::assertCount(5, $branches);
    }
}
