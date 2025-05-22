import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from "@nestjs/websockets";

import { Server, Socket } from "socket.io";
import { RecurringTask } from "./recurringTask.entity";

@WebSocketGateway({
  cors: {
    origin: [process.env.FRONTEND_URL],
    credentials: true,
  },
  namespace: '/api/', // default
})
export class RecurringTasksGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  afterInit() {
    console.log('Initialized event socket gateway');
  }

  handleConnection(client: Socket) {
    console.log(`Client recurring task gateway connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client recurring task gateway disconnected: ${client.id}`);
  }

  broadcastRecurringTaskUpdated(task: RecurringTask) {
    this.server.emit('recurring.updated', { task });
  }

  broadcastRecurringTaskCreated(task: RecurringTask) {
    this.server.emit('recurring.created', { task });
  }

  broadcastRecurringTaskDeleted(taskId: number) {
    this.server.emit('recurring.deleted', { taskId });
  }
}
