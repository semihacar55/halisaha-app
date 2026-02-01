import React, { useState, useEffect, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, MoreVertical, MessageSquare, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

const ChatDetail = () => {
    const { id: conversationId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user: authUser } = useAuth();
    const queryClient = useQueryClient();
    const title = location.state?.chatName || "Sohbet";
    const scrollRef = useRef(null);

    const [message, setMessage] = useState('');

    // Fetch Messages
    const { data: messages = [], isLoading } = useQuery({
        queryKey: ['messages', conversationId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('messages')
                .select(`
                    *,
                    profiles:sender_id (
                        full_name
                    )
                `)
                .eq('conversation_id', conversationId)
                .order('created_at', { ascending: true });

            if (error) throw error;
            return data || [];
        },
        enabled: !!conversationId
    });

    // Real-time Subscription
    useEffect(() => {
        if (!conversationId) return;

        const channel = supabase
            .channel(`chat:${conversationId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `conversation_id=eq.${conversationId}`
                },
                (payload) => {
                    console.log('Real-time message received:', payload);
                    // Invalidate and refetch to get the full message with profile data
                    queryClient.invalidateQueries(['messages', conversationId]);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [conversationId, queryClient]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!message.trim() || !authUser || !conversationId) return;

        const content = message.trim();
        setMessage(''); // Optimistic clear

        try {
            const { error } = await supabase
                .from('messages')
                .insert([{
                    conversation_id: conversationId,
                    sender_id: authUser.id,
                    content: content
                }]);

            if (error) throw error;

            // Update conversation last_message_at
            await supabase
                .from('conversations')
                .update({ last_message_at: new Date().toISOString() })
                .eq('id', conversationId);

        } catch (err) {
            console.error('Mesaj gönderilemedi:', err);
            toast.error('Mesaj gönderilemedi ❌');
        }
    };

    // Fetch Conversation Details (Members & Profiles)
    const { data: conversationData } = useQuery({
        queryKey: ['conversation_details', conversationId],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('conversations')
                .select(`
                    *,
                    conversation_members (
                        user_id,
                        profiles (
                            id,
                            full_name,
                            avatar_url
                        )
                    )
                `)
                .eq('id', conversationId)
                .single();

            if (error) throw error;
            return data;
        },
        enabled: !!conversationId
    });

    const otherMember = conversationData?.conversation_members?.find(m => m.user_id !== authUser?.id)?.profiles;
    const chatTitle = conversationData?.type === 'direct' && otherMember ? otherMember.full_name : title;
    const chatAvatar = conversationData?.type === 'direct' && otherMember ? otherMember.avatar_url : null;
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setIsMenuOpen(false);
        if (isMenuOpen) document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [isMenuOpen]);

    const handleViewProfile = () => {
        if (otherMember?.id) {
            navigate(`/player/${otherMember.id}`);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-dark-bg">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-green"></div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-dark-bg z-50 flex flex-col animate-in slide-in-from-right duration-300">
            {/* Header - Modernized */}
            <div className="bg-gradient-to-r from-dark-surface/95 to-dark-surface/80 border-b border-white/10 p-4 flex items-center justify-between safe-top backdrop-blur-2xl shadow-xl z-20">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2.5 hover:bg-white/5 rounded-xl transition-all text-gray-400 hover:text-white hover:scale-105 active:scale-95">
                        <ArrowLeft size={22} />
                    </button>
                    <div className="flex items-center gap-3" onClick={handleViewProfile}>
                        <div className="relative cursor-pointer">
                            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-neon-green/20 to-emerald-500/20 border-2 border-neon-green/30 flex items-center justify-center shadow-lg shadow-neon-green/10 overflow-hidden">
                                {chatAvatar ? (
                                    <img src={chatAvatar} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-base font-black text-neon-green">{chatTitle.charAt(0)}</span>
                                )}
                            </div>
                        </div>
                        <div className="cursor-pointer">
                            <h1 className="font-black text-white text-lg leading-tight tracking-tight">{chatTitle}</h1>
                            <span className="text-xs font-bold text-gray-500 tracking-wide text-red-500/80">● Çevrimdışı</span>
                        </div>
                    </div>
                </div>

                <div className="relative">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsMenuOpen(!isMenuOpen);
                        }}
                        className="p-2.5 hover:bg-white/5 rounded-xl transition-all text-gray-400 hover:text-white hover:scale-105 active:scale-95"
                    >
                        <MoreVertical size={20} />
                    </button>

                    {isMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-48 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl py-2 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                            <button
                                onClick={handleViewProfile}
                                className="w-full text-left px-4 py-3 text-sm font-bold text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                            >
                                <User size={16} />
                                Profili Gör
                            </button>
                            {/* Add more options here if needed later */}
                        </div>
                    )}
                </div>
            </div>

            {/* Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 bg-dark-bg scroll-smooth pb-10"
            >
                {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full opacity-20 text-center px-10">
                        <MessageSquare size={48} className="mb-4" />
                        <p className="text-sm font-bold uppercase tracking-widest">Henüz mesaj yok.<br />İlk mesajı sen gönder!</p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isMe = msg.sender_id === authUser?.id;
                        const senderProfile = isMe ? null : conversationData?.conversation_members?.find(m => m.user_id === msg.sender_id)?.profiles;
                        const msgAvatar = senderProfile?.avatar_url;

                        return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-200 mb-2 items-end gap-2`}>
                                {!isMe && (
                                    <div className="w-6 h-6 rounded-full bg-gray-800 flex-shrink-0 overflow-hidden mb-1">
                                        {msgAvatar ? (
                                            <img src={msgAvatar} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                                                <User size={12} />
                                            </div>
                                        )}
                                    </div>
                                )}
                                <div className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-2xl ${isMe
                                    ? 'bg-gradient-to-br from-neon-green to-emerald-400 text-black rounded-br-md shadow-neon-green/20'
                                    : 'bg-gradient-to-br from-white/10 to-white/5 text-white border border-white/10 rounded-bl-md backdrop-blur-md'
                                    }`}>
                                    {!isMe && msg.profiles?.full_name && (
                                        <div className="text-[10px] text-neon-green font-black mb-1.5 uppercase tracking-wider">{msg.profiles.full_name}</div>
                                    )}
                                    <p className="text-sm font-semibold leading-relaxed">{msg.content}</p>
                                    <div className={`text-[9px] mt-2 font-bold tracking-wider text-right ${isMe ? 'text-black/40' : 'text-gray-400'
                                        }`}>
                                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Input Area - Modernized */}
            <div className="glass-card border-t border-white/10 p-4 safe-bottom backdrop-blur-2xl">
                <form onSubmit={handleSend} className="flex gap-3 max-w-4xl mx-auto">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Bir mesaj yaz..."
                        autoFocus
                        className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-neon-green focus:ring-2 focus:ring-neon-green/20 transition-all text-sm font-semibold shadow-inner"
                    />
                    <button
                        type="submit"
                        disabled={!message.trim()}
                        className={`bg-gradient-to-br from-neon-green to-emerald-400 text-black px-6 py-4 rounded-2xl hover:shadow-[0_0_30px_rgba(57,255,20,0.4)] transition-all flex items-center justify-center active:scale-95 disabled:opacity-30 disabled:grayscale font-bold shadow-lg shadow-neon-green/20`}
                    >
                        <Send size={20} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatDetail;
