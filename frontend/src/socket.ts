import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initializeSocket = (token: string) => {
  console.log('inside socket init, with token', token);
  if (!socket) {
    socket = io(`${process.env.REACT_APP_SERVER_URL}`, {
      transports: ['websocket'],
      withCredentials: true,
      auth: {
        token,
      },
    });
  }
  return socket;
};

export const getSocket = (): Socket => {
  if (!socket) throw new Error('Socket not initialized!');
  return socket;
};