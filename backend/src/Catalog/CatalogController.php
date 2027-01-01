<?php

declare(strict_types=1);

namespace App\Catalog;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

final class CatalogController extends AbstractController
{
    public function __construct(private readonly ServiceCatalog $catalog)
    {
    }

    #[Route('/api/services', methods: ['GET'], format: 'json')]
    public function getServices(): JsonResponse
    {
        return $this->json($this->catalog->getServices());
    }
}
