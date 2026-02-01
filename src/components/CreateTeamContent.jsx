import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

const CreateTeamContent = ({ onClose, onSuccess }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [teamName, setTeamName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!user) {
                throw new Error('Lütfen önce giriş yapın.');
            }

            if (!teamName.trim()) {
                throw new Error('Lütfen bir takım ismi girin.');
            }

            // 1. Create Team
            const { data: teamData, error: teamError } = await supabase
                .from('teams')
                .insert([{
                    name: teamName,
                    captain_id: user.id,
                    established_year: new Date().getFullYear()
                }])
                .select()
                .single();

            if (teamError) throw teamError;

            // 2. Add as Captain Member
            const { error: memberError } = await supabase
                .from('team_members')
                .insert([{
                    team_id: teamData.id,
                    user_id: user.id,
                    role: 'captain'
                }]);

            if (memberError) throw memberError;

            toast.success('Takım başarıyla oluşturuldu! 🛡️');
            onClose?.();
            onSuccess?.();
        } catch (error) {
            console.error('Error creating team:', error);
            toast.error(`Hata: ${error.message || 'Takım oluşturulamadı'} ❌`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm text-gray-400 mb-1 font-bold">Takım İsmi</label>
                <input
                    type="text"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="Örn: Efsaneler FC"
                    className="input-field"
                    required
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className={`w-full font-black py-4 rounded-xl mt-4 transform active:scale-95 transition-all ${loading
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-neon-green text-black hover:bg-[#32e010] shadow-[0_0_20px_rgba(57,255,20,0.4)]'
                    }`}
            >
                {loading ? 'OLUŞTURULUYOR...' : 'TAKIM OLUŞTUR'}
            </button>
        </form>
    );
};

export default CreateTeamContent;
