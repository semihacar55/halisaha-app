import React, { useState } from 'react';
import { Shield, ChevronRight, MinusCircle, UserCheck, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import AddPlayerModal from '../components/AddPlayerModal';

const Team = () => {
    const [isManaging, setIsManaging] = useState(false);
    const [showAddPlayerModal, setShowAddPlayerModal] = useState(false);
    const [teamData, setTeamData] = useState({
        name: "Yıldızlar FC",
        established: 2023,
        captain: "Ahmet K.",
        rank: "İstanbul / 34. Sıra",
        stats: {
            played: 56,
            won: 40,
            drawn: 5,
            lost: 11
        },
        squad: [
            { id: 1, name: "Ahmet K.", position: "Forvet", role: "Kaptan" },
            { id: 2, name: "Mehmet Y.", position: "Kaleci", role: "Üye" },
            { id: 3, name: "Ali V.", position: "Orta Saha", role: "Üye" },
            { id: 4, name: "Can S.", position: "Defans", role: "Üye" },
            { id: 5, name: "Emre T.", position: "Orta Saha", role: "Üye" },
            { id: 6, name: "Burak Z.", position: "Defans", role: "Üye" },
            { id: 7, name: "Semih Y.", position: "Kaleci", role: "Üye" }, // Guest/User
        ]
    });

    const handleAddPlayer = (player) => {
        const newMember = {
            id: player.id,
            name: player.full_name,
            position: player.position || 'Mevki Yok',
            role: 'Üye'
        };

        setTeamData(prev => ({
            ...prev,
            squad: [...prev.squad, newMember]
        }));

        toast.success(`${player.full_name} takıma eklendi! ⚽`);
    };

    const currentTeamIds = teamData.squad.map(p => p.id);

    return (
        <div className="pb-28 pt-6 px-4">
            {/* Team Header Card */}
            <div className="relative rounded-3xl p-8 text-center mb-8 overflow-hidden group">
                {/* Background Glows */}
                <div className="absolute inset-0 bg-gradient-to-b from-green-900/20 to-black border border-white/10 rounded-3xl backdrop-blur-xl z-0"></div>
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-neon-green/10 to-transparent z-0 opacity-50"></div>

                {/* Content */}
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-28 h-28 mb-4 rounded-full bg-gradient-to-br from-gray-800 to-black border-4 border-neon-green/30 flex items-center justify-center shadow-[0_0_30px_rgba(57,255,20,0.2)] group-hover:scale-105 transition-transform duration-500">
                        <Shield size={56} className="text-neon-green drop-shadow-md" />
                    </div>
                    <h1 className="text-3xl font-black tracking-wide text-white mb-1 drop-shadow-lg">{teamData.name}</h1>
                    <p className="text-sm font-bold text-gray-400 bg-black/40 px-3 py-1 rounded-full border border-white/5 backdrop-blur-sm">Est. {teamData.established} • {teamData.rank}</p>
                </div>
            </div>

            {/* Team Stats */}
            <div className="grid grid-cols-4 gap-3 mb-8 text-center">
                <div className="glass-card py-3 flex flex-col items-center justify-center border-green-500/20 bg-green-500/5">
                    <div className="text-green-400 font-black text-2xl drop-shadow-sm">{teamData.stats.won}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Gal</div>
                </div>
                <div className="glass-card py-3 flex flex-col items-center justify-center">
                    <div className="text-gray-300 font-black text-2xl">{teamData.stats.drawn}</div>
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Ber</div>
                </div>
                <div className="glass-card py-3 flex flex-col items-center justify-center border-red-500/20 bg-red-500/5">
                    <div className="text-red-400 font-black text-2xl drop-shadow-sm">{teamData.stats.lost}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mağ</div>
                </div>
                <div className="glass-card py-3 flex flex-col items-center justify-center bg-white/5">
                    <div className="text-white font-black text-2xl">{teamData.stats.played}</div>
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Toplam</div>
                </div>
            </div>

            {/* Squad List */}
            <div className="flex justify-between items-center mb-4 px-1">
                <h3 className="font-black text-xl text-white">Takım Kadrosu <span className="text-gray-500 text-lg">({teamData.squad.length})</span></h3>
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
                {teamData.squad.map((player, index) => (
                    <div key={player.id} className={`p-4 flex items-center justify-between hover:bg-white/5 transition-colors cursor-pointer group ${index !== teamData.squad.length - 1 ? 'border-b border-white/5' : ''}`}>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-600 font-mono font-bold text-sm w-4">{index + 1}</span>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 border border-white/10 flex items-center justify-center text-sm font-black text-gray-300 shadow-inner group-hover:border-neon-green/50 transition-colors">
                                {player.name.charAt(0)}
                            </div>
                            <div>
                                <div className="font-bold text-base text-white group-hover:text-neon-green transition-colors">{player.name}</div>
                                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{player.role}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            {isManaging ? (
                                <div className="flex gap-2">
                                    <button onClick={(e) => { e.stopPropagation(); toast.success(`${player.name} kaptan yapıldı! 👑`); }} className="text-yellow-400 hover:bg-yellow-400/10 p-1 rounded-full"><UserCheck size={18} /></button>
                                    <button onClick={(e) => { e.stopPropagation(); toast.info(`${player.name} takımdan çıkarıldı. ❌`); }} className="text-red-500 hover:bg-red-500/10 p-1 rounded-full"><MinusCircle size={18} /></button>
                                </div>
                            ) : (
                                <>
                                    <span className="text-xs font-black text-neon-green bg-black/50 px-2.5 py-1.5 rounded-lg border border-white/5 shadow-sm min-w-[30px] text-center">{player.position}</span>
                                    <ChevronRight size={18} className="text-gray-600 group-hover:text-white transition-colors" />
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Player Modal */}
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
