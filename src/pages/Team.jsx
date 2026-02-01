import React, { useState } from 'react';
import { Shield, ChevronRight, MinusCircle, UserCheck, UserPlus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import AddPlayerModal from '../components/AddPlayerModal';
import Modal from '../components/Modal';
import CreateTeamContent from '../components/CreateTeamContent';

const Team = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [isManaging, setIsManaging] = useState(false);
    const [showAddPlayerModal, setShowAddPlayerModal] = useState(false);
    const [showCreateTeamModal, setShowCreateTeamModal] = useState(false);

    // 1. Fetch User's Teams
    const { data: teams = [], isLoading: teamsLoading } = useQuery({
        queryKey: ['user-teams', user?.id],
        queryFn: async () => {
            if (!user) return [];
            const { data, error } = await supabase
                .from('teams')
                .select('*')
                .eq('captain_id', user.id);
            if (error) throw error;
            return data || [];
        },
        enabled: !!user
    });

    // 2. Selected Team (Default to first one)
    const selectedTeam = teams[0] || null;

    // 3. Fetch Team Members
    const { data: members = [], isLoading: membersLoading } = useQuery({
        queryKey: ['team-members', selectedTeam?.id],
        queryFn: async () => {
            if (!selectedTeam) return [];
            const { data, error } = await supabase
                .from('team_members')
                .select(`
                    *,
                    profiles:user_id (
                        id,
                        full_name,
                        position,
                        avatar_url
                    )
                `)
                .eq('team_id', selectedTeam.id);
            if (error) throw error;
            return data || [];
        },
        enabled: !!selectedTeam
    });

    const handleAddPlayer = async (player) => {
        try {
            const { error } = await supabase
                .from('team_members')
                .insert([{
                    team_id: selectedTeam.id,
                    user_id: player.id,
                    role: 'member'
                }]);

            if (error) throw error;

            queryClient.invalidateQueries(['team-members', selectedTeam.id]);
            toast.success(`${player.full_name} takıma eklendi! ⚽`);
        } catch (error) {
            toast.error('Oyuncu eklenemedi ❌');
        }
    };

    const handleRemovePlayer = async (memberId, name) => {
        try {
            const { error } = await supabase
                .from('team_members')
                .delete()
                .eq('id', memberId);

            if (error) throw error;

            queryClient.invalidateQueries(['team-members', selectedTeam.id]);
            toast.info(`${name} takımdan çıkarıldı. ❌`);
        } catch (error) {
            toast.error('Oyuncu çıkarılamadı ❌');
        }
    };

    if (teamsLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-green"></div>
            </div>
        );
    }

    if (!selectedTeam) {
        return (
            <div className="pb-28 pt-20 px-4 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-500">
                <div className="relative mb-8">
                    <div className="absolute inset-0 bg-neon-green/20 blur-3xl rounded-full"></div>
                    <div className="relative w-32 h-32 rounded-full bg-gray-100 dark:bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center">
                        <Shield size={64} className="text-gray-700" />
                    </div>
                </div>
                <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">TAKIMIN YOK!</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-10 max-w-[280px] font-bold leading-relaxed">
                    Efsaneni başlatmak için hemen bir takım kur, oyuncularını topla ve sahalara hükmet!
                </p>
                <button
                    onClick={() => setShowCreateTeamModal(true)}
                    className="w-full max-w-xs font-black py-4 rounded-2xl bg-neon-green text-black hover:bg-[#32e010] shadow-[0_0_30px_rgba(57,255,20,0.3)] transform transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                    <Plus size={24} strokeWidth={3} />
                    BİR TAKIM OLUŞTUR
                </button>

                <Modal
                    isOpen={showCreateTeamModal}
                    onClose={() => setShowCreateTeamModal(false)}
                    title="Yeni Takım Oluştur"
                >
                    <CreateTeamContent
                        onClose={() => setShowCreateTeamModal(false)}
                        onSuccess={() => {
                            queryClient.invalidateQueries({ queryKey: ['user-teams', user?.id] });
                            toast.success('Hadi efsaneyi başlatalım! ⚽🔥');
                        }}
                    />
                </Modal>
            </div>
        );
    }

    const currentTeamIds = members.map(m => m.user_id);

    return (
        <div className="pb-28 pt-6 px-4">
            {/* Team Header Card */}
            <div className="relative rounded-3xl p-8 text-center mb-8 overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-green-900/20 to-black border border-gray-200 dark:border-white/10 rounded-3xl backdrop-blur-xl z-0"></div>
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-neon-green/10 to-transparent z-0 opacity-50"></div>

                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-28 h-28 mb-4 rounded-full bg-gradient-to-br from-gray-800 to-black border-4 border-neon-green/30 flex items-center justify-center shadow-[0_0_30px_rgba(57,255,20,0.2)] group-hover:scale-105 transition-transform duration-500">
                        <Shield size={56} className="text-neon-green drop-shadow-md" />
                    </div>
                    <h1 className="text-3xl font-black tracking-wide text-gray-900 dark:text-white mb-1 drop-shadow-lg">{selectedTeam.name}</h1>
                    <p className="text-sm font-bold text-gray-600 dark:text-gray-400 bg-black/40 px-3 py-1 rounded-full border border-white/5 backdrop-blur-sm italic">Est. {selectedTeam.established_year} • {selectedTeam.city || 'Şehir Belirtilmedi'}</p>
                </div>
            </div>

            {/* Team Stats */}
            <div className="grid grid-cols-4 gap-3 mb-8 text-center">
                <div className="glass-card py-3 flex flex-col items-center justify-center border-green-500/20 bg-green-500/5">
                    <div className="text-green-400 font-black text-2xl drop-shadow-sm">{selectedTeam.wins || 0}</div>
                    <div className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest">Gal</div>
                </div>
                <div className="glass-card py-3 flex flex-col items-center justify-center">
                    <div className="text-gray-300 font-black text-2xl">{selectedTeam.draws || 0}</div>
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Ber</div>
                </div>
                <div className="glass-card py-3 flex flex-col items-center justify-center border-red-500/20 bg-red-500/5">
                    <div className="text-red-400 font-black text-2xl drop-shadow-sm">{selectedTeam.losses || 0}</div>
                    <div className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest">Mağ</div>
                </div>
                <div className="glass-card py-3 flex flex-col items-center justify-center bg-gray-100 dark:bg-white/5">
                    <div className="text-gray-900 dark:text-white font-black text-2xl">{(selectedTeam.wins || 0) + (selectedTeam.losses || 0) + (selectedTeam.draws || 0)}</div>
                    <div className="text-[10px] font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest">Toplam</div>
                </div>
            </div>

            {/* Squad List */}
            <div className="flex justify-between items-center mb-4 px-1">
                <h3 className="font-black text-xl text-gray-900 dark:text-white">Takım Kadrosu <span className="text-gray-500 text-lg">({members.length})</span></h3>
                <div className="flex gap-2">
                    {isManaging && (
                        <button
                            onClick={() => setShowAddPlayerModal(true)}
                            className="text-xs font-black px-3 py-1.5 rounded-lg border bg-blue-500/20 border-blue-500 text-blue-400 hover:bg-blue-500/30 transition-all flex items-center gap-1"
                        >
                            <UserPlus size={14} />
                            EKLE
                        </button>
                    )}
                    <button
                        onClick={() => setIsManaging(!isManaging)}
                        className={`text-xs font-black px-3 py-1.5 rounded-lg border transition-all ${isManaging ? 'bg-red-500/20 border-red-500 text-red-400' : 'text-neon-green bg-neon-green/10 border-neon-green/20 hover:bg-neon-green hover:text-black'}`}
                    >
                        {isManaging ? 'TAMAMLA' : 'YÖNET'}
                    </button>
                </div>
            </div>

            <div className="glass-card overflow-hidden">
                {members.map((member, index) => (
                    <div key={member.id} className={`p-4 flex items-center justify-between hover:bg-gray-100 dark:bg-white/5 transition-colors cursor-pointer group ${index !== members.length - 1 ? 'border-b border-white/5' : ''}`}>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-600 font-mono font-bold text-sm w-4">{index + 1}</span>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 border border-gray-200 dark:border-white/10 flex items-center justify-center overflow-hidden shadow-inner group-hover:border-neon-green/50 transition-colors">
                                {member.profiles?.avatar_url ? (
                                    <img src={member.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-sm font-black text-gray-300">{member.profiles?.full_name?.charAt(0) || '?'}</span>
                                )}
                            </div>
                            <div>
                                <div className="font-bold text-base text-gray-900 dark:text-white group-hover:text-neon-green transition-colors">{member.profiles?.full_name || 'Gizli Oyuncu'}</div>
                                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{member.role === 'captain' ? 'Kaptan' : 'Üye'}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {isManaging ? (
                                <div className="flex gap-2">
                                    {member.role !== 'captain' && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleRemovePlayer(member.id, member.profiles.full_name); }}
                                            className="text-red-500 hover:bg-red-500/10 p-1 rounded-full"
                                        >
                                            <MinusCircle size={18} />
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <>
                                    <span className="text-xs font-black text-neon-green bg-black/50 px-2.5 py-1.5 rounded-lg border border-white/5 shadow-sm min-w-[30px] text-center">{member.profiles?.position || '-'}</span>
                                    <ChevronRight size={18} className="text-gray-600 group-hover:text-gray-900 dark:text-white transition-colors" />
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footnote Actions */}
            <div className="mt-8 flex gap-3">
                <button
                    onClick={() => setShowCreateTeamModal(true)}
                    className="flex-1 glass-card p-4 flex flex-col items-center justify-center gap-1 hover:border-neon-green/50 transition-all group"
                >
                    <Plus className="text-gray-500 group-hover:text-neon-green" size={20} />
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:text-white">Yeni Takım</span>
                </button>
                <button className="flex-1 glass-card p-4 flex flex-col items-center justify-center gap-1 opacity-50 cursor-not-allowed">
                    <Shield className="text-gray-500" size={20} />
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400">Takımı Sil</span>
                </button>
            </div>

            <Modal
                isOpen={showCreateTeamModal}
                onClose={() => setShowCreateTeamModal(false)}
                title="Yeni Takım Oluştur"
            >
                <CreateTeamContent
                    onClose={() => setShowCreateTeamModal(false)}
                    onSuccess={() => queryClient.invalidateQueries(['user-teams', user?.id])}
                />
            </Modal>

            <AddPlayerModal
                isOpen={showAddPlayerModal}
                onClose={() => setShowAddPlayerModal(false)}
                onAddPlayer={handleAddPlayer}
                currentTeamIds={currentTeamIds}
            />
        </div>
    );
};

export default Team;

