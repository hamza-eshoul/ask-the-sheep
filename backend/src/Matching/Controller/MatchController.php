<?php

declare(strict_types=1);

namespace App\Matching\Controller;

use App\Matching\Dto\MatchRequest;
use App\Matching\Service\MatchService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;

final class MatchController extends AbstractController
{
    public function __construct(private readonly MatchService $matchService)
    {
    }

    #[Route('/api/matches', methods: ['POST'], format: 'json')]
    public function createMatches(#[MapRequestPayload(acceptFormat: 'json')] MatchRequest $body, Request $request): JsonResponse
    {
        return $this->json($this->matchService->findMatches($body->need, (string) $request->getClientIp()));
    }
}
