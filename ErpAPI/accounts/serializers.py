from rest_framework import serializers

from .models import User


class CurrentUserSerializer(serializers.ModelSerializer):
    firstName = serializers.CharField(source="first_name")
    lastName = serializers.CharField(source="last_name")

    roles = serializers.SerializerMethodField()
    permissions = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "firstName",
            "lastName",
            "roles",
            "permissions",
        )

    def get_roles(self, obj):
        return list(obj.groups.values_list("name", flat=True))
    
    def get_permissions(self, obj):
        return list(obj.get_all_permissions())