import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import MatchCard from '../components/MatchCard';
import { Filter, MapPin, Calendar, Search, Plus, Map } from 'lucide-react';
import VotingModal from '../components/VotingModal';
import Modal from '../components/Modal';
import CreateMatchContent from '../components/CreateMatchContent';
import FilterContent from '../components/FilterContent';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';

const Discover = () => {
    // React Query for Data Fetching
    const { data: matches = [], isLoading: loading, refetch } = useQuery({
        queryKey: ['matches'],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('matches')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                toast.error('Maçlar yüklenirken hata oluştu ❌');
                throw error;
            }
            return data || [];
        }
    });

    const [isVotingModalOpen, setIsVotingModalOpen] = useState(false);
    const [isCreateMatchModalOpen, setIsCreateMatchModalOpen] = useState(false);
    const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
    const [selectedMatchForVote, setSelectedMatchForVote] = useState(null);

    // Complex Filter State
    const [activeFilters, setActiveFilters] = useState({
        city: '',
        district: '',
        date: '',
        position: '',
        timeStart: '00:00',
        timeEnd: '23:59',
        quickFilter: 'all' // 'all', 'today', 'week', 'near'
    });

    const handleJoin = (id) => {
        toast.info('Kaptan onayı bekleniyor ⏳');
    };

    const handleVoteClick = (match) => {
        setSelectedMatchForVote(match);
        setIsVotingModalOpen(true);
    };

    const handleApplyFilters = (newFilters) => {
        setActiveFilters(prev => ({ ...prev, ...newFilters, quickFilter: 'custom' }));
    };

    const handleQuickFilter = (type) => {
        const todayStr = new Date().toISOString().split('T')[0];
        setActiveFilters(prev => ({
            ...prev,
            quickFilter: type,
            date: type === 'today' ? todayStr : ''
        }));
    };

    // Main Filter Logic
    const filteredMatches = matches.filter(match => {
        const matchDate = match.date; // YYYY-MM-DD
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];

        // Calculate week end
        const weekEnd = new Date();
        weekEnd.setDate(today.getDate() + 7);
        const weekEndStr = weekEnd.toISOString().split('T')[0];

        // Quick Filters
        if (activeFilters.quickFilter === 'today' && matchDate !== todayStr) return false;
        if (activeFilters.quickFilter === 'week' && (matchDate < todayStr || matchDate > weekEndStr)) return false;

        // Advanced Filters
        if (activeFilters.city && match.city !== activeFilters.city) return false;
        if (activeFilters.district && match.district !== activeFilters.district) return false;

        // Date match (from modal)
        if (activeFilters.date && activeFilters.date !== '' && matchDate !== activeFilters.date && activeFilters.quickFilter === 'custom') return false;

        // Time Range Check
        if (activeFilters.timeStart && activeFilters.timeEnd) {
            if (match.time < activeFilters.timeStart || match.time > activeFilters.timeEnd) return false;
        }

        // Hide full matches
        const isFull = (match.current_players || 0) >= (match.max_players || 14);
        if (isFull && match.status !== 'finished') return false;

        return true;
    });

    const activeFilterCount = [
        activeFilters.city,
        activeFilters.district,
        activeFilters.date,
        activeFilters.position
    ].filter(Boolean).length;


    return (
        <div className="pb-28 pt-6 px-4">
            {/* Header */}
            <header className="flex justify-between items-center mb-6">
                <div>
                    <VariableFontHoverByRandomLetter
                        label="MAÇ BUL"
                        className="text-5xl font-bold text-white tracking-wide italic"
                        toFontVariationSettings="'wght' 900, 'slnt' 0"
                    />
                    <p className="text-gray-400 text-sm font-bold mt-1">Sana en yakın maçları keşfet.</p>
                </div>
                <button
                    onClick={() => setIsFilterModalOpen(true)}
                    className="bg-white/5 border border-white/10 p-3 rounded-xl hover:bg-white/10 transition-colors relative group"
                >
                    <Filter size={20} className={activeFilterCount > 0 ? "text-neon-green" : "text-white"} />
                    {activeFilterCount > 0 && (
                        <span className="absolute top-2 right-2 w-2 h-2 bg-neon-green rounded-full animate-pulse"></span>
                    )}
                </button>
            </header>

            {/* Filter Chips - Active State Logic */}
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar mb-2">
                <button
                    onClick={() => handleQuickFilter('all')}
                    className={`px-5 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${activeFilters.quickFilter === 'all' ? 'bg-neon-green text-black shadow-glow' : 'bg-white/5 border border-white/10 text-gray-300'}`}
                >
                    Tümü
                </button>
                <button
                    onClick={() => handleQuickFilter('today')}
                    className={`px-5 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${activeFilters.quickFilter === 'today' ? 'bg-neon-green text-black shadow-glow' : 'bg-white/5 border border-white/10 text-gray-300'}`}
                >
                    Bugün
                </button>
                <button
                    onClick={() => handleQuickFilter('week')}
                    className={`px-5 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${activeFilters.quickFilter === 'week' ? 'bg-neon-green text-black shadow-glow' : 'bg-white/5 border border-white/10 text-gray-300'}`}
                >
                    Bu Hafta
                </button>
                <button
                    onClick={() => handleQuickFilter('near')}
                    className={`px-5 py-2 rounded-full text-xs font-black whitespace-nowrap transition-all ${activeFilters.quickFilter === 'near' ? 'bg-neon-green text-black shadow-glow' : 'bg-white/5 border border-white/10 text-gray-300'}`}
                >
                    Yakındakiler
                </button>
            </div>

            {/* Matches List */}
            <div className="space-y-6">
                {loading ? (
                    // Loading Skeletons
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="glass-card p-4 animate-pulse">
                                <div className="h-4 bg-white/10 rounded w-3/4 mb-3"></div>
                                <div className="h-3 bg-white/10 rounded w-1/2 mb-2"></div>
                                <div className="h-10 bg-white/5 rounded mt-4"></div>
                            </div>
                        ))}
                    </div>
                ) : filteredMatches.length > 0 ? (
                    filteredMatches.map(match => (
                        <MatchCard
                            key={match.id}
                            match={match}
                            onJoin={() => handleJoin(match.id)}
                            onVote={handleVoteClick}
                        />
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
                        <div className="bg-white/5 p-4 rounded-full mb-4">
                            <Map size={40} className="text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-1">Maç Bulunamadı</h3>
                        <p className="text-sm text-gray-400">
                            {matches.length === 0 ? "Henüz sistemde hiç maç yok." : "Seçtiğin kriterlere uygun maç yok."}
                        </p>
                        {matches.length > 0 && (
                            <button
                                onClick={() => handleQuickFilter('all')}
                                className="mt-4 text-neon-green text-sm font-bold hover:underline"
                            >
                                Filtreleri Temizle
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Voting Modal */}
            <VotingModal
                isOpen={isVotingModalOpen}
                onClose={() => setIsVotingModalOpen(false)}
                matchTitle={selectedMatchForVote?.title}
            />

            {/* Create Match Modal */}
            <Modal
                isOpen={isCreateMatchModalOpen}
                onClose={() => setIsCreateMatchModalOpen(false)}
                title="Maç İlanı Oluştur"
            >
                <CreateMatchContent
                    onClose={() => setIsCreateMatchModalOpen(false)}
                    onSuccess={refetch}
                />
            </Modal>

            {/* Filter Modal */}
            <Modal
                isOpen={isFilterModalOpen}
                onClose={() => setIsFilterModalOpen(false)}
                title="Detaylı Filtrele"
            >
                <FilterContent
                    onApply={handleApplyFilters}
                    onClose={() => setIsFilterModalOpen(false)}
                />
            </Modal>

            {/* Floating Action Button (FAB) */}
            <button
                onClick={() => setIsCreateMatchModalOpen(true)}
                className="fixed bottom-24 right-5 z-[90] w-14 h-14 bg-neon-green text-black rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(57,255,20,0.6)] border-2 border-white/20 active:scale-95 hover:scale-105 transition-all"
            >
                <Plus size={32} />
            </button>
        </div>
    );
};

export default Discover;
