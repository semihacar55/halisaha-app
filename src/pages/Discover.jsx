import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import MatchCard from '../components/MatchCard';
import { Filter, MapPin, Calendar, Search, Plus, Map, Shield } from 'lucide-react';
import VotingModal from '../components/VotingModal';
import Modal from '../components/Modal';
import CreateMatchContent from '../components/CreateMatchContent';
import FilterContent from '../components/FilterContent';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';
import Logo from '../components/Logo';

const Discover = () => {
    const { user } = useAuth();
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
        quickFilter: 'all', // 'all', 'today', 'week', 'near'
        matchType: 'player_search', // 'player_search' or 'opponent_search'
        maxPlayers: ''
    });

    // Fetch user's teams to check for "Rakip Bul" eligibility
    const { data: userTeams = [] } = useQuery({
        queryKey: ['user-teams', user?.id],
        queryFn: async () => {
            if (!user) return [];
            const { data, error } = await supabase
                .from('teams')
                .select('id')
                .eq('captain_id', user.id);
            if (error) return [];
            return data || [];
        },
        enabled: !!user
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

        // Date Filter
        if (activeFilters.date && matchDate !== activeFilters.date) return false;

        // Position Filter (Only for player search)
        if (activeFilters.matchType === 'player_search' && activeFilters.position && match.needed_position !== activeFilters.position) return false;

        // Match Size Filter (Only for opponent search)
        if (activeFilters.matchType === 'opponent_search' && activeFilters.maxPlayers && match.max_players !== activeFilters.maxPlayers) return false;

        // Time Range Check
        if (activeFilters.timeStart && activeFilters.timeEnd) {
            if (match.time < activeFilters.timeStart || match.time > activeFilters.timeEnd) return false;
        }

        // Match Type Filter
        if (match.match_type !== activeFilters.matchType) return false;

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
                    <div className="mb-2">
                        <Logo className="h-16" textClassName="text-5xl" />
                    </div>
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

            {/* Match Type Tabs */}
            <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 mb-6 shrink-0">
                <button
                    onClick={() => setActiveFilters(prev => ({ ...prev, matchType: 'player_search' }))}
                    className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${activeFilters.matchType === 'player_search'
                        ? 'bg-neon-green text-black shadow-glow'
                        : 'text-gray-400 hover:text-white'
                        }`}
                >
                    OYUNCU BUL
                </button>
                <button
                    onClick={() => setActiveFilters(prev => ({ ...prev, matchType: 'opponent_search' }))}
                    className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${activeFilters.matchType === 'opponent_search'
                        ? 'bg-neon-green text-black shadow-glow'
                        : 'text-gray-400 hover:text-white'
                        }`}
                >
                    RAKİP BUL
                </button>
            </div>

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

            {/* Matches List or Warning */}
            <div className="space-y-6">
                {activeFilters.matchType === 'opponent_search' && userTeams.length === 0 ? (
                    <div className="p-8 rounded-3xl bg-orange-500/10 border border-orange-500/20 text-center animate-in fade-in zoom-in duration-500 my-10">
                        <div className="w-20 h-20 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Shield size={40} className="text-orange-500" />
                        </div>
                        <h3 className="text-2xl font-black text-white mb-3 tracking-tight">TAKIMIN YOK!</h3>
                        <p className="text-gray-400 mb-8 font-bold leading-relaxed max-w-[260px] mx-auto">
                            Rakiplere meydan okumak için önce kaptanı olduğun bir takım olmalı.
                        </p>
                        <button
                            onClick={() => {
                                const navItem = document.querySelector('a[href="/team"]');
                                if (navItem) navItem.click();
                            }}
                            className="w-full py-4 rounded-2xl bg-orange-500 text-white font-black hover:bg-orange-600 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Plus size={24} strokeWidth={3} />
                            TAKIM OLUŞTURMAYA GİT
                        </button>
                    </div>
                ) : loading ? (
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
                    matchType={activeFilters.matchType}
                    initialFilters={activeFilters}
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
