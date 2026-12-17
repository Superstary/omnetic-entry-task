<?php

declare(strict_types=1);

namespace App\Tests;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

abstract class ApiTestCase extends WebTestCase
{
    protected const string PASSWORD = 'Correct-horse-1';

    protected KernelBrowser $client;

    protected function setUp(): void
    {
        $this->client = static::createClient();
        // Login throttling and the register limiter count across requests: every test starts from zero.
        static::getContainer()->get('cache.rate_limiter')->clear();
        // Requests come from the app itself, as a browser marks them. CsrfProtectionTest covers the other cases.
        $this->client->setServerParameter('HTTP_SEC_FETCH_SITE', 'same-origin');
    }

    /**
     * @param array<mixed>|null $body
     */
    protected function requestJson(string $method, string $uri, ?array $body = null): void
    {
        $this->client->jsonRequest($method, $uri, $body ?? []);
    }

    /**
     * Sends a body as it is, with the given content type (invalid JSON, form data...).
     */
    protected function requestRaw(string $method, string $uri, string $content, string $contentType = 'application/json'): void
    {
        $this->client->request($method, $uri, server: ['CONTENT_TYPE' => $contentType, 'HTTP_ACCEPT' => 'application/json'], content: $content);
    }

    /**
     * @return array<mixed>
     */
    protected function responseJson(): array
    {
        $content = (string) $this->client->getResponse()->getContent();
        $data = json_decode($content, true, flags: \JSON_THROW_ON_ERROR);
        self::assertIsArray($data);

        return $data;
    }

    protected function createUser(string $username = 'dave'): User
    {
        $container = static::getContainer();
        $user = new User($username, '');
        $user->setPassword($container->get(UserPasswordHasherInterface::class)->hashPassword($user, self::PASSWORD));

        $entityManager = $container->get(EntityManagerInterface::class);
        $entityManager->persist($user);
        $entityManager->flush();

        return $user;
    }

    protected function logIn(string $username = 'dave'): User
    {
        $user = $this->createUser($username);
        $this->client->loginUser($user);

        return $user;
    }

    /**
     * @param array<string, string> $fieldErrors expected field errors, as field => code
     */
    protected function assertProblem(int $status, string $code, array $fieldErrors = []): void
    {
        self::assertResponseStatusCodeSame($status);
        self::assertResponseHeaderSame('Content-Type', 'application/problem+json');

        $problem = $this->responseJson();
        self::assertSame('about:blank', $problem['type']);
        self::assertSame($status, $problem['status']);
        self::assertSame($code, $problem['code']);
        self::assertNotEmpty($problem['title']);

        $errors = $problem['errors'] ?? [];
        self::assertIsArray($errors);

        $actual = [];
        foreach ($errors as $error) {
            self::assertIsArray($error);
            self::assertIsString($error['field']);
            self::assertIsString($error['code']);
            self::assertIsString($error['message']);
            self::assertNotSame('', $error['message'], 'Every field error has a message.');
            self::assertArrayNotHasKey($error['field'], $actual, 'A field has at most one error.');
            $actual[$error['field']] = $error['code'];
        }
        self::assertSame($fieldErrors, $actual);
    }
}
