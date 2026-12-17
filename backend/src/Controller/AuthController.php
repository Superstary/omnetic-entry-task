<?php

declare(strict_types=1);

namespace App\Controller;

use App\Api\ApiProblemException;
use App\Api\FieldError;
use App\Dto\LoginRequest;
use App\Dto\RegisterRequest;
use App\Dto\UserResponse;
use App\Entity\User;
use App\OpenApi\ProblemResponse;
use App\Repository\UserRepository;
use Doctrine\DBAL\Exception\UniqueConstraintViolationException;
use Doctrine\ORM\EntityManagerInterface;
use Nelmio\ApiDocBundle\Attribute\Model;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Attribute\MapRequestPayload;
use Symfony\Component\HttpKernel\Attribute\RateLimit;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Security\Http\Attribute\CurrentUser;

#[Route('/api', format: 'json')]
#[OA\Tag(name: 'Auth')]
final class AuthController extends AbstractController
{
    #[Route('/register', name: 'app_register', methods: ['POST'])]
    #[OA\Post(
        operationId: 'register',
        summary: 'Create an account and log in',
        description: 'Creates the account and starts a session at once: the response sets the session cookie, so the next requests are authenticated. The username is trimmed and has 3 to 180 characters. The password has at least 8 characters, with at least one uppercase letter, one digit and one special character.',
    )]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(
        ref: new Model(type: RegisterRequest::class),
        examples: [new OA\Examples(example: 'register', summary: 'A new account', value: ['username' => 'dave', 'password' => 'Correct-horse-1'])],
    ))]
    #[OA\Response(response: 201, description: 'Account created. The response sets the session cookie.', content: new OA\JsonContent(ref: new Model(type: UserResponse::class)))]
    #[ProblemResponse(409, 'The username is taken (code USERNAME_TAKEN, field error on `username`).', 'USERNAME_TAKEN', 'This username is already taken.', [
        ['field' => 'username', 'code' => 'USERNAME_TAKEN', 'message' => 'This username is already taken.'],
    ])]
    #[ProblemResponse(422, 'Invalid fields (code VALIDATION_FAILED). Each invalid field has one error.', 'VALIDATION_FAILED', 'The request has invalid fields.', [
        ['field' => 'username', 'code' => 'TOO_SHORT', 'message' => 'This value is too short. It should have 3 characters or more.'],
        ['field' => 'password', 'code' => 'MISSING_DIGIT', 'message' => 'The password must contain at least one digit.'],
    ])]
    #[ProblemResponse(403, 'The request comes from another site (code CSRF_CHECK_FAILED). See Security in the API description.', 'CSRF_CHECK_FAILED', 'The request does not come from this application.')]
    #[ProblemResponse(429, 'More than 10 registrations from one IP in an hour (code TOO_MANY_REQUESTS). The Retry-After header gives the seconds to wait.', 'TOO_MANY_REQUESTS', 'Too many requests. Try again later.')]
    #[RateLimit('register')]
    public function register(
        #[MapRequestPayload(acceptFormat: 'json')] RegisterRequest $request,
        UserRepository $userRepository,
        UserPasswordHasherInterface $passwordHasher,
        EntityManagerInterface $entityManager,
        Security $security,
    ): JsonResponse {
        $username = trim($request->username);
        if (null !== $userRepository->findOneBy(['username' => $username])) {
            throw $this->usernameTaken();
        }

        $user = new User($username, '');
        $user->setPassword($passwordHasher->hashPassword($user, $request->password));
        $entityManager->persist($user);

        try {
            $entityManager->flush();
        } catch (UniqueConstraintViolationException) {
            // Another request registered the same username between the check and the insert.
            throw $this->usernameTaken();
        }

        $security->login($user, 'json_login', 'main');

        return $this->json(UserResponse::fromEntity($user), Response::HTTP_CREATED);
    }

    /**
     * The json_login authenticator checks the credentials before this method runs.
     */
    #[Route('/login', name: 'app_login', methods: ['POST'])]
    #[OA\Post(
        operationId: 'login',
        summary: 'Log in with username and password',
        description: 'Starts a session: the response sets the session cookie, so the next requests are authenticated. A wrong password and an unknown username get the same answer. The username must match exactly: login does not trim it, and `Dave` and `dave` are two users.',
    )]
    #[OA\RequestBody(required: true, content: new OA\JsonContent(
        ref: new Model(type: LoginRequest::class),
        examples: [new OA\Examples(example: 'login', summary: 'Log in', value: ['username' => 'dave', 'password' => 'Correct-horse-1'])],
    ))]
    #[OA\Response(response: 200, description: 'Logged in. The response sets the session cookie.', content: new OA\JsonContent(ref: new Model(type: UserResponse::class)))]
    #[ProblemResponse(400, 'The body is not JSON, or it has no username or password (code BAD_REQUEST).', 'BAD_REQUEST', 'The key "password" must be provided.')]
    #[ProblemResponse(401, 'Invalid credentials (code INVALID_CREDENTIALS).', 'INVALID_CREDENTIALS', 'Invalid username or password.')]
    #[ProblemResponse(403, 'The request comes from another site (code CSRF_CHECK_FAILED). See Security in the API description.', 'CSRF_CHECK_FAILED', 'The request does not come from this application.')]
    #[ProblemResponse(429, 'More than 5 failed attempts for this username in a minute (code TOO_MANY_REQUESTS). The Retry-After header gives the seconds to wait.', 'TOO_MANY_REQUESTS', 'Too many failed login attempts. Try again later.')]
    public function login(#[CurrentUser] ?User $user): JsonResponse
    {
        if (null === $user) {
            // The route has the json format, so the json_login authenticator runs for every request
            // and answers failures itself. This is a fallback in case it did not run.
            throw new ApiProblemException(401, 'INVALID_CREDENTIALS', 'Invalid username or password.');
        }

        return $this->json(UserResponse::fromEntity($user));
    }

    /**
     * The firewall invalidates the session before this method runs (`logout.target: null`).
     */
    #[Route('/logout', name: 'app_logout', methods: ['POST'])]
    #[OA\Post(
        operationId: 'logout',
        summary: 'Log out and invalidate the session',
        description: 'Ends the session of the cookie. The next requests answer 401 until the user logs in again. The request has no body.',
    )]
    #[OA\Response(response: 204, description: 'Logged out.')]
    #[ProblemResponse(401, 'Not logged in (code UNAUTHENTICATED).', 'UNAUTHENTICATED', 'Authentication required.')]
    #[ProblemResponse(403, 'The request comes from another site (code CSRF_CHECK_FAILED). See Security in the API description.', 'CSRF_CHECK_FAILED', 'The request does not come from this application.')]
    public function logout(): Response
    {
        return new Response(status: Response::HTTP_NO_CONTENT);
    }

    #[Route('/me', name: 'app_me', methods: ['GET'])]
    #[OA\Get(
        operationId: 'me',
        summary: 'The logged-in user',
        description: 'Tells whether the session cookie is valid. A client calls it at start-up: 200 means logged in, 401 means it shows the login page.',
    )]
    #[OA\Response(response: 200, description: 'The logged-in user.', content: new OA\JsonContent(ref: new Model(type: UserResponse::class)))]
    #[ProblemResponse(401, 'Not logged in (code UNAUTHENTICATED).', 'UNAUTHENTICATED', 'Authentication required.')]
    public function me(#[CurrentUser] User $user): JsonResponse
    {
        return $this->json(UserResponse::fromEntity($user));
    }

    private function usernameTaken(): ApiProblemException
    {
        $message = 'This username is already taken.';

        return new ApiProblemException(409, 'USERNAME_TAKEN', $message, [new FieldError('username', 'USERNAME_TAKEN', $message)]);
    }
}
