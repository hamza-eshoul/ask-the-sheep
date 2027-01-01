<?php

declare(strict_types=1);

namespace App\Tests;

use Psr\Cache\CacheItemPoolInterface;
use Psr\Log\NullLogger;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;
use Symfony\Component\HttpFoundation\Response;

abstract class ApiTestCase extends WebTestCase
{
    protected KernelBrowser $browser;
    protected MockHttpClient $groq;

    protected function setUp(): void
    {
        $this->browser = self::createClient();
        $this->browser->disableReboot();
        $this->groq = new MockHttpClient();

        self::getContainer()->set('http_client', $this->groq);
        self::getContainer()->set('logger', new NullLogger());

        $this->aiSuggests([]);
        $this->resetLimits();
    }

    protected function aiSuggests(array $reasons): void
    {
        $matches = array_map(
            static fn (string $id, string $reason): array => ['serviceId' => $id, 'reason' => $reason],
            array_keys($reasons),
            $reasons,
        );

        $this->aiAnswers(json_encode(['matches' => $matches], \JSON_THROW_ON_ERROR));
    }

    protected function aiAnswers(string $content, int $status = Response::HTTP_OK): void
    {
        $body = json_encode(['choices' => [['message' => ['content' => $content]]]], \JSON_THROW_ON_ERROR);

        $this->groq->setResponseFactory(static fn (): MockResponse => new MockResponse($body, ['http_code' => $status]));
    }

    protected function ask(string $need = 'I want to sell my tea abroad', string $visitorIp = '1.1.1.1'): array
    {
        $this->browser->jsonRequest('POST', '/api/matches', ['need' => $need], ['REMOTE_ADDR' => $visitorIp]);

        return $this->readAnswer();
    }

    protected function readAnswer(): array
    {
        return json_decode((string) $this->browser->getResponse()->getContent(), true, flags: \JSON_THROW_ON_ERROR);
    }

    protected function assertRefused(int $status, string $code, array $answer): void
    {
        self::assertResponseStatusCodeSame($status);
        self::assertSame(['code' => $code], $answer);
    }

    private function resetLimits(): void
    {
        $limits = self::getContainer()->get('cache.rate_limiter');
        \assert($limits instanceof CacheItemPoolInterface);
        $limits->clear();
    }
}
