<?php

declare(strict_types=1);

namespace App\Dto;

use App\Entity\User;
use OpenApi\Attributes as OA;

#[OA\Schema(required: ['username'])]
final readonly class UserResponse
{
    public function __construct(
        #[OA\Property(example: 'dave')]
        public string $username,
    ) {
    }

    public static function fromEntity(User $user): self
    {
        return new self($user->getUsername());
    }
}
