<?php

declare(strict_types=1);

namespace App\Dto;

use OpenApi\Attributes as OA;
use Symfony\Component\Validator\Constraints as Assert;

/**
 * Partial update: a field that is missing (or null) stays unchanged.
 */
final readonly class UpdateTaskRequest
{
    public function __construct(
        #[Assert\Sequentially([new Assert\NotBlank(allowNull: true, normalizer: 'trim'), new Assert\Length(max: 255, normalizer: 'trim')])]
        #[OA\Property(description: 'Leading and trailing whitespace is removed.', example: 'Meeting with the contributors')]
        public ?string $title = null,
        #[Assert\Length(max: 10000)]
        #[OA\Property(example: 'Bring the slides.')]
        public ?string $description = null,
        #[OA\Property(example: true)]
        public ?bool $completed = null,
    ) {
    }
}
