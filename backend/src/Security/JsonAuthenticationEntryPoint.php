<?php

declare(strict_types=1);

namespace App\Security;

use App\Api\Problem;
use App\Api\ProblemResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Security\Core\Exception\AuthenticationException;
use Symfony\Component\Security\Http\EntryPoint\AuthenticationEntryPointInterface;

/**
 * Answers requests that need a logged-in user with a 401 problem. The API has no login page to redirect to.
 */
final class JsonAuthenticationEntryPoint implements AuthenticationEntryPointInterface
{
    public function start(Request $request, ?AuthenticationException $authException = null): Response
    {
        return new ProblemResponse(Problem::create(401, 'UNAUTHENTICATED', 'Authentication required.'));
    }
}
