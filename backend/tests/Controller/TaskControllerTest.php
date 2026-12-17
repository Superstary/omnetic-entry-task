<?php

declare(strict_types=1);

namespace App\Tests\Controller;

use App\Entity\User;
use App\Task\TaskCreator;
use App\Tests\ApiTestCase;
use PHPUnit\Framework\Attributes\DataProvider;

final class TaskControllerTest extends ApiTestCase
{
    /**
     * @return array{key: string, title: string, description: string, completed: bool} the task as the API returns it
     */
    private function createTask(string $title = 'Lunch with Eddie', string $description = ''): array
    {
        $this->requestJson('POST', '/api/tasks', ['title' => $title, 'description' => $description]);
        self::assertResponseStatusCodeSame(201);

        $task = $this->responseJson();
        self::assertIsString($task['key']);
        self::assertIsString($task['title']);
        self::assertIsString($task['description']);
        self::assertIsBool($task['completed']);

        return ['key' => $task['key'], 'title' => $task['title'], 'description' => $task['description'], 'completed' => $task['completed']];
    }

    private function createTaskOf(User $user, string $title): void
    {
        static::getContainer()->get(TaskCreator::class)->create($user, $title, '');
    }

    /**
     * @return iterable<string, array{string, string}>
     */
    public static function endpoints(): iterable
    {
        yield 'list' => ['GET', '/api/tasks'];
        yield 'create' => ['POST', '/api/tasks'];
        yield 'get' => ['GET', '/api/tasks/ZEN00001'];
        yield 'update' => ['PATCH', '/api/tasks/ZEN00001'];
        yield 'delete' => ['DELETE', '/api/tasks/ZEN00001'];
    }

    #[DataProvider('endpoints')]
    public function testEveryEndpointRequiresALoggedInUser(string $method, string $uri): void
    {
        $this->requestJson($method, $uri, ['title' => 'Lunch']);

        $this->assertProblem(401, 'UNAUTHENTICATED');
    }

    public function testListIsEmptyForANewUser(): void
    {
        $this->logIn();

        $this->requestJson('GET', '/api/tasks');

        self::assertResponseIsSuccessful();
        self::assertSame([], $this->responseJson());
    }

    public function testListReturnsOnlyMyTasksOrderedByKey(): void
    {
        $this->createTaskOf($this->createUser('eve'), 'Task of Eve');
        $this->logIn('dave');
        $this->createTask('First');
        $this->createTask('Second');

        $this->requestJson('GET', '/api/tasks');

        self::assertResponseIsSuccessful();
        self::assertSame([
            ['key' => 'ZEN00001', 'title' => 'First', 'description' => '', 'completed' => false],
            ['key' => 'ZEN00002', 'title' => 'Second', 'description' => '', 'completed' => false],
        ], $this->responseJson());
    }

    public function testCreateReturnsTheTaskWithATrimmedTitle(): void
    {
        $this->logIn();

        $this->requestJson('POST', '/api/tasks', ['title' => '  Lunch with Eddie  ', 'description' => 'At noon.']);

        self::assertResponseStatusCodeSame(201);
        self::assertSame(
            ['key' => 'ZEN00001', 'title' => 'Lunch with Eddie', 'description' => 'At noon.', 'completed' => false],
            $this->responseJson(),
        );
    }

    public function testCreateAcceptsTheLongestTitleAndDescription(): void
    {
        $this->logIn();
        $title = str_repeat('a', 255);
        $description = str_repeat('b', 10000);

        // The spaces around the title are trimmed before its length is checked.
        $this->requestJson('POST', '/api/tasks', ['title' => '  '.$title.'  ', 'description' => $description]);

        self::assertResponseStatusCodeSame(201);
        self::assertSame($title, $this->responseJson()['title']);
        self::assertSame($description, $this->responseJson()['description']);
    }

    public function testUpdateAcceptsTheLongestTitleWithSpacesAround(): void
    {
        $this->logIn();
        $task = $this->createTask();
        $title = str_repeat('a', 255);

        $this->requestJson('PATCH', '/api/tasks/'.$task['key'], ['title' => '   '.$title.'   ']);

        self::assertResponseIsSuccessful();
        self::assertSame($title, $this->responseJson()['title']);
    }

