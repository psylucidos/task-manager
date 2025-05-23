import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { NormalizedTask } from "./tasks.dtos";
import { TaskManagerUser } from "src/users/user.entity";

@WebSocketGateway({
  cors: {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  },
  namespace: '/api',
})
export class TasksGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private userSocketsMap = new Map<number, Set<string>>(); // userId -> socketIds

  afterInit() {
    console.log('Initialized task socket gateway');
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

  broadcastTaskUpdated(owner: TaskManagerUser, task: NormalizedTask) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('task.updated', { task });
    });
  }

  broadcastTaskCreated(owner: TaskManagerUser, task: NormalizedTask) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('task.created', { task });
    });
  }

  broadcastTaskDeleted(owner: TaskManagerUser, taskId: number) {
    const sockets = this.userSocketsMap.get(owner.id);
    if (!sockets) { return; }

    sockets.forEach((socketId) => {
      this.server.to(socketId).emit('task.deleted', { taskId });
    });
  }
}
