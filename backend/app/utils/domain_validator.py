from urllib.parse import urlparse
from app.config import settings


def is_domain_allowed(url: str) -> bool:
    """
    Check if a URL's hostname is in the allowed domains list.

    Args:
        url: The full URL to check (e.g., "https://example.com/page")

    Returns:
        True if the domain is allowed, False otherwise.
    """
    try:
        parsed = urlparse(url)
        hostname = parsed.hostname

        if not hostname:
            return False

        return _matches_allowed_domain(hostname)
    except Exception:
        return False


def _matches_allowed_domain(hostname: str) -> bool:
    """
    Check if a hostname matches any pattern in the allowed domains list.

    Supports:
        - Exact matches: "example.com"
        - Wildcard subdomains: "*.example.com" matches "sub.example.com"
    """
    hostname = hostname.lower()

    for pattern in settings.allowed_domains:
        pattern = pattern.lower()

        if pattern.startswith("*."):
            # Wildcard pattern: *.example.com matches sub.example.com and example.com
            base_domain = pattern[2:]
            if hostname == base_domain or hostname.endswith("." + base_domain):
                return True
        else:
            # Exact match
            if hostname == pattern:
                return True

    return False