    public function testCreateWithoutADescription(): void
    {
        $this->logIn();

        $this->requestJson('POST', '/api/tasks', ['title' => 'Lunch']);

        self::assertResponseStatusCodeSame(201);
        self::assertSame('', $this->responseJson()['description']);
    }

    /**
     * @param array<string, mixed>  $body
     * @param array<string, string> $fieldErrors
     */
    #[DataProvider('invalidTasks')]
    public function testCreateRejectsInvalidFields(array $body, array $fieldErrors): void
    {
        $this->logIn();

        $this->requestJson('POST', '/api/tasks', $body);

        $this->assertProblem(422, 'VALIDATION_FAILED', $fieldErrors);
    }

    /**
     * @return iterable<string, array{array<string, mixed>, array<string, string>}>
     */
    public static function invalidTasks(): iterable
    {
        yield 'missing title' => [['description' => 'x'], ['title' => 'IS_BLANK']];
        yield 'empty title' => [['title' => ''], ['title' => 'IS_BLANK']];
        yield 'whitespace title' => [['title' => '   '], ['title' => 'IS_BLANK']];
        yield 'too long title' => [['title' => str_repeat('a', 256)], ['title' => 'TOO_LONG']];
        yield 'wrong type of title' => [['title' => 42], ['title' => 'INVALID']];
        yield 'too long description' => [['title' => 'Lunch', 'description' => str_repeat('a', 10001)], ['description' => 'TOO_LONG']];
        yield 'null description' => [['title' => 'Lunch', 'description' => null], ['description' => 'INVALID']];
    }

    public function testCreateRejectsInvalidJson(): void
    {
        $this->logIn();

        $this->requestRaw('POST', '/api/tasks', '{"title":');

        $this->assertProblem(400, 'BAD_REQUEST');
    }

    public function testCreateAcceptsOnlyJson(): void
    {
        $this->logIn();

        $this->requestRaw('POST', '/api/tasks', 'title=Lunch', 'application/x-www-form-urlencoded');

        $this->assertProblem(415, 'UNSUPPORTED_MEDIA_TYPE');
    }

