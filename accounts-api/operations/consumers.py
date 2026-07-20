import json
import logging
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser

logger = logging.getLogger(__name__)


class OperationsCenterConsumer(AsyncWebsocketConsumer):
    """
    Real-time WebSocket consumer for the Operations Intelligence Center (OIC).
    Streams state-changes, document uploads, and live asset updates.
    """

    async def connect(self):
        self.group_name = "oic_realtime_operations"

        # Verify authentication status established by Channels middleware layer
        if self.scope["user"] == AnonymousUser() or not self.scope["user"].is_authenticated:
            logger.warning("Rejected unauthenticated connection attempt to OIC WebSocket.")
            await self.close(code=4003)  # Forbidden access code
            return

        # Secure connection acceptance and channel group membership assignment
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        
        logger.info(f"User {self.scope['user'].username} securely connected to OIC stream.")
        
        # Dispatch initial network verification telemetry handshake payload
        await self.send(text_data=json.dumps({
            "type": "connection_established",
            "message": "Connected to Enterprise Operations Intelligence Center live stream cluster.",
            "user": self.scope["user"].username
        }))

    async def disconnect(self, close_code):
        # Gracefully sever active group mapping links
        if hasattr(self, 'group_name'):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)
        logger.info(f"OIC WebSocket link closed with execution code: {close_code}")

    async def receive(self, text_data):
        """
        Handles optional bidirectional telemetry requests originating from front-end commands.
        """
        try:
            payload = json.loads(text_data)
            action = payload.get("action")
            
            # Simple heartbeat mitigation routine loop
            if action == "ping":
                await self.send(text_data=json.dumps({"type": "pong"}))
        except Exception as e:
            logger.error(f"Error handling inbound client message channel payload: {str(e)}")

    async def operation_event_broadcast(self, event):
        """
        Broadcasts dynamic update messages down to the front-end interface,
        enabling seamless optimistic UI cache invalidation in TanStack Query.
        """
        payload = event.get("payload", {})
        await self.send(text_data=json.dumps({
            "type": "operation_update",
            "event_type": event.get("event_type"),
            "timestamp": event.get("timestamp"),
            "payload": payload
        }))