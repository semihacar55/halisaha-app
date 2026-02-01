import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Clock, Search, Edit, ChevronRight, MessageSquare, Plus, User } from 'lucide-react';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import Modal from '../components/Modal';
import { toast } from 'sonner';

const Messages = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');

    // New Chat State
    const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    // Fetch Real Conversations
    const { data: chats = [], isLoading, isError, error: queryError } = useQuery({
        queryKey: ['conversations', user?.id],
        queryFn: async () => {
            const start = Date.now();
            console.log(`[${start}] Starting queryFn for user:`, user?.id);
            if (!user) return [];

            try {
                // Step 1: Fetch conversations where the user is a member
                console.log(`[${Date.now()}] Requesting conversations...`);
                const { data: userConversations, error: convError } = await supabase
                    .from('conversation_members')
                    .select('conversation_id')
                    .eq('user_id', user.id);

                if (convError) {
                    console.error("Error fetching user conversations:", convError);
                    throw convError;
                }

                const convIds = userConversations?.map(c => c.conversation_id) || [];
                console.log(`[${Date.now()}] Found ${convIds.length} conversation IDs:`, convIds);

                if (convIds.length === 0) return [];

                // Step 2: Fetch details for these conversations including members and profiles
                console.log(`[${Date.now()}] Requesting conversation details...`);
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
                    .in('id', convIds)
                    .order('last_message_at', { ascending: false });

                if (error) {
                    console.error("Supabase query error (details):", error);
                    throw error;
                }

                console.log(`[${Date.now()}] Conversation details fetched:`, data?.length);

                return data.map(conv => {
                    const otherMember = conv.conversation_members.find(m => m.user_id !== user.id);
                    return {
                        id: conv.id,
                        name: conv.type === 'direct' ? (otherMember?.profiles?.full_name || 'Gizli Oyuncu') : (conv.match_id ? 'Maç Grubu' : 'Grup'),
                        avatar: otherMember?.profiles?.avatar_url,
                        lastMessage: "Sohbete göz at",
                        time: new Date(conv.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        unread: 0,
                        type: conv.type
                    };
                });
            } catch (err) {
                console.error(`[${Date.now()}] Caught error in queryFn:`, err);
                throw err;
            }
        },
        enabled: !!user,
        retry: false
    });

    // Handle User Search for New Chat
    useEffect(() => {
        const fetchUsers = async () => {
            if (searchQuery.length < 2) {
                setSearchResults([]);
                return;
            }

            setIsSearching(true);
            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('id, full_name, avatar_url')
                    .ilike('full_name', `%${searchQuery}%`)
                    .neq('id', user?.id) // Don't search for self
                    .limit(10);

                if (error) throw error;
                setSearchResults(data || []);
            } catch (err) {
                console.error('Arama hatası:', err);
            } finally {
                setIsSearching(false);
            }
        };

        const timer = setTimeout(fetchUsers, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, user?.id]);

    const startConversation = async (player) => {
        if (!user) return;

        try {
            // 1. Check if a direct conversation already exists
            const { data: existingMembers, error: memberError } = await supabase
                .rpc('get_direct_conversation', {
                    user_a: user.id,
                    user_b: player.id
                });

            if (memberError) throw memberError;

            let conversationId;

            if (existingMembers && existingMembers.length > 0) {
                conversationId = existingMembers[0].conversation_id;
            } else {
                // 2. Create new conversation
                const { data: newConv, error: convError } = await supabase
                    .from('conversations')
                    .insert([{
                        type: 'direct',
                        created_by: user.id
                    }])
                    .select()
                    .single();

                if (convError) throw convError;
                conversationId = newConv.id;

                // 3. Add both members
                const { error: joinError } = await supabase
                    .from('conversation_members')
                    .insert([
                        { conversation_id: conversationId, user_id: user.id },
                        { conversation_id: conversationId, user_id: player.id }
                    ]);

                if (joinError) throw joinError;
            }

            // 4. Navigate and close modal
            setIsNewChatModalOpen(false);
            navigate(`/messages/${conversationId}`, {
                state: {
                    chatName: player.full_name,
                    isDirect: true,
                    receiverId: player.id
                }
            });
        } catch (error) {
            console.error('Mesaj başlatma hatası:', error);
            toast.error('Mesaj başlatılamadı ❌');
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-green"></div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-4 text-center">
                <div className="bg-red-500/10 p-4 rounded-full mb-4">
                    <MessageSquare size={40} className="text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Yükleme Hatası</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs mx-auto">
                    {queryError?.message || "Mesajlar yüklenirken bir sorun oluştu. Lütfen veritabanı bağlantınızı kontrol edin."}
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="btn-secondary px-6"
                >
                    Tekrar Dene
                </button>
            </div>
        );
    }

    return (
        <div className="pb-28 pt-8 px-5 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-normal tracking-tight text-gray-900 dark:text-white">Mesajlar</h1>
                <button
                    onClick={() => setIsNewChatModalOpen(true)}
                    className="w-12 h-12 rounded-full bg-neon-green/10 text-neon-green flex items-center justify-center border border-neon-green/20 hover:bg-neon-green hover:text-black transition-all shadow-[0_0_15px_rgba(57,255,20,0.1)] active:scale-95"
                >
                    <Edit size={22} />
                </button>
            </div>

            {/* Search */}
            <div className="relative mb-8">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-8 h-8 rounded-full bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                    <Search className="text-gray-500" size={16} />
                </div>
                <input
                    type="text"
                    placeholder="Sohbet ara..."
                    className="w-full bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/5 rounded-2xl pl-14 pr-4 py-4 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 focus:outline-none focus:border-neon-green/30 focus:ring-1 focus:ring-neon-green/30 transition-all font-medium"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="space-y-4">
                {chats.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
                        <div className="bg-gray-100 dark:bg-white/5 p-4 rounded-full mb-4">
                            <MessageSquare size={40} className="text-gray-500 dark:text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Mesaj Yok</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Henüz kimseyle mesajlaşmadın.</p>
                    </div>
                ) : (
                    chats.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase())).map((chat) => (
                        <div
                            key={chat.id}
                            onClick={() => navigate(`/messages/${chat.id}`, { state: { chatName: chat.name } })}
                            className={`relative bg-white dark:bg-[#1a1a1a] rounded-3xl p-4 flex items-center gap-4 cursor-pointer group border border-gray-200 dark:border-white/5 hover:border-white/10 transition-all active:scale-[0.98] ${chat.unread > 0 ? 'before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-12 before:w-1 before:bg-neon-green before:rounded-r-full before:shadow-[0_0_10px_#39FF14]' : ''}`}
                        >
                            <div className="relative">
                                <div className="w-14 h-14 rounded-full bg-gray-800 flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-200 dark:border-white/5">
                                    {chat.avatar ? (
                                        <img src={chat.avatar} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <Users size={24} className="text-gray-500 dark:text-gray-400" />
                                    )}
                                </div>
                                {/* Online Status Dot - Mocked for design match */}
                                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-red-500 border-2 border-[#1a1a1a] rounded-full"></div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-bold text-gray-900 dark:text-white text-base truncate pr-2">
                                        {chat.name}
                                    </h3>
                                    {chat.unread > 0 ? (
                                        <span className="text-xs font-bold text-neon-green">{chat.time}</span>
                                    ) : (
                                        <span className="text-xs font-medium text-gray-600">{chat.time}</span>
                                    )}
                                </div>
                                <div className="flex justify-between items-center">
                                    <p className="text-sm truncate text-gray-500 dark:text-gray-400 font-medium max-w-[70%]">
                                        {chat.lastMessage}
                                    </p>
                                    {chat.unread > 0 && (
                                        <div className="w-6 h-6 rounded-full bg-neon-green text-black flex items-center justify-center text-xs font-bold shadow-[0_0_10px_rgba(57,255,20,0.3)]">
                                            {chat.unread}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* New Chat Modal */}
            <Modal
                isOpen={isNewChatModalOpen}
                onClose={() => setIsNewChatModalOpen(false)}
                title="Yeni Şohbet"
            >
                <div className="space-y-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder="Oyuncu ara..."
                            className="input-field pl-10 py-3 w-full bg-gray-100 dark:bg-white/5 border-white/10 focus:bg-black/40"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div className="max-h-60 overflow-y-auto space-y-2 no-scrollbar">
                        {isSearching ? (
                            <div className="flex justify-center py-4">
                                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-neon-green"></div>
                            </div>
                        ) : searchResults.length > 0 ? (
                            searchResults.map(player => (
                                <div
                                    key={player.id}
                                    onClick={() => startConversation(player)}
                                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:bg-white/5 cursor-pointer transition-colors border border-transparent hover:border-gray-200 dark:border-white/5"
                                >
                                    <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden border border-white/10">
                                        {player.avatar_url ? (
                                            <img src={player.avatar_url} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={20} className="text-gray-500" />
                                        )}
                                    </div>
                                    <span className="font-bold text-gray-900 dark:text-white">{player.full_name}</span>
                                </div>
                            ))
                        ) : searchQuery.length >= 2 ? (
                            <p className="text-center text-gray-500 py-4 text-sm font-bold">Oyuncu bulunamadı.</p>
                        ) : (
                            <p className="text-center text-gray-500 py-4 text-xs font-bold uppercase tracking-widest">Arama yapmak için isim yazın</p>
                        )}
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default Messages;
