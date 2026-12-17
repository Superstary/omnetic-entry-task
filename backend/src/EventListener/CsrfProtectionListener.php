<?php

declare(strict_types=1);

namespace App\EventListener;

use App\Api\ApiProblemException;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\Security\Csrf\CsrfToken;
use Symfony\Component\Security\Csrf\CsrfTokenManagerInterface;
use Symfony\Component\Security\Csrf\SameOriginCsrfTokenManager;

/**
 * A request that changes data must come from the app itself. SameSite=Lax does not cover login and
 * register, which need no cookie.
 *
 * SameOriginCsrfTokenManager accepts the request when the browser says it comes from the same
 * origin (Sec-Fetch-Site, Origin or Referer), or when the client sends a random token of at least
 * 24 characters in the csrf-token header: another site cannot add that header without CORS.
 *
 * Priority 16 runs before the firewall (8), so a forged login is rejected before it logs anybody in.
 */
#[AsEventListener(event: KernelEvents::REQUEST, priority: 16)]
final readonly class CsrfProtectionListener
{
    /** Token id of the API, listed in framework.csrf_protection.stateless_token_ids. */
    public const string TOKEN_ID = 'api';

    /** Header of the token, the cookie_name of framework.csrf_protection (its default). */
    public const string HEADER = 'csrf-token';

    public function __construct(
        private CsrfTokenManagerInterface $csrfTokenManager,
    ) {
    }

    public function __invoke(RequestEvent $event): void
    {
        $request = $event->getRequest();
        if (!$event->isMainRequest() || $request->isMethodSafe() || !str_starts_with($request->getPathInfo(), '/api')) {
            return;
        }

        // Without the header, the token value is the cookie name: the manager then checks only the origin.
        $token = new CsrfToken(self::TOKEN_ID, $request->headers->get(self::HEADER) ?? self::HEADER);
        if (!$this->csrfTokenManager->isTokenValid($token)) {
            throw new ApiProblemException(403, 'CSRF_CHECK_FAILED', 'The request does not come from this application.');
        }
    }
}