    public function testGetReturnsTheTask(): void
    {
        $this->logIn();
        $task = $this->createTask('Lunch', 'At noon.');

        $this->requestJson('GET', '/api/tasks/'.$task['key']);

        self::assertResponseIsSuccessful();
        self::assertSame($task, $this->responseJson());
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function unknownKeys(): iterable
    {
        yield 'no such task' => ['ZEN00099'];
        yield 'missing zero padding' => ['ZEN1'];
        yield 'extra zero padding' => ['ZEN000001'];
        yield 'wrong prefix' => ['ABC00001'];
        yield 'zero' => ['ZEN00000'];
        yield 'number out of the INT range' => ['ZEN2147483648'];
        yield 'number out of the PHP int range' => ['ZEN99999999999999999999'];
        yield 'not a key' => ['lunch'];
        yield 'other prefix' => ['ZT-00001'];
    }

    #[DataProvider('unknownKeys')]
    public function testGetAnUnknownKey(string $key): void
    {
        $this->logIn();
        $this->createTask();

        $this->requestJson('GET', '/api/tasks/'.$key);

        $this->assertProblem(404, 'TASK_NOT_FOUND');
    }

    /**
     * The frontend encodes the key, so a key from a crafted link stays in the path of a task.
     */
    public function testAnEncodedSlashInTheKeyIsNotFound(): void
    {
        $this->logIn();

        $this->requestJson('GET', '/api/tasks/..%2Fme');

        self::assertResponseStatusCodeSame(404);
        self::assertResponseHeaderSame('Content-Type', 'application/problem+json');
    }

    public function testATaskOfAnotherUserIsNotFound(): void
    {
        $this->createTaskOf($this->createUser('eve'), 'Task of Eve');
        $this->logIn('dave');

        $this->requestJson('GET', '/api/tasks/ZEN00001');
        $this->assertProblem(404, 'TASK_NOT_FOUND');

        $this->requestJson('PATCH', '/api/tasks/ZEN00001', ['completed' => true]);
        $this->assertProblem(404, 'TASK_NOT_FOUND');

        $this->requestJson('DELETE', '/api/tasks/ZEN00001');
        $this->assertProblem(404, 'TASK_NOT_FOUND');
    }

    public function testUpdateChangesOnlyTheFieldsThatAreSent(): void
    {
        $this->logIn();
        $task = $this->createTask('Lunch', 'At noon.');

        $this->requestJson('PATCH', '/api/tasks/'.$task['key'], ['completed' => true]);

        self::assertResponseIsSuccessful();
        self::assertSame(array_merge($task, ['completed' => true]), $this->responseJson());

        $this->requestJson('PATCH', '/api/tasks/'.$task['key'], ['title' => ' Dinner ', 'description' => '']);

        self::assertResponseIsSuccessful();
        self::assertSame(
            ['key' => $task['key'], 'title' => 'Dinner', 'description' => '', 'completed' => true],
            $this->responseJson(),
        );
    }

    /**
     * @param array<string, mixed>  $body
     * @param array<string, string> $fieldErrors
     */
    #[DataProvider('invalidUpdates')]
    public function testUpdateRejectsInvalidFields(array $body, array $fieldErrors): void
    {
        $this->logIn();
        $task = $this->createTask();

        $this->requestJson('PATCH', '/api/tasks/'.$task['key'], $body);

        $this->assertProblem(422, 'VALIDATION_FAILED', $fieldErrors);

        $this->requestJson('GET', '/api/tasks/'.$task['key']);
        self::assertSame($task, $this->responseJson(), 'A rejected update changes nothing.');
    }

    /**
     * @return iterable<string, array{array<string, mixed>, array<string, string>}>
     */
    public static function invalidUpdates(): iterable
    {
        yield 'empty title' => [['title' => ''], ['title' => 'IS_BLANK']];
        yield 'whitespace title' => [['title' => '  '], ['title' => 'IS_BLANK']];
        yield 'too long title' => [['title' => str_repeat('a', 256)], ['title' => 'TOO_LONG']];
        yield 'too long description' => [['description' => str_repeat('a', 10001)], ['description' => 'TOO_LONG']];
        yield 'wrong type of completed' => [['completed' => 'yes'], ['completed' => 'INVALID']];
    }

    public function testUpdateAnUnknownTask(): void
    {
        $this->logIn();

        $this->requestJson('PATCH', '/api/tasks/ZEN00001', ['completed' => true]);

        $this->assertProblem(404, 'TASK_NOT_FOUND');
    }

    public function testUpdateRejectsInvalidJson(): void
    {
        $this->logIn();
        $task = $this->createTask();

        $this->requestRaw('PATCH', '/api/tasks/'.$task['key'], '{"completed":');

        $this->assertProblem(400, 'BAD_REQUEST');
    }

    public function testDeleteRemovesTheTaskAndItsKeyIsNotReused(): void
    {
        $this->logIn();
        $task = $this->createTask('First');

        $this->requestJson('DELETE', '/api/tasks/'.$task['key']);

        self::assertResponseStatusCodeSame(204);
        self::assertSame('', $this->client->getResponse()->getContent());

        $this->requestJson('GET', '/api/tasks/'.$task['key']);
        $this->assertProblem(404, 'TASK_NOT_FOUND');

        self::assertSame('ZEN00002', $this->createTask('Second')['key']);
    }

    public function testDeleteAnUnknownTask(): void
    {
        $this->logIn();

        $this->requestJson('DELETE', '/api/tasks/ZEN00001');

        $this->assertProblem(404, 'TASK_NOT_FOUND');
    }

    public function testAnUnsupportedMethod(): void
    {
        $this->logIn();
        $task = $this->createTask();

        $this->requestJson('PUT', '/api/tasks/'.$task['key'], ['title' => 'Lunch']);

        $this->assertProblem(405, 'METHOD_NOT_ALLOWED');
    }

    public function testAnUnknownApiRoute(): void
    {
        $this->logIn();

        $this->requestJson('GET', '/api/unknown');

        $this->assertProblem(404, 'NOT_FOUND');
    }
}
