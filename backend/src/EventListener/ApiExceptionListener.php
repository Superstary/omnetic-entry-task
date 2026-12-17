<?php

declare(strict_types=1);

namespace App\EventListener;

use App\Api\ApiProblemException;
use App\Api\FieldError;
use App\Api\Problem;
use App\Api\ProblemResponse;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\ExceptionEvent;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\Validator\ConstraintViolation;
use Symfony\Component\Validator\ConstraintViolationInterface;
use Symfony\Component\Validator\Exception\ValidationFailedException;

/**
 * Renders every exception under /api as a Problem (RFC 9457), so clients get a single error format.
 * Priority -64 runs after the exception is logged (0) and before Symfony's own error page (-128).
 */
#[AsEventListener(priority: -64)]
final class ApiExceptionListener
{
    private const array CODES = [
        400 => 'BAD_REQUEST',
        401 => 'UNAUTHENTICATED',
        403 => 'FORBIDDEN',
        404 => 'NOT_FOUND',
        405 => 'METHOD_NOT_ALLOWED',
        409 => 'CONFLICT',
        415 => 'UNSUPPORTED_MEDIA_TYPE',
        422 => 'VALIDATION_FAILED',
        429 => 'TOO_MANY_REQUESTS',
    ];

    /** Details of the HTTP errors that Symfony throws without a message. */
    private const array DETAILS = [
        429 => 'Too many requests. Try again later.',
    ];

    public function __invoke(ExceptionEvent $event): void
    {
        if (!str_starts_with($event->getRequest()->getPathInfo(), '/api')) {
            return;
        }

        $exception = $event->getThrowable();
        $headers = $exception instanceof HttpExceptionInterface ? $exception->getHeaders() : [];

        $event->setResponse(new ProblemResponse($this->toProblem($exception), $headers));
    }

    private function toProblem(\Throwable $exception): Problem
    {
        if ($exception instanceof ApiProblemException) {
            return $exception->problem;
        }

        // #[MapRequestPayload]: invalid values and values of a wrong type.
        if ($exception->getPrevious() instanceof ValidationFailedException) {
            $errors = array_map($this->toFieldError(...), iterator_to_array($exception->getPrevious()->getViolations(), false));

            return Problem::create(422, 'VALIDATION_FAILED', 'The request has invalid fields.', $errors);
        }

        if ($exception instanceof HttpExceptionInterface && $exception->getStatusCode() < 500) {
            $status = $exception->getStatusCode();

            return Problem::create($status, self::CODES[$status] ?? 'CLIENT_ERROR', $exception->getMessage() ?: (self::DETAILS[$status] ?? null));
        }

        // Server errors never reveal internals; the exception is in the log.
        $status = $exception instanceof HttpExceptionInterface ? $exception->getStatusCode() : 500;

        return Problem::create($status, 'INTERNAL_ERROR', 'An unexpected error occurred.');
    }

    private function toFieldError(ConstraintViolationInterface $violation): FieldError
    {
        $constraint = $violation instanceof ConstraintViolation ? $violation->getConstraint() : null;
        $code = 'INVALID';
        if (null !== $constraint && null !== $violation->getCode()) {
            try {
                // TOO_SHORT_ERROR => TOO_SHORT
                $code = preg_replace('/_ERROR$/', '', $constraint::getErrorName($violation->getCode())) ?? $code;
            } catch (\Throwable) {
            }
        }

        return new FieldError($violation->getPropertyPath(), $code, (string) $violation->getMessage());
    }
}
