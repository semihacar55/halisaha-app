import React, { useState, useEffect } from 'react';
import { Filter, Search, User, Star, Plus, MapPin, Clock } from 'lucide-react';
import { toast } from 'sonner';
import NotificationButton from '../components/NotificationButton';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import PlayerFilterContent from '../components/PlayerFilterContent';

const TransferMarket = () => {
    const { user: authUser } = useAuth();
    const navigate = useNavigate();
    const [players, setPlayers] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [activeFilters, setActiveFilters] = useState({
        city: '',
        district: '',
        position: '',
        rating: 0
    });

    const fetchMarketData = async () => {
        try {
            setLoading(true);

            // Fetch players
            const { data: profilesData, error: profilesError } = await supabase
                .from('profiles')
                .select('*')
                .neq('id', authUser?.id)
                .order('full_name', { ascending: true });

            if (profilesError) throw profilesError;
            console.log('🔍 Players Data (first 3):', profilesData?.slice(0, 3)); // Debug
            setPlayers(profilesData || []);

            // Fetch invitations sent by current user
            if (authUser) {
                const { data: invitesData, error: invitesError } = await supabase
                    .from('team_invitations')
                    .select('receiver_id, status')
                    .eq('sender_id', authUser.id);

                if (invitesError) throw invitesError;
                setInvitations(invitesData || []);
            }
        } catch (error) {
            console.error('Error fetching market data:', error);
            toast.error('Pazar verileri yüklenirken hata oluştu ❌');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (authUser) {
            fetchMarketData();
        }
    }, [authUser]);

    const filteredPlayers = players.filter(player => {
        const matchesSearch = (
            player.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            player.position?.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if (!matchesSearch) return false;

        if (activeFilters.city && player.city !== activeFilters.city) return false;
        if (activeFilters.district && player.district !== activeFilters.district) return false;
        if (activeFilters.position && player.position !== activeFilters.position) return false;
        if (activeFilters.rating && (player.stats?.rating || 0) < (activeFilters.rating / 10)) return false;

        return true;
    });

    const handleInvite = async (playerId, playerName) => {
        if (!authUser) return;

        try {
            const { error } = await supabase
                .from('team_invitations')
                .insert([{
                    sender_id: authUser.id,
                    receiver_id: playerId,
                    status: 'pending'
                }]);

            if (error) throw error;

            setInvitations(prev => [...prev, { receiver_id: playerId, status: 'pending' }]);
            toast.success(`${playerName} oyuncusuna davet gönderildi! 📩`);
        } catch (error) {
            console.error('Error sending invite:', error);
            toast.error('Davet gönderilemedi ❌');
        }
    };

    const getInviteStatus = (playerId) => {
        const invite = invitations.find(inv => inv.receiver_id === playerId);
        return invite?.status;
    };

    return (
        <div className="pb-24 pt-6 px-4">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <VariableFontHoverByRandomLetter
                        label="Transfer Pazarı"
                        className="text-3xl font-bold text-gray-900 dark:text-white block mb-1"
                        toFontVariationSettings="'wght' 900, 'slnt' 0"
                    />
                    <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">Takımına yeni yetenekler kat</p>
                </div>
                <div className="bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-1 backdrop-blur-md">
                    <NotificationButton />
                </div>
            </div>

            <div className="flex gap-3 mb-8">
                <div className="relative flex-1 group">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-neon-green transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Oyuncu ara..."
                        className="input-field pl-12 py-3.5 text-sm w-full font-medium"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <button
                    onClick={() => setIsFilterModalOpen(true)}
                    className={`bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-3.5 rounded-2xl transition-all ${Object.values(activeFilters).some(v => v !== '' && v !== 0) ? 'text-neon-green shadow-glow' : 'text-gray-600 dark:text-gray-400 hover:bg-white/10'}`}
                >
                    <Filter size={20} />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {loading ? (
                    <div className="col-span-2 py-10 flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-neon-green"></div>
                        <span className="text-gray-500 text-sm font-bold uppercase tracking-widest">Oyuncular Yükleniyor</span>
                    </div>
                ) : filteredPlayers.length > 0 ? (
                    filteredPlayers.map(player => (
                        <div
                            key={player.id}
                            onClick={() => navigate(`/player/${player.id}`)}
                            className="glass-card p-4 flex flex-col items-center text-center relative group hover:border-neon-green/30 transition-all cursor-pointer"
                        >
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-gradient-to-br from-gray-700 to-gray-900 border-2 border-gray-200 dark:border-white/10 flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform">
                                {player.avatar_url ? (
                                    <img src={player.avatar_url} alt={player.full_name} className="w-full h-full object-cover" />
                                ) : (
                                    <User size={32} className="text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:text-white" />
                                )}
                            </div>
                            <h3 className="font-black text-gray-900 dark:text-white mb-1">{player.full_name}</h3>
                            <div className="text-[10px] font-bold text-neon-green uppercase tracking-widest mb-2 opacity-80">{player.position || 'Mevki Yok'}</div>

                            {/* Age and Location Info */}
                            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2">
                                {player.age && (
                                    <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-full text-[9px] text-gray-600 dark:text-gray-400">
                                        <Clock size={10} />
                                        <span>{player.age}</span>
                                    </div>
                                )}
                                {(player.city || player.district) && (
                                    <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-white/5 px-2 py-0.5 rounded-full text-[9px] text-gray-600 dark:text-gray-400">
                                        <MapPin size={10} />
                                        <span className="truncate max-w-[80px]">
                                            {player.district || player.city}
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-1 bg-black/40 px-2 py-1 rounded-lg mb-3">
                                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                <span className="text-xs font-bold text-gray-900 dark:text-white">{player.stats?.rating || '0.0'}</span>
                            </div>

                            <p className="text-[10px] text-gray-500 mb-4 line-clamp-2 min-h-[2.5em]">{player.bio || 'Kısa biyografi bulunmuyor.'}</p>

                            {getInviteStatus(player.id) ? (
                                <div className="bg-gray-100 dark:bg-white/5 border border-white/5 w-full py-2 rounded-xl text-[10px] font-black text-gray-500 flex items-center justify-center gap-1 cursor-default uppercase">
                                    {getInviteStatus(player.id) === 'pending' ? '⏳ İSTEK GÖNDERİLDİ' : (getInviteStatus(player.id) === 'accepted' ? '✅ TAKIMDA' : '❌ REDDEDİLDİ')}
                                </div>
                            ) : (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleInvite(player.id, player.full_name);
                                    }}
                                    className="bg-gray-100 dark:bg-white/5 hover:bg-neon-green hover:text-black hover:shadow-glow border border-gray-200 dark:border-white/10 w-full py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1"
                                >
                                    <Plus size={14} />
                                    DAVET ET
                                </button>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="col-span-2 py-12 text-center">
                        <div className="text-gray-500 text-sm font-bold uppercase tracking-widest mb-2">Oyuncu Bulunamadı</div>
                        <p className="text-gray-600 text-[10px]">Aramanı veya filtrelerini değiştirmeyi dene.</p>
                    </div>
                )}
            </div>

            <Modal
                isOpen={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                title="Oyuncu Filtrele"
            >
                <PlayerFilterContent
                    onApply={(newFilters) => setActiveFilters(newFilters)}
                    onClose={() => setIsFilterModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

export default TransferMarket;
