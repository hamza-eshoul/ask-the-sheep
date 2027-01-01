<?php

declare(strict_types=1);

namespace App\Ai;

use Symfony\Contracts\HttpClient\Exception\ExceptionInterface as HttpClientException;
use Symfony\Contracts\HttpClient\HttpClientInterface;
use Symfony\Contracts\HttpClient\ResponseInterface;

final readonly class GroqClient implements AiClient
{
    public function __construct(
        private HttpClientInterface $httpClient,
        private GroqConfig $config,
    ) {
    }

    public function complete(AiPrompt $prompt): string
    {
        try {
            $answer = $this->send($prompt)->toArray();
        } catch (HttpClientException $exception) {
            throw new AiRequestException('The Groq request failed.', $exception->getCode());
        }

        return $answer['choices'][0]['message']['content'] ?? '';
    }

    private function send(AiPrompt $prompt): ResponseInterface
    {
        return $this->httpClient->request('POST', $this->config->url, [
            'auth_bearer' => $this->config->apiKey,
            'max_duration' => $this->config->timeoutSeconds,
            'json' => [
                'model' => $this->config->model,
                'messages' => [
                    ['role' => 'system', 'content' => $prompt->instructions],
                    ['role' => 'user', 'content' => $prompt->input],
                ],
                'temperature' => 0,
                'reasoning_effort' => $this->config->reasoningEffort,
                'include_reasoning' => false,
                'max_completion_tokens' => $this->config->maxCompletionTokens,
                'response_format' => [
                    'type' => 'json_schema',
                    'json_schema' => ['name' => 'answer', 'strict' => true, 'schema' => $prompt->answerSchema],
                ],
            ],
        ]);
    }
}
