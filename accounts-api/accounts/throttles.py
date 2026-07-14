from rest_framework.throttling import SimpleRateThrottle


class LoginRateThrottle(SimpleRateThrottle):
    """Throttle brute-force login attempts, keyed by submitted email + IP."""

    scope = "login"

    def get_cache_key(self, request, view):
        email = (request.data.get("email") or "").strip().lower()
        ident = email or self.get_ident(request)
        return self.cache_format % {"scope": self.scope, "ident": ident}


class PasswordResetRateThrottle(SimpleRateThrottle):
    """Throttle password reset requests, keyed by submitted email + IP."""

    scope = "password_reset"

    def get_cache_key(self, request, view):
        email = (request.data.get("email") or "").strip().lower()
        ident = email or self.get_ident(request)
        return self.cache_format % {"scope": self.scope, "ident": ident}
