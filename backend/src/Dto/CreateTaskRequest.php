<?php

declare(strict_types=1);

namespace App\Dto;

use OpenApi\Attributes as OA;
use Symfony\Component\Validator\Constraints as Assert;

#[OA\Schema(required: ['title'])]
final readonly class CreateTaskRequest
{
    public function __construct(
        #[Assert\Sequentially([new Assert\NotBlank(normalizer: 'trim'), new Assert\Length(max: 255, normalizer: 'trim')])]
        #[OA\Property(description: 'Leading and trailing whitespace is removed.', example: 'Meeting with the contributors')]
        public string $title = '',
        #[Assert\Length(max: 10000)]
        #[OA\Property(example: '')]
        public string $description = '',
    ) {
    }
}
