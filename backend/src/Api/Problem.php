<?php

declare(strict_types=1);

namespace App\Api;

use OpenApi\Attributes as OA;
use Symfony\Component\HttpFoundation\Response;

/**
 * The body of every API error: Problem Details for HTTP APIs (RFC 9457), served as
 * application/problem+json. `code` and `errors` are extension members.
 */
#[OA\Schema(required: ['type', 'title', 'status', 'code'])]
final readonly class Problem
{
    /**
     * @param list<FieldError> $errors
     */
    public function __construct(
        #[OA\Property(description: 'Always about:blank: the problem is identified by `code`.', example: 'about:blank')]
        public string $type,
        #[OA\Property(description: 'Reason phrase of the HTTP status.', example: 'Unprocessable Content')]
        public string $title,
        #[OA\Property(example: 422)]
        public int $status,
        #[OA\Property(description: 'Machine-readable error code, stable for clients.', example: 'VALIDATION_FAILED')]
        public string $code,
        #[OA\Property(description: 'Human-readable explanation of this occurrence.', example: 'The request has invalid fields.')]
        public ?string $detail = null,
        /** @var list<FieldError> */
        #[OA\Property(description: 'Errors of individual request fields. Present only when a field caused the problem.')]
        public array $errors = [],
    ) {
    }

    /**
     * @param list<FieldError> $errors
     */
    public static function create(int $status, string $code, ?string $detail = null, array $errors = []): self
    {
        return new self('about:blank', Response::$statusTexts[$status] ?? 'Error', $status, $code, $detail, $errors);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        $data = [
            'type' => $this->type,
            'title' => $this->title,
            'status' => $this->status,
            'code' => $this->code,
        ];
        if (null !== $this->detail) {
            $data['detail'] = $this->detail;
        }
        if ([] !== $this->errors) {
            $data['errors'] = array_map(
                static fn (FieldError $error): array => ['field' => $error->field, 'code' => $error->code, 'message' => $error->message],
                $this->errors,
            );
        }

        return $data;
    }
}
