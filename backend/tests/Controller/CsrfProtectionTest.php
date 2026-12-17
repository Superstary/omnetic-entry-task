<?php

declare(strict_types=1);

namespace App\Tests\Controller;

use App\Tests\ApiTestCase;
use PHPUnit\Framework\Attributes\DataProvider;

/**
 * Requests that change data must come from the app itself (same origin), or from a client that
 * sends the csrf-token header, which a page of another site cannot send without CORS.
 */
final class CsrfProtectionTest extends ApiTestCase
{
    private const string TOKEN = 'b3f1c2d4e5a6978812345678abcdef01';

    protected function setUp(): void
    {
        parent::setUp();
        // No Sec-Fetch-Site by default: each test sets the headers of the case it checks.
        $this->client->setServerParameters([]);
    }

    /**
     * @param array<string, string> $headers
     * @param array<mixed>          $body
     */
    private function send(string $method, string $uri, array $headers, array $body = []): void
    {
        $server = ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json'];
        foreach ($headers as $name => $value) {
            $server['HTTP_'.strtoupper(str_replace('-', '_', $name))] = $value;
        }
        // BrowserKit sends the previous URL as Referer, which would make every request same-origin.
        $this->client->getHistory()->clear();
        $this->client->request($method, $uri, server: $server, content: json_encode($body, \JSON_THROW_ON_ERROR));
    }

    /**
     * @return iterable<string, array{string, string, array<mixed>}>
     */
    public static function unsafeRequests(): iterable
    {
        yield 'register' => ['POST', '/api/register', ['username' => 'mallory', 'password' => self::PASSWORD]];
        yield 'login' => ['POST', '/api/login', ['username' => 'dave', 'password' => self::PASSWORD]];
        yield 'logout' => ['POST', '/api/logout', []];
        yield 'create task' => ['POST', '/api/tasks', ['title' => 'Planted by another site']];
        yield 'update task' => ['PATCH', '/api/tasks/ZEN00001', ['completed' => true]];
        yield 'delete task' => ['DELETE', '/api/tasks/ZEN00001', []];
    }

    /**
     * @return iterable<string, array{array<string, string>}>
     */
    public static function foreignOrigins(): iterable
    {
        yield 'cross-site fetch' => [['Sec-Fetch-Site' => 'cross-site']];
        yield 'same-site but another origin' => [['Sec-Fetch-Site' => 'same-site']];
        yield 'Origin of another site' => [['Origin' => 'https://evil.example']];
        yield 'Referer of another site' => [['Referer' => 'https://evil.example/page']];
        yield 'no origin information' => [[]];
    }

    /**
     * @param array<mixed> $body
     */
    #[DataProvider('unsafeRequests')]
    public function testARequestFromAnotherSiteIsRejected(string $method, string $uri, array $body): void
    {
        $this->createUser('dave');
        $this->client->loginUser($this->createUser('eve'));

        foreach (self::foreignOrigins() as $case => [$headers]) {
            $this->send($method, $uri, $headers, $body);

            $this->assertProblem(403, 'CSRF_CHECK_FAILED');
            self::assertSame('The request does not come from this application.', $this->responseJson()['detail'], $case);
        }
    }

    public function testARejectedLoginDoesNotLogIn(): void
    {
        $this->createUser('dave');

        $this->send('POST', '/api/login', ['Sec-Fetch-Site' => 'cross-site'], ['username' => 'dave', 'password' => self::PASSWORD]);
        $this->assertProblem(403, 'CSRF_CHECK_FAILED');

        $this->send('GET', '/api/me', []);
        $this->assertProblem(401, 'UNAUTHENTICATED');
    }

    public function testARejectedRequestChangesNothing(): void
    {
        $this->logIn();
        $this->send('POST', '/api/tasks', ['Sec-Fetch-Site' => 'same-origin'], ['title' => 'Lunch']);
        self::assertResponseStatusCodeSame(201);

        $this->send('PATCH', '/api/tasks/ZEN00001', ['Origin' => 'https://evil.example'], ['completed' => true]);
        $this->assertProblem(403, 'CSRF_CHECK_FAILED');
        $this->send('DELETE', '/api/tasks/ZEN00001', ['Sec-Fetch-Site' => 'cross-site']);
        $this->assertProblem(403, 'CSRF_CHECK_FAILED');

        $this->send('GET', '/api/tasks/ZEN00001', []);
        self::assertResponseIsSuccessful();
        self::assertFalse($this->responseJson()['completed']);
    }

    /**
     * @return iterable<string, array{array<string, string>}>
     */
    public static function trustedSources(): iterable
    {
        yield 'browser, same origin' => [['Sec-Fetch-Site' => 'same-origin']];
        yield 'browser without Sec-Fetch-Site, same Origin' => [['Origin' => 'http://localhost']];
        yield 'browser without Sec-Fetch-Site and Origin, same Referer' => [['Referer' => 'http://localhost/tasks']];
        yield 'non-browser client with the csrf-token header' => [['csrf-token' => self::TOKEN]];
    }

    /**
     * @param array<string, string> $headers
     */
    #[DataProvider('trustedSources')]
    public function testARequestOfTheAppIsAccepted(array $headers): void
    {
        $this->createUser('dave');

        $this->send('POST', '/api/login', $headers, ['username' => 'dave', 'password' => self::PASSWORD]);
        self::assertResponseIsSuccessful();

        $this->send('POST', '/api/tasks', $headers, ['title' => 'Lunch']);
        self::assertResponseStatusCodeSame(201);
    }

    public function testATooShortCsrfTokenIsRejected(): void
    {
        $this->send('POST', '/api/register', ['csrf-token' => 'short'], ['username' => 'dave', 'password' => self::PASSWORD]);

        $this->assertProblem(403, 'CSRF_CHECK_FAILED');
    }

    public function testTheCsrfTokenDoesNotOverrideAForeignOrigin(): void
    {
        $this->send('POST', '/api/register', ['Origin' => 'https://evil.example', 'csrf-token' => self::TOKEN], ['username' => 'dave', 'password' => self::PASSWORD]);

        $this->assertProblem(403, 'CSRF_CHECK_FAILED');
    }

    public function testReadingNeedsNoCsrfCheck(): void
    {
        $this->logIn();

        $this->send('GET', '/api/tasks', ['Sec-Fetch-Site' => 'cross-site']);

        self::assertResponseIsSuccessful();
    }
}
