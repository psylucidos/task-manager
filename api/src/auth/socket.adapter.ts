import { IoAdapter } from '@nestjs/platform-socket.io';
import { INestApplicationContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ServerOptions } from 'socket.io';

export class AuthenticatedSocketIoAdapter extends IoAdapter {
  constructor(private app: INestApplicationContext) {
    super(app);
  }

  createIOServer(port: number, options?: ServerOptions): any {
    const server = super.createIOServer(port, options);
    const jwtService = this.app.get(JwtService);

    const namespace = server.of('/api');

    namespace.use((socket, next) => {
      try {
        const token = socket.handshake.auth.token as string;
        if (!token) throw new Error('Missing token');

        const payload = jwtService.verify(token);
        socket.data.user = payload;

        // schedule disconnect at token expiry
        const expiresAt = payload.exp * 1000; // exp is in seconds
        const now = Date.now();
        const ttl = expiresAt - now;
        if (ttl > 0) {
          setTimeout(() => {
            socket.emit('auth_expired');
            socket.disconnect(true);
          }, ttl);
        }

        next();
      } catch (err) {
        next(new Error('Unauthorized'));
      }
    });

    return server;
  }
}