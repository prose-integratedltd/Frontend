from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from ..models import Client
from .serializers import ClientSerializer, ClientOptionSerializer
from core.pagination import StandardResultsSetPagination


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all().order_by("client_name")
    serializer_class = ClientSerializer
    pagination_class = StandardResultsSetPagination
    filterset_fields = ["is_active", "requires_vat"]
    search_fields = ["client_name", "client_email"]
    ordering_fields = ["client_name", "created_at"]

    def perform_create(self, serializer):
        created_by = self.request.user if self.request.user.is_authenticated else None
        serializer.save(created_by=created_by)

    @action(detail=False, methods=["get"])
    def options(self, request):
        """Unpaginated, active-only client list for select-field dropdowns.
        Matches clientApi.options() on the frontend, which expects a bare
        array — not a paginated envelope."""
        clients = Client.objects.filter(is_active=True).order_by("client_name")
        return Response(ClientOptionSerializer(clients, many=True).data)
