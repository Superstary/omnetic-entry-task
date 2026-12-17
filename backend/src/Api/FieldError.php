<?php

declare(strict_types=1);

namespace App\Api;

use OpenApi\Attributes as OA;

#[OA\Schema(required: ['field', 'code', 'message'])]
final readonly class FieldError
{
    public function __construct(
        #[OA\Property(description: 'Path of the field in the request body, dotted for nested fields.', example: 'title')]
        public string $field,
        #[OA\Property(description: 'Machine-readable error code.', example: 'IS_BLANK')]
        public string $code,
        #[OA\Property(description: 'Human-readable message.', example: 'This value should not be blank.')]
        public string $message,
    ) {
    }
}
