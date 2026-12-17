<?php

declare(strict_types=1);

namespace App\Api;

use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * Thrown by controllers to answer with a specific problem. ApiExceptionListener renders it.
 */
final class ApiProblemException extends HttpException
{
    public readonly Problem $problem;

    /**
     * @param list<FieldError> $errors
     */
    public function __construct(int $status, string $code, string $detail, array $errors = [])
    {
        parent::__construct($status, $detail);
        $this->problem = Problem::create($status, $code, $detail, $errors);
    }

    public static function notFound(string $code, string $detail): self
    {
        return new self(404, $code, $detail);
    }
}
