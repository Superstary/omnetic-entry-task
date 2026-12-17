<?php

declare(strict_types=1);

namespace App\Api;

use Symfony\Component\HttpFoundation\JsonResponse;

final class ProblemResponse extends JsonResponse
{
    /**
     * @param array<mixed> $headers headers of the exception, see HttpExceptionInterface::getHeaders()
     */
    public function __construct(Problem $problem, array $headers = [])
    {
        parent::__construct($problem->toArray(), $problem->status, ['Content-Type' => 'application/problem+json'] + $headers);
    }
}
