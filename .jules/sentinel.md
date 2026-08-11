# Sentinel's Journal - Critical Security Learnings Only

This journal contains only critical, unique security learnings from maintaining and securing the Variation Audit codebase.

## 2026-07-27 - [Hardened JWT Secret Validation]
**Vulnerability:** A weak JWT secret (e.g., short string) makes the signature vulnerable to offline brute-force attacks (HS256).
**Learning:** Enforcing a minimum length of 32 characters (256 bits) at startup protects against weak configuration.
**Prevention:** Use a pydantic validator to fail-fast at startup if `VA_JWT_SECRET` is too short.

## 2026-10-24 - [Robust OAuth JWT Email Verification]
**Vulnerability:** Social/OAuth logins (e.g. Google via Supabase Auth) do not place the `email_verified` boolean claim in the JWT top-level payload, but rather nest it inside `user_metadata.email_verified`. If the backend only looks for `email_verified` at the top level, it would mistakenly treat verified OAuth users as unverified, creating a risk where developers might bypass verification checks to restore login functionality.
**Learning:** Supabase GoTrue maps provider-specific verification status under `user_metadata` inside the JWT claims. To avoid either breaking social login or accidentally failing-open on unverified claims, we must robustly look for `email_verified` in both the top-level payload and nested metadata.
**Prevention:** Always parse `email_verified` with a fallback chain checking top-level first, then nested `user_metadata`, before failing-closed to `False`.

## 2026-11-12 - [Constant-Time Authentication Parity]
**Vulnerability:** User enumeration via login timing attacks. If login queries for invalid/inactive/passwordless users return instantly while valid password-based login spends 90ms on bcrypt hashing, an attacker can determine registered emails.
**Learning:** Returning early on missing, inactive, or passwordless users skips the expensive cryptographic verification, making login timing highly diagnostic of user existence.
**Prevention:** Execute a dummy bcrypt verification against a pre-computed valid cost-10 hash whenever the user lookup fails, the user is inactive, or has no password hash, ensuring constant-time authentication across all branches.

## 2026-08-11 - [FastAPI Dependency vs. Rate Limit Execution Order]
**Vulnerability:** Under FastAPI, route dependencies (such as security checks, `get_current_user`, etc.) execute before SlowAPI's route-level `@limiter.limit` decorator. Consequently, unauthenticated/malicious requests that fail dependency validation bypass the rate-limit registry entirely. This can lead to authentication/database resource depletion or credential brute-forcing because the requests never register in the rate limit tracker.
**Learning:** To guarantee proper rate limit registration and prevent unauthenticated bypass when testing rate limits on endpoints utilizing `Depends()`, we must explicitly stub out/override dependencies using `app.dependency_overrides` so the execution path successfully reaches the rate-limiting decorator.
**Prevention:** Always verify that dependency injection is mocked during rate-limit testing to validate correct tracker behavior. Keep the handler signatures aligned by including both `Request` and `Response` parameter objects, which avoids ASGI thread-pool context errors under SlowAPI.
