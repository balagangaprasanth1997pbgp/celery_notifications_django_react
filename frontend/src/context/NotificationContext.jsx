import React, { createContext, useState, useEffect, useContext } from 'react';
import useWebSocketPackage from 'react-use-websocket';
const useWebSocket = typeof useWebSocketPackage === 'function' 
    ? useWebSocketPackage 
    : (useWebSocketPackage && typeof useWebSocketPackage.default === 'function'
        ? useWebSocketPackage.default 
        : (useWebSocketPackage && useWebSocketPackage.default && typeof useWebSocketPackage.default.default === 'function'
            ? useWebSocketPackage.default.default 
            : null));
const ReadyState = (useWebSocketPackage && useWebSocketPackage.ReadyState) || {
    CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3
};
import api from '../services/api';
import { AuthContext } from './AuthContext';

export const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    const token = localStorage.getItem('access_token');
    const socketUrl = user && token ? `ws://localhost:8000/ws/notifications/?token=${token}` : null;

    const { lastMessage, readyState } = useWebSocket(socketUrl, {
        shouldReconnect: (closeEvent) => true,
        reconnectAttempts: 10,
        reconnectInterval: 3000,
    });

    const fetchNotifications = async () => {
        try {
            const [notifsRes, countRes] = await Promise.all([
                api.get('notifications/'),
                api.get('notifications/unread_count/')
            ]);
            setNotifications(notifsRes.data);
            setUnreadCount(countRes.data.unread_count);
        } catch (error) {
            console.error("Error fetching notifications", error);
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
        }
    }, [user]);

    useEffect(() => {
        if (lastMessage !== null) {
            const data = JSON.parse(lastMessage.data);
            if (data.type === 'notification') {
                setNotifications(prev => [data.data, ...prev]);
                setUnreadCount(prev => prev + 1);
            }
        }
    }, [lastMessage]);



    const markAsRead = async (id) => {
        try {
            await api.post(`notifications/${id}/mark_read/`);
            setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error("Error marking notification read", error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.post('notifications/mark_all_read/');
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error("Error marking all read", error);
        }
    };

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, readyState }}>
            {children}
        </NotificationContext.Provider>
    );
};
