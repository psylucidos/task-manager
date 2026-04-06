import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { MiniTask } from "./miniTask.entity";
import { TaskManagerUser } from "../../users/user.entity";

@WebSocketGateway({
  cors: {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  },
  namespace: '/api',
})
export class MiniTasksGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private userSocketsMap = new Map<number, Set<string>>(); // userId -> socketIds

  afterInit() {
    return;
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

  broadcastMiniTaskUpdated(owner: TaskManagerUser, miniTask: MiniTask) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('miniTask.updated', { miniTask });
    });
  }

  broadcastMiniTaskCreated(owner: TaskManagerUser, miniTask: MiniTask) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('miniTask.created', { miniTask });
    });
  }

  broadcastMiniTaskDeleted(owner: TaskManagerUser, miniTaskId: number) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('miniTask.deleted', { miniTaskId });
    });
  }
}
