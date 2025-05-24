import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { Event } from "./event.entity";
import { TaskManagerUser } from "src/users/user.entity";

@WebSocketGateway({
  cors: {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  },
  namespace: '/api',
})
export class EventsGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private userSocketsMap = new Map<number, Set<string>>(); // userId -> socketIds

  afterInit() {
    console.log('Initialized event socket gateway');
  }

  handleConnection(client: Socket) {
    const user = client.data.user;

    if (!this.userSocketsMap.has(user.id)) {
      this.userSocketsMap.set(user.id, new Set());
    }
    this.userSocketsMap.get(user.id)!.add(client.id);
  }

  handleDisconnect(client: Socket) {
    const user = client.data.user;
    
    this.userSocketsMap.get(user.id)?.delete(client.id);
  }

  broadcastEventUpdated(owner: TaskManagerUser,event: Event) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('event.updated', { event });
    });
  }

  broadcastEventCreated(owner: TaskManagerUser, event: Event) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('event.created', { event });
    });
  }

  broadcastEventDeleted(owner: TaskManagerUser, eventId: number) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('event.deleted', { eventId });
    });
  }
}
