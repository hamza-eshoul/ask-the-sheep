<?php

declare(strict_types=1);

namespace App\Matching\Service;

use App\Ai\AiClient;
use App\Catalog\ServiceCatalog;
use App\Matching\Config\MatchingConfig;
use App\Matching\Dto\ServiceMatch;
use Symfony\Component\Serializer\Normalizer\UnwrappingDenormalizer;
use Symfony\Component\Serializer\SerializerInterface;

final readonly class MatchSuggester
{
    public function __construct(
        private AiClient $aiClient,
        private ServiceCatalog $catalog,
        private SerializerInterface $serializer,
        private MatchingConfig $config,
    ) {
    }

    public function suggest(string $need): array
    {
        $prompt = MatchPrompt::create($need, $this->catalog->getMatchableServices(), $this->config->maxMatches);
        $answer = $this->aiClient->complete($prompt);

        return $this->serializer->deserialize($answer, ServiceMatch::class.'[]', 'json', [
            UnwrappingDenormalizer::UNWRAP_PATH => '[matches]',
        ]);
    }
}
