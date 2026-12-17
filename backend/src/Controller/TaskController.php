<?php

declare(strict_types=1);

namespace App\Controller;

use App\Api\ApiProblemException;
use App\Dto\CreateTaskRequest;
use App\Dto\TaskResponse;
use App\Dto\UpdateTaskRequest;
use App\Entity\Task;
use App\Entity\User;
use App\OpenApi\ProblemResponse;
use App\Repository\TaskRepository;
use App\Task\TaskCreator;
use App\Task\TaskKeyFormatter;
use Doctrine\ORM\EntityManagerInterface;
use Nelmio\ApiDocBundle\Attribute\Model;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

/**
 * Task CRUD. Every operation works only with the tasks of the logged-in user; a task of another
 * user answers 404, so its existence is not revealed.
 */
#[Route('/api/tasks', format: 'json')]
#[OA\Tag(name: 'Tasks')]
#[ProblemResponse(401, 'Not logged in (code UNAUTHENTICATED).', 'UNAUTHENTICATED', 'Authentication required.')]
final class TaskController extends AbstractController
{
    public function __construct(
        private readonly TaskRepository $taskRepository,
        private readonly TaskKeyFormatter $taskKeyFormatter,
        private readonly EntityManagerInterface $entityManager,
    ) {
    }

    #[Route('', name: 'task_list', methods: ['GET'])]
    #[OA\Get(operationId: 'listTasks', summary: 'List my tasks')]
    #[OA\Response(
        response: 200,
        description: 'Tasks of the logged-in user, ordered by key.',
        content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: new Model(type: TaskResponse::class))),
    )]
    public function list(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(array_map($this->toResponse(...), $this->taskRepository->findByUserOrdered($user)));
    }

    #[Route('', name: 'task_create', methods: ['POST'])]
    #[OA\Post(
        operationId: 'createTask',
        summary: 'Create a task',
        description: 'The task gets the next key of the user (ZEN00001, ZEN00002...) and starts as not completed. The title is trimmed and has at most 255 characters. The description is optional and has at most 10,000 characters.',
    )]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(
        ref: new Model(type: CreateTaskRequest::class),
        examples: [
            new OA\Examples(example: 'titleOnly', summary: 'Only a title', value: ['title' => 'Lunch with Eddie']),
            new OA\Examples(example: 'withDescription', summary: 'Title and description', value: ['title' => 'Meeting with the contributors', 'description' => 'Bring the slides.']),
        ],
    ))]
    #[OA\Response(response: 201, description: 'The created task.', content: new OA\JsonContent(ref: new Model(type: TaskResponse::class)))]
    #[ProblemResponse(422, 'Invalid fields (code VALIDATION_FAILED).', 'VALIDATION_FAILED', 'The request has invalid fields.', [
        ['field' => 'title', 'code' => 'IS_BLANK', 'message' => 'This value should not be blank.'],
    ])]
    #[ProblemResponse(403, 'The request comes from another site (code CSRF_CHECK_FAILED). See Security in the API description.', 'CSRF_CHECK_FAILED', 'The request does not come from this application.')]
    public function create(#[CurrentUser] User $user, #[MapRequestPayload(acceptFormat: 'json')] CreateTaskRequest $request, TaskCreator $taskCreator): JsonResponse
    {
        $task = $taskCreator->create($user, trim($request->title), $request->description);

        return $this->json($this->toResponse($task), Response::HTTP_CREATED);
    }

    #[Route('/{key}', name: 'task_get', methods: ['GET'])]
    #[OA\Get(operationId: 'getTask', summary: 'Get a task')]
    #[OA\Parameter(name: 'key', in: 'path', description: 'Key of the task.', example: 'ZEN00001')]
    #[OA\Response(response: 200, description: 'The task.', content: new OA\JsonContent(ref: new Model(type: TaskResponse::class)))]
    #[ProblemResponse(404, 'Task not found, or it belongs to another user (code TASK_NOT_FOUND).', 'TASK_NOT_FOUND', 'Task not found.')]
    public function get(#[CurrentUser] User $user, string $key): JsonResponse
    {
        return $this->json($this->toResponse($this->findTask($user, $key)));
    }

    #[Route('/{key}', name: 'task_update', methods: ['PATCH'])]
    #[OA\Patch(operationId: 'updateTask', summary: 'Update a task', description: 'Partial update: only the fields that are sent change.')]
    #[OA\Parameter(name: 'key', in: 'path', description: 'Key of the task.', example: 'ZEN00001')]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(
        ref: new Model(type: UpdateTaskRequest::class),
        examples: [
            new OA\Examples(example: 'complete', summary: 'Mark as completed', value: ['completed' => true]),
            new OA\Examples(example: 'reopen', summary: 'Mark as incomplete', value: ['completed' => false]),
            new OA\Examples(example: 'edit', summary: 'Change the title and the description', value: ['title' => 'Dinner with Eddie', 'description' => 'At 7 pm.']),
            new OA\Examples(example: 'clearDescription', summary: 'Remove the description', value: ['description' => '']),
        ],
    ))]
    #[OA\Response(response: 200, description: 'The updated task.', content: new OA\JsonContent(ref: new Model(type: TaskResponse::class)))]
    #[ProblemResponse(404, 'Task not found, or it belongs to another user (code TASK_NOT_FOUND).', 'TASK_NOT_FOUND', 'Task not found.')]
    #[ProblemResponse(422, 'Invalid fields (code VALIDATION_FAILED).', 'VALIDATION_FAILED', 'The request has invalid fields.', [
        ['field' => 'completed', 'code' => 'INVALID', 'message' => 'This value should be of type bool|null.'],
    ])]
    #[ProblemResponse(403, 'The request comes from another site (code CSRF_CHECK_FAILED). See Security in the API description.', 'CSRF_CHECK_FAILED', 'The request does not come from this application.')]
    public function update(#[CurrentUser] User $user, string $key, #[MapRequestPayload(acceptFormat: 'json')] UpdateTaskRequest $request): JsonResponse
    {
        $task = $this->findTask($user, $key);

        if (null !== $request->title) {
            $task->setTitle(trim($request->title));
        }
        if (null !== $request->description) {
            $task->setDescription($request->description);
        }
        if (null !== $request->completed) {
            $task->setCompleted($request->completed);
        }
        $this->entityManager->flush();

        return $this->json($this->toResponse($task));
    }

    #[Route('/{key}', name: 'task_delete', methods: ['DELETE'])]
    #[OA\Delete(operationId: 'deleteTask', summary: 'Delete a task')]
    #[OA\Parameter(name: 'key', in: 'path', description: 'Key of the task.', example: 'ZEN00001')]
    #[OA\Response(response: 204, description: 'Deleted. The key is never reused.')]
    #[ProblemResponse(404, 'Task not found, or it belongs to another user (code TASK_NOT_FOUND).', 'TASK_NOT_FOUND', 'Task not found.')]
    #[ProblemResponse(403, 'The request comes from another site (code CSRF_CHECK_FAILED). See Security in the API description.', 'CSRF_CHECK_FAILED', 'The request does not come from this application.')]
    public function delete(#[CurrentUser] User $user, string $key): Response
    {
        $task = $this->findTask($user, $key);

        $this->entityManager->remove($task);
        $this->entityManager->flush();

        return new Response(status: Response::HTTP_NO_CONTENT);
    }

    /**
     * @throws ApiProblemException 404 when the key is malformed or the task is not the user's
     */
    private function findTask(User $user, string $key): Task
    {
        $number = $this->taskKeyFormatter->parse($key);
        $task = null === $number ? null : $this->taskRepository->findOneByUserAndNumber($user, $number);

        return $task ?? throw ApiProblemException::notFound('TASK_NOT_FOUND', 'Task not found.');
    }

    private function toResponse(Task $task): TaskResponse
    {
        return TaskResponse::fromEntity($task, $this->taskKeyFormatter->format($task->getNumber()));
    }
}
