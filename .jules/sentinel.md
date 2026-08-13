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

## 2026-11-13 - [FastAPI Path Parameter Rate-Limiting & Dependency Bypassing]
**Vulnerability:** The sensitive onboarding invitation acceptance endpoint (`/invitations/{token}/accept`) was completely unprotected by rate limiting, exposing it to brute force/token guessing.
**Learning:** Adding SlowAPI's `@limiter.limit` decorator on routes with dynamic path parameters presents two pitfalls: (1) FastAPI dependencies run before the rate limiter middleware, so unauthenticated requests failing dependency checks bypass the limit tracker (requiring `app.dependency_overrides` mock in tests), and (2) SlowAPI keys limits by the request path, meaning using dynamic token parameters (e.g. random UUIDs) in test loops generates unique paths that bypass the limit counter.
**Prevention:** Always rate-limit sensitive onboarding/auth endpoints, mock dependencies during security test setups, and use static path parameter strings when testing rate limiters to guarantee the same limit counter is accumulated.
