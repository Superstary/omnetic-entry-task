<?php

declare(strict_types=1);

namespace App\Task;

use App\Entity\Task;
use App\Entity\User;
use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;

final readonly class TaskCreator
{
    public function __construct(
        private EntityManagerInterface $entityManager,
    ) {
    }

    public function create(User $user, string $title, string $description): Task
    {
        return $this->entityManager->wrapInTransaction(function () use ($user, $title, $description): Task {
            // SELECT ... FOR UPDATE on the user row: concurrent requests of the same user wait here,
            // and the refresh loads the counter as the previous request left it.
            $this->entityManager->refresh($user, LockMode::PESSIMISTIC_WRITE);

            $task = new Task($user, $user->allocateTaskNumber(), $title, $description);
            $this->entityManager->persist($task);

            return $task;
        });
    }
}
