from rest_framework import permissions


class IsAuthenticatedAndActive(permissions.IsAuthenticated):
    def has_permission(self, request, view):
        return super().has_permission(request, view) and getattr(request.user, "is_active", False)


class IsOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user and request.user.is_staff:
            return True
        if hasattr(obj, "recipient"):
            return obj.recipient == request.user
        if hasattr(obj, "user"):
            return obj.user == request.user
        return getattr(obj, "created_by", None) == request.user


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff
