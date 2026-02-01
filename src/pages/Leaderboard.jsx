import React, { useState } from 'react';
import { ArrowLeft, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Leaderboard = () => {
    const navigate = useNavigate();
    const [category, setCategory] = useState('goals');

    // Static players for consistency
    const [players] = useState([
        { id: 1, name: "Ali K.", goals: 42, assists: 12, matches: 45, mvp: 8, avatar: "A" },
        { id: 2, name: "Burak Y.", goals: 38, assists: 8, matches: 40, mvp: 5, avatar: "B" },
        { id: 3, name: "Cenk T.", goals: 35, assists: 25, matches: 38, mvp: 7, avatar: "C" },
        { id: 4, name: "Emre B.", goals: 28, assists: 15, matches: 35, mvp: 3, avatar: "E" },
        { id: 5, name: "Volkan D.", goals: 25, assists: 10, matches: 32, mvp: 2, avatar: "V" },
        { id: 6, name: "Semih Y.", goals: 22, assists: 30, matches: 30, mvp: 6, avatar: "S" }, // User
        { id: 7, name: "Mert H.", goals: 18, assists: 5, matches: 28, mvp: 1, avatar: "M" },
        { id: 8, name: "Ozan T.", goals: 15, assists: 12, matches: 25, mvp: 2, avatar: "O" },
        { id: 9, name: "Caner E.", goals: 12, assists: 20, matches: 22, mvp: 4, avatar: "C" },
    ]);

    const sortPlayers = () => {
        return [...players].sort((a, b) => b[category] - a[category]);
    };

    const sortedPlayers = sortPlayers();

    // Safety check for empty or small arrays
    const top3 = sortedPlayers.slice(0, 3);
    const rest = sortedPlayers.slice(3);

    // Swap 1st and 2nd only if we have enough players
    let podiumOrder = [];
    if (top3.length >= 3) {
        podiumOrder = [top3[1], top3[0], top3[2]];
    } else {
        podiumOrder = top3; // Fallback normal order
    }

    const currentUser = sortedPlayers.find(p => p.name === "Semih Y.");
    const userRank = currentUser ? sortedPlayers.indexOf(currentUser) + 1 : 0;

    return (
        <div className="pb-32 min-h-screen">
            {/* Header */}
            <div className="p-4 flex items-center gap-3 sticky top-0 glass-panel z-20">
                <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-white/10 text-gray-900 dark:text-white transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div className="flex-1 text-center pr-10">
                    <h2 className="text-xl font-black flex items-center justify-center gap-2 tracking-wide">
                        <Trophy className="text-yellow-400 drop-shadow-md" size={24} />
                        Liderlik Tablosu
                    </h2>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 p-4 overflow-x-auto no-scrollbar mb-2">
                {[
                    { id: 'goals', label: 'Gol Krallığı' },
                    { id: 'assists', label: 'Asist Kralı' },
                    { id: 'matches', label: 'En Çok Maç' },
                    { id: 'mvp', label: 'MVP Puanı' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setCategory(tab.id)}
                        className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${category === tab.id
                            ? 'bg-gradient-to-r from-neon-green to-emerald-500 text-black border-transparent shadow-[0_0_15px_rgba(57,255,20,0.3)]'
                            : 'bg-gray-100 dark:bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Podium */}
            <div className="flex justify-center items-end gap-3 mb-8 px-4">
                {podiumOrder.map((player, index) => {
                    if (!player) return null; // Safety check

                    let rank;
                    if (top3.length >= 3) {
                        // Standard podium logic
                        if (index === 0) rank = 2; // Silver
                        if (index === 1) rank = 1; // Gold
                        if (index === 2) rank = 3; // Bronze
                    } else {
                        rank = index + 1;
                    }

                    const borderColor = rank === 1 ? 'border-yellow-400' : rank === 2 ? 'border-gray-300' : 'border-orange-500';
                    const textColor = rank === 1 ? 'text-yellow-400' : rank === 2 ? 'text-gray-300' : 'text-orange-500';
                    const height = rank === 1 ? 'h-36' : rank === 2 ? 'h-28' : 'h-24';
                    const glow = rank === 1 ? 'shadow-[0_0_25px_rgba(250,204,21,0.6)]' : 'shadow-lg';

                    return (
                        <div key={player.id} className="flex flex-col items-center">
                            <div className={`relative mb-3 ${rank === 1 ? 'mb-5 scale-110 z-10' : ''}`}>
                                <div className={`w-20 h-20 rounded-full glass-card border-2 ${borderColor} ${glow} flex items-center justify-center text-2xl font-black text-gray-900 dark:text-white overflow-hidden backdrop-blur-xl`}>
                                    {player.avatar}
                                </div>
                                <div className={`absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-7 h-7 rounded-full bg-dark-bg border-2 ${borderColor} flex items-center justify-center text-xs font-bold ${textColor} shadow-lg`}>
                                    {rank}
                                </div>
                            </div>
                            <div className="text-center mb-2">
                                <div className="font-bold text-gray-900 dark:text-white text-sm truncate w-24 mb-0.5">{player.name}</div>
                                <div className={`font-black ${textColor} text-lg`}>
                                    {player[category]}
                                </div>
                            </div>
                            {/* Podium Stand */}
                            <div className={`w-24 ${height} ${rank === 1 ? 'bg-gradient-to-t from-yellow-900/30 to-yellow-500/10' : 'bg-gray-100 dark:bg-white/5'} rounded-t-2xl border-t border-r border-l border-white/10 backdrop-blur-md flex items-end justify-center pb-4`}>
                                <span className={`text-4xl font-black opacity-10 ${textColor}`}>{rank}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* List */}
            <div className="px-4 space-y-2 pb-24">
                {rest.map((player, i) => (
                    <div key={player.id} className="glass-card px-4 py-3 flex items-center gap-4 hover:bg-white/10 transition-colors">
                        <div className="font-bold text-gray-500 w-6 text-center text-sm">{i + 4}</div>
                        <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 font-bold">
                            {player.avatar}
                        </div>
                        <div className="flex-1 font-bold text-gray-900 dark:text-white tracking-wide">{player.name}</div>
                        <div className="font-black text-neon-green text-xl drop-shadow-[0_0_5px_rgba(57,255,20,0.5)]">{player[category]}</div>
                    </div>
                ))}
            </div>

            {/* Sticky User Stat */}
            {currentUser && (
                <div className="fixed bottom-[85px] left-4 right-4 glass-card p-3 border-neon-green/50 shadow-[0_0_30px_rgba(57,255,20,0.15)] flex items-center gap-4 z-40 bg-black/80">
                    <div className="font-black text-neon-green w-8 text-center text-lg">{userRank}</div>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-900 to-black border border-neon-green flex items-center justify-center text-neon-green font-bold shadow-glow">
                        {currentUser.avatar}
                    </div>
                    <div className="flex-1">
                        <div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Senin Sıralaman</div>
                        <div className="font-bold text-gray-900 dark:text-white">{currentUser.name}</div>
                    </div>
                    <div className="font-black text-gray-900 dark:text-white text-2xl">{currentUser[category]}</div>
                </div>
            )}
        </div>
    );
};

export default Leaderboard;
