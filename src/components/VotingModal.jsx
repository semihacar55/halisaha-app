import React, { useState } from 'react';
import { Star, Trophy, Check, X, User } from 'lucide-react';
import Modal from './Modal';
import { toast } from 'sonner';

const VotingModal = ({ isOpen, onClose, matchTitle }) => {
    const [step, setStep] = useState('vote'); // 'vote' or 'results'
    const [selectedPlayer, setSelectedPlayer] = useState(null);

    // Mock Squad
    const players = [
        { id: 1, name: "Ahmet K.", position: "FV", avatar: "A" },
        { id: 2, name: "Mehmet Y.", position: "KL", avatar: "M" },
        { id: 3, name: "Ali V.", position: "OS", avatar: "A" },
        { id: 7, name: "Semih Y.", position: "KV", avatar: "S" }, // User
        { id: 4, name: "Can S.", position: "DF", avatar: "C" },
    ];

    const handleVote = (player) => {
        setSelectedPlayer(player);
    };

    const submitVote = () => {
        if (!selectedPlayer) return;

        // Logic to set winner
        if (selectedPlayer.id === 7) {
            localStorage.setItem('playerOfTheWeek', 'true');
        } else {
            localStorage.setItem('playerOfTheWeek', 'false');
        }

        toast.success(`${selectedPlayer.name} için oyunuz kaydedildi! ⭐`);
        setStep('results');
    };

    const handleClose = () => {
        setStep('vote');
        setSelectedPlayer(null);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title={step === 'vote' ? "Maçın Adamını Seç" : "Oylama Sonuçları"}>
            {step === 'vote' ? (
                <div className="space-y-4">
                    <p className="text-gray-400 text-sm mb-2">{matchTitle} maçının en iyi oyuncusu kimdi?</p>
                    <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {players.map((player) => (
                            <button
                                key={player.id}
                                onClick={() => handleVote(player)}
                                className={`w-full p-3 rounded-lg border flex items-center justify-between transition-all ${selectedPlayer?.id === player.id
                                    ? 'bg-neon-green/20 border-neon-green'
                                    : 'bg-dark-surface border-gray-700 hover:border-gray-500'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-bold text-white">
                                        {player.avatar}
                                    </div>
                                    <span className="text-white font-medium">{player.name}</span>
                                </div>
                                {selectedPlayer?.id === player.id && (
                                    <Star size={18} className="text-neon-green fill-neon-green" />
                                )}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={submitVote}
                        disabled={!selectedPlayer}
                        className="btn-primary w-full mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Oy Ver
                    </button>
                </div>
            ) : (
                <div className="text-center py-4">
                    <div className="w-20 h-20 bg-dark-surface rounded-full mx-auto mb-4 flex items-center justify-center border-2 border-neon-green animate-pulse-glow">
                        <Trophy size={40} className="text-yellow-400" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">Oylama Tamamlandı!</h3>
                    <p className="text-gray-400 text-sm mb-6">Sonuçlar analiz ediliyor...</p>

                    {/* Mock Result Bars */}
                    <div className="space-y-3 text-left">
                        {players.slice(0, 3).map((player, idx) => (
                            <div key={player.id}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-300">{player.name}</span>
                                    <span className="text-neon-green font-bold">
                                        {selectedPlayer?.id === player.id ? '5 Oy' : `${3 - idx} Oy`}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-800 rounded-full h-2">
                                    <div
                                        className="bg-neon-green h-2 rounded-full transition-all duration-1000"
                                        style={{ width: selectedPlayer?.id === player.id ? '80%' : `${(3 - idx) * 20}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button onClick={handleClose} className="btn-outline w-full mt-6">
                        Kapat
                    </button>
                </div>
            )}
        </Modal>
    );
};

export default VotingModal;
