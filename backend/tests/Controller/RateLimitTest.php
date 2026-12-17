<?php

declare(strict_types=1);

namespace App\Tests\Controller;

use App\Tests\ApiTestCase;

final class RateLimitTest extends ApiTestCase
{
    public function testFailedLoginsAreThrottled(): void
    {
        $this->createUser('dave');

        for ($attempt = 1; $attempt <= 5; ++$attempt) {
            $this->requestJson('POST', '/api/login', ['username' => 'dave', 'password' => 'Wrong-password-1']);
            $this->assertProblem(401, 'INVALID_CREDENTIALS');
        }

        // Even the right password waits until the limit resets.
        $this->requestJson('POST', '/api/login', ['username' => 'dave', 'password' => self::PASSWORD]);

        $this->assertProblem(429, 'TOO_MANY_REQUESTS');
        self::assertSame('60', $this->client->getResponse()->headers->get('Retry-After'));
    }

    public function testThrottlingOfOneUsernameDoesNotBlockAnother(): void
    {
        $this->createUser('dave');
        $this->createUser('eve');
        for ($attempt = 1; $attempt <= 6; ++$attempt) {
            $this->requestJson('POST', '/api/login', ['username' => 'dave', 'password' => 'Wrong-password-1']);
        }

        $this->requestJson('POST', '/api/login', ['username' => 'eve', 'password' => self::PASSWORD]);

        self::assertResponseIsSuccessful();
    }

    public function testRegistrationsAreLimitedPerClient(): void
    {
        for ($attempt = 1; $attempt <= 10; ++$attempt) {
            $this->requestJson('POST', '/api/register', ['username' => 'user'.$attempt, 'password' => self::PASSWORD]);
            self::assertResponseStatusCodeSame(201);
            $this->requestJson('POST', '/api/logout');
        }

        $this->requestJson('POST', '/api/register', ['username' => 'user11', 'password' => self::PASSWORD]);

        $this->assertProblem(429, 'TOO_MANY_REQUESTS');
        self::assertSame('Too many requests. Try again later.', $this->responseJson()['detail']);
        self::assertGreaterThan(0, (int) $this->client->getResponse()->headers->get('Retry-After'));
    }

    public function testCheckingTakenUsernamesCountsTowardsTheLimit(): void
    {
        $this->createUser('dave');
        for ($attempt = 1; $attempt <= 10; ++$attempt) {
            $this->requestJson('POST', '/api/register', ['username' => 'dave', 'password' => self::PASSWORD]);
            $this->assertProblem(409, 'USERNAME_TAKEN', ['username' => 'USERNAME_TAKEN']);
        }

        $this->requestJson('POST', '/api/register', ['username' => 'dave', 'password' => self::PASSWORD]);

        $this->assertProblem(429, 'TOO_MANY_REQUESTS');
    }
}
