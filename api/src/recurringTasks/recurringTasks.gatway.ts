import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { RecurringTask } from "./recurringTask.entity";
import { TaskManagerUser } from "src/users/user.entity";

@WebSocketGateway({
  cors: {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  },
  namespace: '/api',
})
export class RecurringTasksGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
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

  broadcastRecurringTaskUpdated(owner: TaskManagerUser, recurringTask: RecurringTask) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('recurring.updated', { recurringTask });
    });
  }

  broadcastRecurringTaskCreated(owner: TaskManagerUser, recurringTask: RecurringTask) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('recurring.created', { recurringTask });
    });
  }

  broadcastRecurringTaskDeleted(owner: TaskManagerUser, recurringTaskId: number) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('recurring.deleted', { recurringTaskId });
    });
  }
}
