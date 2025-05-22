import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { NormalizedTask } from "./tasks.dtos";

@WebSocketGateway({
  cors: {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  },
  namespace: '/api/', // default
})
export class TasksGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  afterInit() {
    console.log('Initialized task socket gateway');
  }

  handleConnection(client: Socket) {
    console.log(`Client task gateway connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client task gatway disconnected: ${client.id}`);
  }

  broadcastTaskUpdated(task: NormalizedTask) {
    this.server.emit('task.updated', { task });
  }

  broadcastTaskCreated(task: NormalizedTask) {
    this.server.emit('task.created', { task });
  }

  broadcastTaskDeleted(taskId: number) {
    this.server.emit('task.deleted', { taskId });
  }
}
