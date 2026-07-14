from rest_framework import permissions


class IsAdminOrSelf(permissions.BasePermission):
    """
    Staff users may act on any account. Regular users may only
    act on their own account object.
    """

    def has_object_permission(self, request, view, obj):
        if request.user and request.user.is_staff:
            return True
        return obj.pk == request.user.pk
