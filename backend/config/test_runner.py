from django.core.management import call_command
from django.test.runner import DiscoverRunner


class CacheTableTestRunner(DiscoverRunner):
    """Create the DatabaseCache table inside test databases after setup."""

    def setup_databases(self, **kwargs):
        old_config = super().setup_databases(**kwargs)
        call_command('createcachetable', verbosity=0)
        return old_config
