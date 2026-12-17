<?php

declare(strict_types=1);

namespace App\Security;

use App\Api\Problem;
use App\Api\ProblemResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Core\Exception\TooManyLoginAttemptsAuthenticationException;
use Symfony\Component\Security\Http\Authentication\AuthenticationFailureHandlerInterface;

/**
 * A failed POST /api/login. The message does not say whether the username or the password was wrong.
 */
final class JsonLoginFailureHandler implements AuthenticationFailureHandlerInterface
{
    public function onAuthenticationFailure(Request $request, AuthenticationException $exception): Response
    {
        if ($exception instanceof TooManyLoginAttemptsAuthenticationException) {
            $minutes = $exception->getMessageData()['%minutes%'] ?? null;

            return new ProblemResponse(
                Problem::create(429, 'TOO_MANY_REQUESTS', 'Too many failed login attempts. Try again later.'),
                ['Retry-After' => (string) (60 * (\is_int($minutes) ? $minutes : 1))],
            );
        }

        return new ProblemResponse(Problem::create(401, 'INVALID_CREDENTIALS', 'Invalid username or password.'));
    }
}
