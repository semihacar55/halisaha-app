import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';

const NotificationButton = () => {
    const navigate = useNavigate();
    const hasUnread = true; // Mock state

    return (
        <button
            onClick={() => navigate('/notifications')}
            className="relative p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
        >
            <Bell size={24} />
            {hasUnread && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-dark-bg"></span>
            )}
        </button>
    );
};

export default NotificationButton;
