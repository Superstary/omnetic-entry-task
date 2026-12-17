<?php

declare(strict_types=1);

namespace App\Dto;

use App\Entity\Task;
use OpenApi\Attributes as OA;

#[OA\Schema(required: ['key', 'title', 'description', 'completed'])]
final readonly class TaskResponse
{
    public function __construct(
        #[OA\Property(description: 'Human-readable task identifier.', example: 'ZEN00001')]
        public string $key,
        #[OA\Property(example: 'Meeting with the contributors')]
        public string $title,
        #[OA\Property(description: 'Empty string when the task has no description.', example: '')]
        public string $description,
        #[OA\Property(example: false)]
        public bool $completed,
    ) {
    }

    public static function fromEntity(Task $task, string $key): self
    {
        return new self(
            key: $key,
            title: $task->getTitle(),
            description: $task->getDescription(),
            completed: $task->isCompleted(),
        );
    }
}
