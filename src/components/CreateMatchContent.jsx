import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { TURKEY_CITIES } from '../constants/locations';

const CreateMatchContent = ({ onClose, onSuccess }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        city: '',
        district: '',
        location: '',
        date: '',
        time: '',
        max_players: 14,
        current_players: 0
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        // Reset district when city changes
        if (name === 'city') {
            setFormData({ ...formData, city: value, district: '' });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!user) {
                throw new Error('Lütfen önce giriş yapın veya profilinizi güncelleyin.');
            }

            if (parseInt(formData.current_players) > parseInt(formData.max_players)) {
                throw new Error('Hazır oyuncu sayısı toplam kontenjandan fazla olamaz.');
            }

            const { error } = await supabase
                .from('matches')
                .insert([{
                    title: formData.title,
                    city: formData.city,
                    district: formData.district,
                    location: formData.location,
                    date: formData.date,
                    time: formData.time,
                    max_players: parseInt(formData.max_players),
                    current_players: parseInt(formData.current_players),
                    created_by: user?.id,
                    status: 'open'
                }]);

            if (error) throw error;

            toast.success('Maç başarıyla oluşturuldu! ⚽');
            onClose?.();
            onSuccess?.(); // Refresh the match list
        } catch (error) {
            console.error('Error creating match:', error);
            console.dir(error);
            toast.error(`Hata (${error.code || 'ERR'}): ${error.message || 'Maç oluşturulamadı'} ❌`);
        } finally {
            setLoading(false);
        }
    };

    // Get available districts for selected city
    const availableDistricts = formData.city ? TURKEY_CITIES[formData.city] || [] : [];

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm text-gray-400 mb-1 font-bold">Maç Başlığı</label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Örn: Akşam 7v7"
                    className="input-field"
                    required
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-sm text-gray-400 mb-1 font-bold">Şehir</label>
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
                    <label className="block text-sm text-gray-400 mb-1 font-bold">İlçe</label>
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
                <label className="block text-sm text-gray-400 mb-1 font-bold">Konum (Saha Adı)</label>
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

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-sm text-gray-400 mb-1 font-bold">Tarih</label>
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
                    <label className="block text-sm text-gray-400 mb-1 font-bold">Saat</label>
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

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="block text-sm text-gray-400 mb-1 font-bold">Hazır Oyuncu</label>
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
                    <label className="block text-sm text-gray-400 mb-1 font-bold">Toplam Kontenjan</label>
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

            <button
                type="submit"
                disabled={loading}
                className={`w-full font-black py-4 rounded-xl mt-4 transform active:scale-95 transition-all ${loading
                    ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                    : 'bg-neon-green text-black hover:bg-[#32e010] shadow-[0_0_20px_rgba(57,255,20,0.4)]'
                    }`}
            >
                {loading ? 'OLUŞTURULUYOR...' : 'MAÇ OLUŞTUR'}
            </button>
        </form>
    );
};

export default CreateMatchContent;
