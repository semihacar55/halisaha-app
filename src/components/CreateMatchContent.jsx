import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { TURKEY_CITIES } from '../constants/locations';
import Modal from './Modal';

const CreateMatchContent = ({ onClose, onSuccess }) => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('player'); // 'player' or 'opponent'

    const [formData, setFormData] = useState({
        title: '',
        city: '',
        district: '',
        location: '',
        date: '',
        time: '',
        max_players: 14,
        current_players: 0,
        team_id: ''
    });

    // Fetch user's teams for opponent search
    const { data: userTeams = [] } = useQuery({
        queryKey: ['user-teams', user?.id],
        queryFn: async () => {
            if (!user) return [];
            console.log('🔄 Fetching teams for user:', user.id);
            const { data, error } = await supabase
                .from('teams')
                .select('*')
                .eq('captain_id', user.id);
            if (error) {
                console.error('❌ Error fetching teams:', error);
                throw error;
            }
            console.log('✅ Teams fetched:', data);
            return data || [];
        },
        enabled: !!user
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('🚀 Submit triggered. Active Tab:', activeTab);
        console.log('📋 Form Data:', formData);

        setLoading(true);

        try {
            if (!user) {
                throw new Error('Lütfen önce giriş yapın veya profilinizi güncelleyin.');
            }

            if (activeTab === 'player' && parseInt(formData.current_players) > parseInt(formData.max_players)) {
                throw new Error('Hazır oyuncu sayısı toplam kontenjandan fazla olamaz.');
            }

            if (activeTab === 'opponent' && !formData.team_id) {
                throw new Error('Lütfen rakip arayan takımınızı seçin.');
            }

            const matchData = {
                title: formData.title,
                city: formData.city,
                district: formData.district,
                location: formData.location,
                date: formData.date,
                time: formData.time,
                max_players: activeTab === 'player' ? parseInt(formData.max_players) : 2,
                current_players: activeTab === 'player' ? parseInt(formData.current_players) : 1,
                created_by: user?.id,
                status: 'open',
                match_type: activeTab === 'player' ? 'player_search' : 'opponent_search',
                team_id: activeTab === 'opponent' ? formData.team_id : null
            };

            console.log('📡 Sending to Supabase:', matchData);

            const { data, error } = await supabase
                .from('matches')
                .insert([matchData])
                .select();

            if (error) {
                console.error('❌ Supabase Insert Error:', error);
                throw error;
            }

            console.log('✅ Match created successfully:', data);

            toast.success(activeTab === 'player' ? 'Maç ilanı başarıyla oluşturuldu! ⚽' : 'Rakip arama ilanı başarıyla oluşturuldu! 🔥');
            onClose?.();
            onSuccess?.();
        } catch (error) {
            console.error('Error creating match:', error);
            toast.error(`Hata: ${error.message || 'İşlem başarısız'} ❌`);
        } finally {
            setLoading(false);
        }
    };

    // Get available districts for selected city
    const availableDistricts = formData.city ? TURKEY_CITIES[formData.city] || [] : [];

    return (
        <div className="flex flex-col max-h-[75vh]">
            {/* Tabs */}
            <div className="flex p-1 bg-white/5 rounded-2xl border border-white/10 mb-6 shrink-0">
                <button
                    onClick={() => setActiveTab('player')}
                    className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${activeTab === 'player'
                        ? 'bg-neon-green text-black shadow-glow'
                        : 'text-gray-400 hover:text-white'
                        }`}
                >
                    OYUNCU BUL
                </button>
                <button
                    onClick={() => setActiveTab('opponent')}
                    className={`flex-1 py-3 rounded-xl text-sm font-black transition-all ${activeTab === 'opponent'
                        ? 'bg-neon-green text-black shadow-glow'
                        : 'text-gray-400 hover:text-white'
                        }`}
                >
                    RAKİP BUL
                </button>
            </div>

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar pb-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">İlan Başlığı</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder={activeTab === 'player' ? "Örn: Akşam 7v7" : "Örn: Dişli Rakip Aranıyor"}
                            className="input-field"
                            required
                        />
                    </div>

                    {activeTab === 'opponent' && (
                        <div>
                            <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Takımın</label>
                            {userTeams.length === 0 ? (
                                <div className="p-5 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-center animate-in fade-in slide-in-from-top-2 duration-300">
                                    <p className="text-sm text-orange-400 font-black mb-2 italic">Kaptanı olduğun bir takım bulunamadı!</p>
                                    <p className="text-[11px] text-gray-400 mb-4 font-bold leading-relaxed">Rakip aramak için önce Takım sayfasından bir takım oluşturmalısın.</p>
                                    <button
                                        type="button"
                                        onClick={() => { navigate('/team'); onClose(); }}
                                        className="w-full py-3 rounded-xl bg-orange-500 text-white font-black hover:bg-orange-600 transition-all shadow-lg active:scale-95"
                                    >
                                        TAKIM KURMAYA GİT
                                    </button>
                                </div>
                            ) : (
                                <select
                                    name="team_id"
                                    value={formData.team_id}
                                    onChange={handleChange}
                                    className="input-field"
                                    required
                                >
                                    <option value="">Takım Seçin</option>
                                    {userTeams.map(team => (
                                        <option key={team.id} value={team.id}>{team.name}</option>
                                    ))}
                                </select>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Şehir</label>
                            <select
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                className="input-field"
                                required
                            >
                                <option value="">Şehir Seçin</option>
                                {Object.keys(TURKEY_CITIES).map(city => (
                                    <option key={city} value={city}>{city}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">İlçe</label>
                            <select
                                name="district"
                                value={formData.district}
                                onChange={handleChange}
                                className="input-field"
                                required
                                disabled={!formData.city}
                            >
                                <option value="">İlçe Seçin</option>
                                {availableDistricts.map(district => (
                                    <option key={district} value={district}>{district}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Konum (Saha Adı)</label>
                        <input
                            type="text"
                            name="location"
                            value={formData.location}
                            onChange={handleChange}
                            placeholder="Halı Saha Adı veya Adres"
                            className="input-field"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Tarih</label>
                            <input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                className="input-field"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Saat</label>
                            <input
                                type="time"
                                name="time"
                                value={formData.time}
                                onChange={handleChange}
                                className="input-field"
                                required
                            />
                        </div>
                    </div>

                    {activeTab === 'player' && (
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Hazır Oyuncu</label>
                                <input
                                    type="number"
                                    name="current_players"
                                    value={formData.current_players}
                                    onChange={handleChange}
                                    min="0"
                                    max={formData.max_players}
                                    className="input-field"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-400 mb-2 font-bold uppercase tracking-wider">Toplam Kontenjan</label>
                                <input
                                    type="number"
                                    name="max_players"
                                    value={formData.max_players}
                                    onChange={handleChange}
                                    min="1"
                                    className="input-field"
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || (activeTab === 'opponent' && userTeams.length === 0)}
                        className={`w-full font-black py-4 rounded-xl mt-4 transform active:scale-95 transition-all ${loading || (activeTab === 'opponent' && userTeams.length === 0)
                            ? 'bg-gray-700 text-gray-400 cursor-not-allowed opacity-50'
                            : 'bg-neon-green text-black hover:bg-[#32e010] shadow-[0_0_20px_rgba(57,255,20,0.4)]'
                            }`}
                    >
                        {loading ? 'OLUŞTURULUYOR...' : (activeTab === 'player' ? 'İLAN OLUŞTUR' : 'RAKİP ARA')}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateMatchContent;


