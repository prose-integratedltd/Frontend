from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _

class JobsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'jobs'
    verbose_name = _('Operations & Jobs Management')

    def ready(self):
        """
        Registers system signals safely when the application initialization completes.
        """
        import jobs.signals  # noqa