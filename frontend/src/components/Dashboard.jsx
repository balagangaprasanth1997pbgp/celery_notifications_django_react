import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { Bell, CheckCircle, Info, AlertTriangle, XCircle } from 'lucide-react';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const { notifications, readyState } = useContext(NotificationContext);

    const getIcon = (type) => {
        switch(type) {
            case 'success': return <CheckCircle className="text-green-500 w-6 h-6" />;
            case 'error': return <XCircle className="text-red-500 w-6 h-6" />;
            case 'warning': return <AlertTriangle className="text-yellow-500 w-6 h-6" />;
            default: return <Info className="text-blue-500 w-6 h-6" />;
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 border border-slate-100">
                <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome, {user?.username}!</h1>
                <p className="text-slate-500">
                    WebSocket Status: 
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${readyState === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {readyState === 1 ? 'Connected' : 'Disconnected'}
                    </span>
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-slate-800 flex items-center">
                        <Bell className="w-5 h-5 mr-2 text-primary" />
                        Recent Notifications
                    </h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">No notifications yet.</div>
                    ) : (
                        notifications.map(notif => (
                            <div key={notif.id} className={`p-6 flex items-start ${notif.is_read ? 'opacity-70' : 'bg-blue-50/30'}`}>
                                <div className="flex-shrink-0 mr-4 mt-1">
                                    {getIcon(notif.type)}
                                </div>
                                <div>
                                    <h3 className={`font-medium ${notif.is_read ? 'text-slate-700' : 'text-slate-900'}`}>{notif.title}</h3>
                                    <p className="text-slate-600 mt-1">{notif.message}</p>
                                    <p className="text-xs text-slate-400 mt-2">{new Date(notif.created_at).toLocaleString()}</p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
