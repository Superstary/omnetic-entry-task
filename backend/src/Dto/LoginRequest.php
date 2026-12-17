<?php

declare(strict_types=1);

namespace App\Dto;

use OpenApi\Attributes as OA;

/**
 * Body of POST /api/login. The security firewall reads it, so this class only documents it.
 */
#[OA\Schema(required: ['username', 'password'])]
final readonly class LoginRequest
{
    public function __construct(
        #[OA\Property(example: 'dave')]
        public string $username,
        #[OA\Property(format: 'password', example: 'Correct-horse-1')]
        public string $password,
    ) {
    }
}
