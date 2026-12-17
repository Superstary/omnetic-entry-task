<?php

declare(strict_types=1);

namespace App\Tests\Controller;

use App\Tests\ApiTestCase;
use PHPUnit\Framework\Attributes\DataProvider;

final class AuthControllerTest extends ApiTestCase
{
    public function testRegisterCreatesTheAccountAndLogsIn(): void
    {
        $this->requestJson('POST', '/api/register', ['username' => 'dave', 'password' => self::PASSWORD]);

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['username' => 'dave'], $this->responseJson());

        $this->requestJson('GET', '/api/me');
        self::assertResponseIsSuccessful();
        self::assertSame(['username' => 'dave'], $this->responseJson());
    }

    /**
     * @param array<string, mixed>  $body
     * @param array<string, string> $fieldErrors
     */
    #[DataProvider('invalidRegistrations')]
    public function testRegisterRejectsInvalidFields(array $body, array $fieldErrors): void
    {
        $this->requestJson('POST', '/api/register', $body);

        $this->assertProblem(422, 'VALIDATION_FAILED', $fieldErrors);
    }

    /**
     * @return iterable<string, array{array<string, mixed>, array<string, string>}>
     */
    public static function invalidRegistrations(): iterable
    {
        yield 'empty body' => [[], ['username' => 'IS_BLANK', 'password' => 'IS_BLANK']];
        yield 'blank fields' => [['username' => '', 'password' => ''], ['username' => 'IS_BLANK', 'password' => 'IS_BLANK']];
        yield 'too short' => [['username' => 'da', 'password' => 'Sh0rt!'], ['username' => 'TOO_SHORT', 'password' => 'TOO_SHORT']];
        yield 'whitespace only' => [['username' => '   ', 'password' => '        '], ['username' => 'IS_BLANK', 'password' => 'MISSING_UPPERCASE']];
        yield 'too short after trimming' => [['username' => '  da  ', 'password' => self::PASSWORD], ['username' => 'TOO_SHORT']];
        yield 'password without an uppercase letter' => [['username' => 'dave', 'password' => 'correct-horse-1'], ['password' => 'MISSING_UPPERCASE']];
        yield 'password without a digit' => [['username' => 'dave', 'password' => 'Correct-horse'], ['password' => 'MISSING_DIGIT']];
        yield 'password without a special character' => [['username' => 'dave', 'password' => 'CorrectHorse1'], ['password' => 'MISSING_SPECIAL_CHARACTER']];
        yield 'a space is not a special character' => [['username' => 'dave', 'password' => 'Correct horse 1'], ['password' => 'MISSING_SPECIAL_CHARACTER']];
        // The password hasher accepts at most 4096 bytes: 3000 "č" are 6000 bytes but only 3000 characters.
        yield 'password too long in bytes' => [['username' => 'dave', 'password' => str_repeat('č', 3000).'A1!'], ['password' => 'TOO_LONG']];
        yield 'too long username' => [['username' => str_repeat('a', 181), 'password' => self::PASSWORD], ['username' => 'TOO_LONG']];
        yield 'wrong type' => [['username' => ['dave'], 'password' => self::PASSWORD], ['username' => 'INVALID']];
    }

    public function testRegisterTrimsTheUsername(): void
    {
        $this->requestJson('POST', '/api/register', ['username' => '  dave  ', 'password' => self::PASSWORD]);

        self::assertResponseStatusCodeSame(201);
        self::assertSame(['username' => 'dave'], $this->responseJson());

        $this->requestJson('POST', '/api/login', ['username' => 'dave', 'password' => self::PASSWORD]);
        self::assertResponseIsSuccessful();
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function passwordsWithAllRules(): iterable
    {
        yield 'ASCII' => ['Correct-horse-1'];
        yield 'accented letters' => ['Žluťoučký kůň 1!'];
        yield 'any symbol is special' => ['Password1€'];
    }

    #[DataProvider('passwordsWithAllRules')]
    public function testRegisterAcceptsAPasswordThatFollowsTheRules(string $password): void
    {
        $this->requestJson('POST', '/api/register', ['username' => 'dave', 'password' => $password]);

        self::assertResponseStatusCodeSame(201);
    }

    public function testRegisterRejectsAUsernameThatIsTakenAfterTrimming(): void
    {
        $this->createUser('dave');

        $this->requestJson('POST', '/api/register', ['username' => ' dave ', 'password' => self::PASSWORD]);

        $this->assertProblem(409, 'USERNAME_TAKEN', ['username' => 'USERNAME_TAKEN']);
    }

    public function testRegisterRejectsATakenUsername(): void
    {
        $this->createUser('dave');

        $this->requestJson('POST', '/api/register', ['username' => 'dave', 'password' => self::PASSWORD]);

        $this->assertProblem(409, 'USERNAME_TAKEN', ['username' => 'USERNAME_TAKEN']);
    }

    public function testRegisterRejectsInvalidJson(): void
    {
        $this->requestRaw('POST', '/api/register', '{"username": "dave",');

        $this->assertProblem(400, 'BAD_REQUEST');
    }

    public function testRegisterAcceptsOnlyJson(): void
    {
        $this->requestRaw('POST', '/api/register', 'username=dave&password=Correct-horse-1', 'application/x-www-form-urlencoded');

        $this->assertProblem(415, 'UNSUPPORTED_MEDIA_TYPE');
    }

    public function testLoginWithValidCredentials(): void
    {
        $this->createUser('dave');

        $this->requestJson('POST', '/api/login', ['username' => 'dave', 'password' => self::PASSWORD]);

        self::assertResponseIsSuccessful();
        self::assertSame(['username' => 'dave'], $this->responseJson());

        $this->requestJson('GET', '/api/me');
        self::assertResponseIsSuccessful();
    }

    /**
     * @param array<string, mixed> $body
     */
    #[DataProvider('invalidCredentials')]
    public function testLoginRejectsInvalidCredentials(array $body): void
    {
        $this->createUser('dave');

        $this->requestJson('POST', '/api/login', $body);

        $this->assertProblem(401, 'INVALID_CREDENTIALS');
        self::assertSame('Invalid username or password.', $this->responseJson()['detail']);
    }

    /**
     * The same answer for a wrong password and an unknown user, so the API does not reveal which usernames exist.
     *
     * @return iterable<string, array{array<string, mixed>}>
     */
    public static function invalidCredentials(): iterable
    {
        yield 'wrong password' => [['username' => 'dave', 'password' => 'wrong-password']];
        yield 'unknown user' => [['username' => 'nobody', 'password' => self::PASSWORD]];
        yield 'empty password' => [['username' => 'dave', 'password' => '']];
    }

    public function testLoginWithoutAJsonBody(): void
    {
        $this->requestRaw('POST', '/api/login', 'username=dave&password=Correct-horse-1', 'application/x-www-form-urlencoded');

        $this->assertProblem(400, 'BAD_REQUEST');
    }

    public function testLoginWithMissingFields(): void
    {
        $this->requestJson('POST', '/api/login', ['username' => 'dave']);

        $this->assertProblem(400, 'BAD_REQUEST');
    }

    public function testLogoutEndsTheSession(): void
    {
        $this->logIn();

        $this->requestJson('POST', '/api/logout');

        self::assertResponseStatusCodeSame(204);
        self::assertSame('', $this->client->getResponse()->getContent());

        $this->requestJson('GET', '/api/me');
        $this->assertProblem(401, 'UNAUTHENTICATED');
    }

    public function testMeRequiresALoggedInUser(): void
    {
        $this->requestJson('GET', '/api/me');

        $this->assertProblem(401, 'UNAUTHENTICATED');
    }

    public function testMeReturnsTheLoggedInUser(): void
    {
        $this->logIn('dave');

        $this->requestJson('GET', '/api/me');

        self::assertResponseIsSuccessful();
        self::assertSame(['username' => 'dave'], $this->responseJson());
    }
}
