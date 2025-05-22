import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { Event } from "./event.entity";

@WebSocketGateway({
  cors: {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  },
  namespace: '/api/', // default
})
export class EventsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  afterInit() {
    console.log('Initialized event socket gateway');
  }

  handleConnection(client: Socket) {
    console.log(`Client event gateway connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client event gateway disconnected: ${client.id}`);
  }

  broadcastEventUpdated(event: Event) {
    this.server.emit('event.updated', { event });
  }

  broadcastEventCreated(event: Event) {
    this.server.emit('event.created', { event });
  }

  broadcastEventDeleted(eventId: number) {
    this.server.emit('event.deleted', { eventId });
  }
}
