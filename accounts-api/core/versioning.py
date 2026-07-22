from rest_framework.versioning import NamespaceVersioning


class APIVersioning(NamespaceVersioning):
    default_version = "v1"
    allowed_versions = ["v1"]
    version_param = "version"
