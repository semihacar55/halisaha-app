import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Trophy, Activity, ChevronLeft, User, MessageCircle, UserPlus, Clock, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';

const PlayerDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user: authUser } = useAuth();
    const [player, setPlayer] = useState(null);
    const [invitationStatus, setInvitationStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isStartingChat, setIsStartingChat] = useState(false);

    const fetchPlayerAndInvite = async () => {
        try {
            setLoading(true);

            // Fetch player
            const { data: playerData, error: playerError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', id)
                .single();

            if (playerError) throw playerError;
            console.log('🔍 Player Data:', playerData); // Debug: Veriyi kontrol et
            setPlayer(playerData);

            // Fetch invitation status
            if (authUser) {
                const { data: inviteData, error: inviteError } = await supabase
                    .from('team_invitations')
                    .select('status')
                    .eq('sender_id', authUser.id)
                    .eq('receiver_id', id)
                    .maybeSingle();

                if (inviteError) throw inviteError;
                if (inviteData) setInvitationStatus(inviteData.status);
            }
        } catch (error) {
            console.error('Error fetching details:', error);
            toast.error('Bilgiler yüklenemedi ❌');
            navigate('/transfer');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchPlayerAndInvite();
        }
    }, [id, authUser]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-green"></div>
            </div>
        );
    }

    if (!player) return null;

    const stats = player.stats || {};
    const skills = [
        { name: 'Hız', value: stats.speed || 80 },
        { name: 'Şut', value: stats.shooting || 75 },
        { name: 'Pas', value: stats.passing || 85 },
        { name: 'Defans', value: stats.defense || 60 },
        { name: 'Fizik', value: stats.physical || 70 },
    ];

    return (
        <div className="pb-24 pt-6 px-4 min-h-screen relative">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 bg-gray-100 dark:bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-gray-200 dark:border-white/10 rounded-xl text-gray-400 hover:text-gray-900 dark:hover:text-whitegray-900 dark:text-gray-900 dark:text-white transition-colors"
                >
                    <ChevronLeft size={24} />
                </button>
                <VariableFontHoverByRandomLetter
                    label="Oyuncu Profili"
                    className="text-2xl font-black text-gray-900 dark:text-gray-900 dark:text-white"
                    toFontVariationSettings="'wght' 900, 'slnt' 0"
                />
            </div>

            {/* Profile Card */}
            <div className="glass-card p-6 relative overflow-hidden mb-6">
                <div className="flex flex-col items-center text-center relative z-10">
                    <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-gray-200 dark:border-gray-200 dark:border-white/10 bg-gray-800 mb-4 shadow-2xl">
                        {player.avatar_url ? (
                            <img src={player.avatar_url} alt={player.full_name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-700 to-gray-900">
                                <User size={48} className="text-gray-900 dark:text-gray-900 dark:text-white/20" />
                            </div>
                        )}
                    </div>

                    <h2 className="text-2xl font-black text-gray-900 dark:text-gray-900 dark:text-white mb-1">{player.full_name}</h2>
                    <div className="text-neon-green font-bold text-sm tracking-widest uppercase mb-2">{player.position || 'Mevki Belirtilmedi'}</div>

                    {/* Player Info (Age, Location) */}
                    <div className="flex items-center justify-center gap-3 mb-3 text-xs">
                        {player.age && (
                            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-100 dark:bg-white/5 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-200 dark:border-white/10">
                                <Clock size={14} className="text-gray-400" />
                                <span className="text-gray-300 font-bold">{player.age} yaş</span>
                            </div>
                        )}
                        {(player.city || player.district) && (
                            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-100 dark:bg-white/5 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-200 dark:border-white/10">
                                <MapPin size={14} className="text-gray-400" />
                                <span className="text-gray-300 font-bold">
                                    {player.district && player.city ? `${player.district}, ${player.city}` : (player.city || player.district)}
                                </span>
                            </div>
                        )}
                    </div>

                    <p className="text-gray-400 text-sm max-w-[280px] mx-auto mb-6">{player.bio || 'Oyuncu biyografisi henüz eklenmemiş.'}</p>

                    <div className="flex gap-3 w-full">
                        {invitationStatus ? (
                            <div className="flex-1 bg-gray-100 dark:bg-gray-100 dark:bg-white/5 border border-white/5 py-3 rounded-xl text-center text-sm font-black text-gray-500 uppercase cursor-default">
                                {invitationStatus === 'pending' ? 'BİZE KATILMASI BEKLENİYOR ⏳' : (invitationStatus === 'accepted' ? 'TAKIMIN BİR PARÇASI ✅' : 'DAVETİ REDDETTİ ❌')}
                            </div>
                        ) : (
                            <button
                                onClick={async () => {
                                    if (!authUser) return;
                                    try {
                                        const { error } = await supabase
                                            .from('team_invitations')
                                            .insert([{
                                                sender_id: authUser.id,
                                                receiver_id: player.id,
                                                status: 'pending'
                                            }]);
                                        if (error) throw error;
                                        setInvitationStatus('pending');
                                        toast.success('Takım daveti gönderildi! 📩');
                                    } catch (err) {
                                        console.error(err);
                                        toast.error('Davet gönderilemedi ❌');
                                    }
                                }}
                                className="flex-1 btn-primary py-3 flex items-center justify-center gap-2 text-sm"
                            >
                                <UserPlus size={18} />
                                TAKIMA DAVET ET
                            </button>
                        )}
                        <button
                            onClick={async () => {
                                if (!authUser || isStartingChat) return;
                                if (authUser.id === player.id) {
                                    toast.error('Kendine mesaj gönderemezsin! 😂');
                                    return;
                                }

                                try {
                                    setIsStartingChat(true);

                                    // 1. Check if a direct conversation already exists
                                    const { data: existingMembers, error: memberError } = await supabase
                                        .rpc('get_direct_conversation', {
                                            user_a: authUser.id,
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
                                                created_by: authUser.id
                                            }])
                                            .select()
                                            .single();

                                        if (convError) throw convError;
                                        conversationId = newConv.id;

                                        // 3. Add both members
                                        const { error: joinError } = await supabase
                                            .from('conversation_members')
                                            .insert([
                                                { conversation_id: conversationId, user_id: authUser.id },
                                                { conversation_id: conversationId, user_id: player.id }
                                            ]);

                                        if (joinError) throw joinError;
                                    }

                                    // 4. Navigate to chat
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
                                } finally {
                                    setIsStartingChat(false);
                                }
                            }}
                            disabled={isStartingChat}
                            className={`btn-secondary p-3 ${isStartingChat ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            <MessageCircle size={20} className={isStartingChat ? 'animate-pulse' : ''} />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-8 pt-6 border-t border-gray-200 dark:border-gray-200 dark:border-white/10 text-center">
                    <div>
                        <div className="text-2xl font-black text-gray-900 dark:text-gray-900 dark:text-white">{stats.matches || 0}</div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase">Maç</div>
                    </div>
                    <div className="border-l border-r border-white/5">
                        <div className="text-2xl font-black text-gray-900 dark:text-gray-900 dark:text-white">{stats.goals || 0}</div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase">Gol</div>
                    </div>
                    <div>
                        <div className="text-2xl font-black text-gray-900 dark:text-gray-900 dark:text-white">{stats.rating || '0.0'}</div>
                        <div className="text-[10px] text-gray-500 font-bold uppercase">Reyting</div>
                    </div>
                </div>
            </div>

            {/* History Link Placeholder */}
            <div className="glass-card w-full p-4 flex items-center justify-between mb-6 opacity-60">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-100 dark:bg-white/5 flex items-center justify-center">
                        <Clock className="text-gray-400" size={20} />
                    </div>
                    <span className="font-bold text-gray-900 dark:text-gray-900 dark:text-white text-lg">Maç Geçmişi</span>
                </div>
                <Star className="text-gray-600" size={18} />
            </div>

            {/* Skills Card */}
            <div className="glass-card p-5 mb-6">
                <div className="flex items-center gap-3 mb-6">
                    <Activity className="text-neon-green" size={24} />
                    <h3 className="font-black text-xl text-gray-900 dark:text-gray-900 dark:text-white">Yetenek Kartı</h3>
                </div>

                <div className="space-y-4">
                    {skills.map((skill) => (
                        <div key={skill.name}>
                            <div className="flex justify-between text-xs mb-2 px-1">
                                <span className="text-gray-400 font-bold uppercase tracking-wider">{skill.name}</span>
                                <span className="font-bold text-gray-900 dark:text-gray-900 dark:text-white text-sm">{skill.value}</span>
                            </div>
                            <div className="w-full bg-gray-700/30 rounded-full h-2 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-neon-green to-emerald-500 h-2 rounded-full shadow-[0_0_15px_rgba(57,255,20,0.3)]"
                                    style={{ width: `${skill.value}%` }}
                                ></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default PlayerDetails;
