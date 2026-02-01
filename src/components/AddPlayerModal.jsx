import React, { useState, useEffect } from 'react';
import { X, Search, User, MapPin, Clock, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Modal from './Modal';

const AddPlayerModal = ({ isOpen, onClose, onAddPlayer, currentTeamIds = [] }) => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');
    const [players, setPlayers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedPlayer, setSelectedPlayer] = useState(null);

    // Debounced search
    useEffect(() => {
        if (!searchQuery.trim()) {
            setPlayers([]);
            return;
        }

        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                console.log('🔍 Searching for:', searchQuery);
                console.log('🚫 Excluding team IDs:', currentTeamIds);

                // Simplified query without stats field
                const { data, error, count } = await supabase
                    .from('profiles')
                    .select('id, full_name, position, age, city, district, avatar_url', { count: 'exact' })
                    .ilike('full_name', `%${searchQuery}%`)
                    .limit(10);

                console.log('📊 Total matching profiles:', count);
                console.log('✅ Raw search results:', data);
                console.log('❌ Error (if any):', error);

                if (error) {
                    console.error('❌ Supabase error details:', error);
                    throw error;
                }

                // Filter out current team members
                const filteredData = currentTeamIds.length > 0
                    ? data?.filter(p => !currentTeamIds.includes(p.id))
                    : data;

                console.log('🎯 After filtering team members:', filteredData);
                setPlayers(filteredData || []);
            } catch (error) {
                console.error('❌ Search error:', error);
                console.error('Error message:', error.message);
                setPlayers([]);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery, currentTeamIds]);

    const handleAddPlayer = () => {
        if (selectedPlayer) {
            onAddPlayer(selectedPlayer);
            setSearchQuery('');
            setSelectedPlayer(null);
            setPlayers([]);
            onClose();
        }
    };

    const handleViewProfile = (playerId) => {
        navigate(`/player/${playerId}`);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Oyuncu Ekle">
            <div className="space-y-4">
                {/* Search Input */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Oyuncu adı ara..."
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-neon-green/50 transition-colors"
                        autoFocus
                    />
                </div>

                {/* Results */}
                <div className="max-h-[400px] overflow-y-auto space-y-2">
                    {loading ? (
                        <div className="text-center py-8 text-gray-400">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-green mx-auto mb-2"></div>
                            Aranıyor...
                        </div>
                    ) : players.length === 0 && searchQuery ? (
                        <div className="text-center py-8 text-gray-400">
                            <div className="mb-2">Oyuncu bulunamadı</div>
                            <div className="text-xs text-gray-500">Console'u (F12) kontrol edin</div>
                        </div>
                    ) : players.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 text-sm">
                            Aramaya başlamak için isim yazın
                        </div>
                    ) : (
                        players.map((player) => (
                            <div
                                key={player.id}
                                onClick={() => setSelectedPlayer(player)}
                                className={`glass-card p-3 cursor-pointer transition-all hover:border-neon-green/30 ${selectedPlayer?.id === player.id ? 'border-neon-green bg-neon-green/10' : ''
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    {/* Avatar */}
                                    <div className="w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 flex items-center justify-center flex-shrink-0">
                                        {player.avatar_url ? (
                                            <img src={player.avatar_url} alt={player.full_name} className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={24} className="text-gray-400" />
                                        )}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-white truncate">{player.full_name}</div>
                                        <div className="text-xs text-neon-green font-bold uppercase">{player.position || 'Mevki Yok'}</div>

                                        {/* Age & Location */}
                                        <div className="flex items-center gap-2 mt-1">
                                            {player.age && (
                                                <div className="flex items-center gap-0.5 text-[10px] text-gray-400">
                                                    <Clock size={10} />
                                                    <span>{player.age}</span>
                                                </div>
                                            )}
                                            {(player.city || player.district) && (
                                                <div className="flex items-center gap-0.5 text-[10px] text-gray-400">
                                                    <MapPin size={10} />
                                                    <span className="truncate">{player.district || player.city}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* View Profile Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleViewProfile(player.id);
                                        }}
                                        className="p-2 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
                                        title="Profili Görüntüle"
                                    >
                                        <ExternalLink size={16} className="text-gray-400 hover:text-neon-green" />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-2 border-t border-white/10">
                    <button
                        onClick={onClose}
                        className="flex-1 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 font-bold hover:bg-white/10 transition-colors"
                    >
                        İptal
                    </button>
                    <button
                        onClick={handleAddPlayer}
                        disabled={!selectedPlayer}
                        className={`flex-1 py-2.5 rounded-xl font-bold transition-colors ${selectedPlayer
                                ? 'bg-neon-green text-black hover:bg-neon-green/90'
                                : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        Takıma Ekle
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default AddPlayerModal;
