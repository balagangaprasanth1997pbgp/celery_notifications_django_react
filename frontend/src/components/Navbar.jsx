import React, { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { Bell, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { unreadCount, notifications, markAllAsRead, markAsRead } = useContext(NotificationContext);
    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
            <div className="text-2xl font-bold text-primary cursor-pointer" onClick={() => navigate('/')}>
                NotifyApp
            </div>
            <div className="flex items-center space-x-6">
                <div className="relative">
                    <button 
                        onClick={() => setShowDropdown(!showDropdown)}
                        className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors focus:outline-none"
                    >
                        <Bell className="w-6 h-6" />
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    {showDropdown && (
                        <div className="absolute right-0 mt-3 w-80 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden transform opacity-100 scale-100 transition-all origin-top-right">
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                <h3 className="font-semibold text-slate-800">Notifications</h3>
                                {unreadCount > 0 && (
                                    <button onClick={markAllAsRead} className="text-xs text-primary hover:text-primary-dark font-medium">
                                        Mark all as read
                                    </button>
                                )}
                            </div>
                            <div className="max-h-96 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-4 text-center text-sm text-slate-500">No notifications</div>
                                ) : (
                                    notifications.slice(0, 5).map(notif => (
                                        <div 
                                            key={notif.id} 
                                            onClick={() => !notif.is_read && markAsRead(notif.id)}
                                            className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${!notif.is_read ? 'bg-blue-50/20' : ''}`}
                                        >
                                            <p className={`text-sm ${notif.is_read ? 'text-slate-600' : 'text-slate-900 font-medium'}`}>{notif.title}</p>
                                            <p className="text-xs text-slate-400 mt-1">{new Date(notif.created_at).toLocaleTimeString()}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="p-3 text-center border-t border-slate-100 bg-slate-50">
                                <span className="text-xs text-slate-500 cursor-pointer hover:text-primary" onClick={() => {navigate('/'); setShowDropdown(false);}}>
                                    View all
                                </span>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="flex items-center space-x-3 border-l pl-6 border-slate-200">
                    <span className="text-sm font-medium text-slate-700">{user.username}</span>
                    <button 
                        onClick={handleLogout}
                        className="p-2 text-slate-500 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors"
                        title="Logout"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
