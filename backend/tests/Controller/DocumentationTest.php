<?php

declare(strict_types=1);

namespace App\Tests\Controller;

use App\Tests\ApiTestCase;
use Symfony\Component\Yaml\Yaml;

final class DocumentationTest extends ApiTestCase
{
    public function testSwaggerUiIsPublic(): void
    {
        $this->client->request('GET', '/api/doc');

        self::assertResponseIsSuccessful();
        self::assertResponseHeaderSame('Content-Type', 'text/html; charset=UTF-8');
    }

    /**
     * The frontend client is generated from openapi.yaml, so the file must describe the API as the code does.
     */
    public function testTheCommittedSchemaMatchesTheCode(): void
    {
        $this->client->request('GET', '/api/doc.yaml');
        self::assertResponseIsSuccessful();

        $fromCode = Yaml::parse((string) $this->client->getResponse()->getContent());
        $committed = Yaml::parseFile(\dirname(__DIR__, 2).'/openapi.yaml');

        self::assertEquals($fromCode, $committed, 'backend/openapi.yaml is out of date. Run `npm run api:generate` in the project root.');
    }

    public function testEveryErrorResponseHasAnExample(): void
    {
        $this->client->request('GET', '/api/doc.json');
        self::assertResponseIsSuccessful();

        $paths = $this->responseJson()['paths'] ?? null;
        self::assertIsArray($paths);
        self::assertNotEmpty($paths);

        foreach ($paths as $path => $operations) {
            self::assertIsArray($operations);
            foreach ($operations as $method => $operation) {
                self::assertIsArray($operation);
                self::assertIsArray($operation['responses']);
                foreach ($operation['responses'] as $status => $response) {
                    if ((int) $status < 400) {
                        continue;
                    }
                    self::assertIsArray($response);
                    self::assertIsArray($response['content']);
                    $content = $response['content']['application/problem+json'] ?? [];
                    self::assertIsArray($content);
                    self::assertArrayHasKey(
                        'example',
                        $content,
                        \sprintf('%s %s: the %s response has no example.', strtoupper((string) $method), $path, $status),
                    );
                }
            }
        }
    }
}
