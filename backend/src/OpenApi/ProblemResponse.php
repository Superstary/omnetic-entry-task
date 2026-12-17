<?php

declare(strict_types=1);

namespace App\OpenApi;

use App\Api\Problem;
use Nelmio\ApiDocBundle\Attribute\Model;
use OpenApi\Attributes as OA;
use Symfony\Component\HttpFoundation\Response;

/**
 * OpenAPI error response with a Problem body. The example is built the way ApiExceptionListener
 * builds the real response.
 */
#[\Attribute(\Attribute::TARGET_CLASS | \Attribute::TARGET_METHOD | \Attribute::IS_REPEATABLE)]
final class ProblemResponse extends OA\Response
{
    /**
     * @param list<array{field: string, code: string, message: string}> $errors
     */
    public function __construct(int $response, string $description, string $code, string $detail, array $errors = [])
    {
        $example = [
            'type' => 'about:blank',
            'title' => Response::$statusTexts[$response] ?? 'Error',
            'status' => $response,
            'code' => $code,
            'detail' => $detail,
        ];
        if ([] !== $errors) {
            $example['errors'] = $errors;
        }

        parent::__construct(
            response: $response,
            description: $description,
            content: new OA\MediaType(
                mediaType: 'application/problem+json',
                schema: new OA\Schema(ref: new Model(type: Problem::class)),
                example: $example,
            ),
        );
    }
}
