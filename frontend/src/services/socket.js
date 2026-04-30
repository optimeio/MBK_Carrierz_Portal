import io from 'socket.io-client';
import { API_BASE_URL } from './api';

// Remove /api from base URL if present to get root URL
const SOCKET_URL = API_BASE_URL.replace('/api', '');

const socket = io(SOCKET_URL, {
    autoConnect: false,
    reconnection: true,
});

export const connectSocket = () => {
    if (!socket.connected) {
        socket.connect();
    }
    return socket;
};

export const disconnectSocket = () => {
    if (socket.connected) {
        socket.disconnect();
    }
};

export const subscribeToAttendanceUpdates = (callback) => {
    socket.on('attendance_submitted', callback);
};

export const unsubscribeFromAttendanceUpdates = () => {
    socket.off('attendance_submitted');
};

export default socket;
