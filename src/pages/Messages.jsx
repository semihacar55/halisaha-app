import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Clock, Search, Edit, ChevronRight } from 'lucide-react';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';

const Messages = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);

    // Mock users for new chat
    const users = [
        { id: 101, name: 'Ali Veli', position: 'Defans' },
        { id: 102, name: 'Mehmet Yılmaz', position: 'Forvet' },
        { id: 103, name: 'Caner Erkin', position: 'Sol Bek' }
    ];

    const handleStartChat = (name) => {
        setIsNewChatOpen(false);
        navigate(`/messages/new`, { state: { chatName: name } }); // Mock navigation
    };

    const chats = [
        {
            id: 1,
            name: "Akşam Maçı 7v7",
            lastMessage: "Kadro tamamlandı mı?",
            time: "10:30",
            unread: 2,
            members: 14,
            status: 'active'
        },
        {
            id: 2,
            name: "Geçmiş Maç",
            lastMessage: "Oylama başladı beyler.",
            time: "Dün",
            unread: 0,
            members: 8,
            status: 'finished'
        },
        {
            id: 3,
            name: "Turnuva Organizasyonu",
            lastMessage: "Forma renkleri ne olsun?",
            time: "Pzt",
            unread: 5,
            members: 12,
            status: 'active'
        },
    ];

    return (
        <div className="pb-28 pt-6 px-4">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <VariableFontHoverByRandomLetter
                    label="Mesajlar"
                    className="text-4xl font-black tracking-tight text-white"
                    toFontVariationSettings="'wght' 900, 'slnt' 0"
                />

                <div className="relative">
                    <button
                        onClick={() => setIsNewChatOpen(!isNewChatOpen)}
                        className="w-10 h-10 rounded-full bg-neon-green text-black flex items-center justify-center shadow-[0_0_15px_rgba(57,255,20,0.5)] hover:bg-white transition-colors"
                    >
                        <Edit size={20} />
                    </button>
                    {isNewChatOpen && (
                        <div className="absolute top-12 right-0 w-64 bg-dark-card border border-white/10 rounded-xl shadow-2xl z-50 animate-in zoom-in-95 overflow-hidden">
                            <div className="p-3 bg-black/50 border-b border-white/10 text-xs font-bold text-gray-400">YENİ SOHBET BAŞLAT</div>
                            <div className="max-h-60 overflow-y-auto">
                                {users.map(u => (
                                    <button key={u.id} onClick={() => handleStartChat(u.name)} className="w-full flex items-center gap-3 p-3 hover:bg-white/10 transition-colors text-left">
                                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold">{u.name.charAt(0)}</div>
                                        <div>
                                            <div className="font-bold text-sm text-white">{u.name}</div>
                                            <div className="text-[10px] text-gray-400">{u.position}</div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Search */}
            <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500" size={20} />
                <input
                    type="text"
                    placeholder="Sohbet ara..."
                    className="input-field pl-12 py-3.5 w-full bg-white/5 border-white/10 focus:bg-black/40"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="space-y-3">
                {chats.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map((chat) => (
                    <div
                        key={chat.id}
                        onClick={() => navigate(`/messages/${chat.id}`, { state: { chatName: chat.name } })}
                        className={`glass-card p-4 flex items-center gap-4 cursor-pointer group hover:bg-white/10 transition-all ${chat.unread > 0 ? 'border-l-4 border-l-neon-green' : ''}`}
                    >
                        <div className="relative">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 flex items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-105 transition-transform">
                                <Users size={24} className="text-gray-400 group-hover:text-white transition-colors" />
                            </div>
                            {chat.status === 'active' && <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-dark-bg rounded-full"></div>}
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="font-bold text-white text-base truncate flex items-center gap-2 group-hover:text-neon-green transition-colors">
                                    {chat.name}
                                    {chat.status === 'finished' && (
                                        <span className="text-[10px] bg-gray-800 border border-gray-700 text-gray-400 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">
                                            Bitti
                                        </span>
                                    )}
                                </h3>
                                <span className={`text-xs font-bold ${chat.unread > 0 ? 'text-neon-green' : 'text-gray-600'}`}>{chat.time}</span>
                            </div>
                            <p className={`text-sm truncate ${chat.unread > 0 ? 'text-white font-medium' : 'text-gray-500 group-hover:text-gray-400'}`}>
                                {chat.lastMessage}
                            </p>
                        </div>

                        {chat.unread > 0 && (
                            <div className="w-6 h-6 rounded-full bg-neon-green flex items-center justify-center shadow-[0_0_10px_rgba(57,255,20,0.4)] animate-pulse">
                                <span className="text-[10px] font-black text-black">{chat.unread}</span>
                            </div>
                        )}
                        {chat.unread === 0 && (
                            <div className="hidden group-hover:flex">
                                <ChevronRight size={18} className="text-gray-600" />
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* New Chat Floating Button (Optional, usually fixed) */}
        </div>
    );
};


export default Messages;
