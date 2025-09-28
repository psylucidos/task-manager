import { io, Socket } from 'socket.io-client';
import { AppConfigValues } from "@/config";

let socket: Socket | null = null;

export const initializeSocket = (token: string) => {
  if (!socket) {
    console.log(AppConfigValues.serverUrl)
    socket = io(`${AppConfigValues.serverUrl}`, {
      transports: ['websocket'],
      withCredentials: true,
      auth: {
        token,
      },
      reconnectionAttempts: 3,
    });
  }
  return socket;
};

export const getSocket = (): Socket => {
  if (!socket) throw new Error('Socket not initialized!');
  return socket;
};