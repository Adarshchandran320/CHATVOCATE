import time

from django.conf import settings
from rest_framework.throttling import SimpleRateThrottle


def get_client_ip(request) -> str:
    """Resolve client IP from REMOTE_ADDR, honoring X-Forwarded-For only when TRUST_PROXY is enabled."""
    if getattr(settings, 'TRUST_PROXY', False):
        xff = (request.META.get('HTTP_X_FORWARDED_FOR') or '').strip()
        if xff:
            first_ip = xff.split(',')[0].strip()
            if first_ip:
                return first_ip
    return (request.META.get('REMOTE_ADDR') or '').strip() or 'unknown'


class ConfigurableRateThrottle(SimpleRateThrottle):
    """Base rate throttle reading dynamic rate settings and dynamic wall-clock time."""

    setting_name: str = ''

    def timer(self) -> float:
        """Read current time on each call so frozen/mocked clocks work in tests."""
        return time.time()

    def get_rate(self):
        if self.setting_name:
            configured = getattr(settings, self.setting_name, None)
            if configured:
                return configured
        return super().get_rate()

    def get_ident(self, request) -> str:
        return get_client_ip(request)


class GuestChatThrottle(ConfigurableRateThrottle):
    """Rate limit unauthenticated POST /api/chat/ requests per client IP (default 20/hour)."""

    scope = 'chat_guest'
    setting_name = 'CHAT_GUEST_THROTTLE_RATE'

    def get_cache_key(self, request, view):
        if request.user and request.user.is_authenticated:
            return None
        return self.cache_format % {
            'scope': self.scope,
            'ident': self.get_ident(request),
        }


class UserChatThrottle(ConfigurableRateThrottle):
    """Rate limit authenticated POST /api/chat/ requests per user ID (default 100/hour)."""

    scope = 'chat_user'
    setting_name = 'CHAT_USER_THROTTLE_RATE'

    def get_cache_key(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return None
        return self.cache_format % {
            'scope': self.scope,
            'ident': str(request.user.pk),
        }


class SignupRateThrottle(ConfigurableRateThrottle):
    """Rate limit POST /api/auth/signup/ requests per client IP (default 10/hour)."""

    scope = 'signup'
    setting_name = 'SIGNUP_THROTTLE_RATE'

    def get_cache_key(self, request, view):
        return self.cache_format % {
            'scope': self.scope,
            'ident': self.get_ident(request),
        }


class LoginRateThrottle(ConfigurableRateThrottle):
    """Rate limit POST /api/auth/login/ requests per client IP (default 20/hour)."""

    scope = 'login'
    setting_name = 'LOGIN_THROTTLE_RATE'

    def get_cache_key(self, request, view):
        return self.cache_format % {
            'scope': self.scope,
            'ident': self.get_ident(request),
        }


class ContactRateThrottle(ConfigurableRateThrottle):
    """Rate limit POST /api/contact/ requests per client IP (default 5/hour)."""

    scope = 'contact'
    setting_name = 'CONTACT_THROTTLE_RATE'

    def get_cache_key(self, request, view):
        return self.cache_format % {
            'scope': self.scope,
            'ident': self.get_ident(request),
        }
