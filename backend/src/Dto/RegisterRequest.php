<?php

declare(strict_types=1);

namespace App\Dto;

use App\Validator\PasswordRules;
use OpenApi\Attributes as OA;
use Symfony\Component\Validator\Constraints as Assert;

#[OA\Schema(required: ['username', 'password'])]
final readonly class RegisterRequest
{
    public function __construct(
        // Sequentially: one error per field, not "blank" and "too short" together.
        #[Assert\Sequentially([new Assert\NotBlank(normalizer: 'trim'), new Assert\Length(min: 3, max: 180, normalizer: 'trim')])]
        #[OA\Property(description: 'Leading and trailing whitespace is removed.', example: 'dave')]
        public string $username = '',
        // The password hasher rejects more than 4096 bytes, so the maximum counts bytes, not characters.
        #[Assert\Sequentially([
            new Assert\NotBlank(),
            new Assert\Length(min: 8),
            new Assert\Length(max: 4096, countUnit: Assert\Length::COUNT_BYTES),
            new PasswordRules(),
        ])]
        #[OA\Property(
            description: 'At least 8 characters and at most 4096 bytes, with at least one uppercase letter, one digit and one special character (not a letter, a digit or whitespace).',
            format: 'password',
            example: 'Correct-horse-1',
        )]
        public string $password = '',
    ) {
    }
}
