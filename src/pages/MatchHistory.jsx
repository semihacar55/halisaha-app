import React, { useState } from 'react';
import { ArrowLeft, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import MatchCard from '../components/MatchCard';
import VotingModal from '../components/VotingModal';

const MatchHistory = () => {
    const navigate = useNavigate();
    const [isVotingModalOpen, setIsVotingModalOpen] = useState(false);
    const [selectedMatchForVote, setSelectedMatchForVote] = useState(null);

    const matches = [
        { id: 2, title: 'Geçmiş Maç', location: 'Kadıköy, Moda Sahil', date: 'Dün', time: '19:00', missing: 0, registered: 14, status: 'finished' },
        { id: 5, title: 'Hafta Sonu Maçı', location: 'Bostancı, Sahil', date: '20 Ekim', time: '10:00', missing: 0, registered: 14, status: 'finished' },
    ];

    const handleVoteClick = (match) => {
        setSelectedMatchForVote(match);
        setIsVotingModalOpen(true);
    };

    return (
        <div className="pb-20">
            <div className="flex items-center gap-3 mb-6">
                <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-900 dark:text-gray-100 dark:bg-white/5">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h2 className="text-2xl font-bold">Maç Geçmişim</h2>
                    <p className="text-gray-400 text-sm">Oynadığınız son maçlar</p>
                </div>
            </div>

            <div className="space-y-4">
                {matches.map(match => (
                    <MatchCard key={match.id} match={match} onVote={handleVoteClick} />
                ))}
            </div>

            {/* Voting Modal */}
            <VotingModal
                isOpen={isVotingModalOpen}
                onClose={() => setIsVotingModalOpen(false)}
                matchTitle={selectedMatchForVote?.title}
            />
        </div>
    );
};

export default MatchHistory;
