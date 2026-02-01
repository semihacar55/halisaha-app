import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { toast } from 'sonner';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';
import { TURKEY_CITIES, POSITIONS } from '../constants/locations';

const Login = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        fullName: '',
        age: '',
        position: '',
        city: '',
        district: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isLogin) {
                // Sign In
                const { error } = await supabase.auth.signInWithPassword({
                    email: formData.email.trim(),
                    password: formData.password.trim(),
                });
                if (error) throw error;
                toast.success('Giriş başarılı! Yönlendiriliyorsunuz... ✨');
                setTimeout(() => navigate('/'), 500);
            } else {
                // Validation
                if (!formData.age || !formData.position || !formData.city || !formData.district) {
                    throw new Error('Lütfen tüm zorunlu alanları (Yaş, Mevki, Konum) doldurun.');
                }

                // Sign Up
                const { error } = await supabase.auth.signUp({
                    email: formData.email,
                    password: formData.password,
                    options: {
                        data: {
                            full_name: formData.fullName,
                            age: parseInt(formData.age),
                            position: formData.position,
                            city: formData.city,
                            district: formData.district,
                            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.fullName}`
                        }
                    }
                });
                if (error) throw error;
                toast.success('Kayıt başarılı! Lütfen email adresinizi doğrulayın. 📧');
                setIsLogin(true);
            }
        } catch (error) {
            console.error('Auth error:', error);
            toast.error(`Hata: ${error.message || 'Bir sorun oluştu'} ❌`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#09090b]">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-neon-green/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }}></div>
            </div>

            <div className="w-full max-w-md z-10">
                <div className="text-center mb-10">
                    <VariableFontHoverByRandomLetter
                        label="MAÇ BUL"
                        className="text-6xl font-black text-white italic tracking-tighter cursor-default block mb-2"
                        toFontVariationSettings="'wght' 900, 'slnt' 0"
                    />
                    <p className="text-gray-400 font-bold">Sahalar seni bekliyor.</p>
                </div>

                <div className="glass-card p-8 border border-white/10 shadow-2xl">
                    <h2 className="text-2xl font-black text-white mb-6 text-center">
                        {isLogin ? 'Giriş Yap' : 'Hesap Oluştur'}
                    </h2>

                    <form onSubmit={handleAuth} className="space-y-4">
                        {!isLogin && (
                            <>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-gray-500 uppercase ml-1">Ad Soyad</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        className="input-field"
                                        placeholder="Ad Soyad"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Yaş</label>
                                        <input
                                            type="number"
                                            name="age"
                                            value={formData.age}
                                            onChange={handleChange}
                                            className="input-field"
                                            placeholder="Yaş"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Mevki</label>
                                        <select
                                            name="position"
                                            value={formData.position}
                                            onChange={handleChange}
                                            className="input-field appearance-none"
                                            required
                                        >
                                            <option value="">Mevki Seç</option>
                                            {POSITIONS.map(pos => <option key={pos} value={pos}>{pos}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">Şehir</label>
                                        <select
                                            name="city"
                                            value={formData.city}
                                            onChange={(e) => setFormData({ ...formData, city: e.target.value, district: '' })}
                                            className="input-field appearance-none"
                                            required
                                        >
                                            <option value="">Şehir</option>
                                            {Object.keys(TURKEY_CITIES).map(city => <option key={city} value={city}>{city}</option>)}
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase ml-1">İlçe</label>
                                        <select
                                            name="district"
                                            value={formData.district}
                                            onChange={handleChange}
                                            className="input-field appearance-none"
                                            disabled={!formData.city}
                                            required
                                        >
                                            <option value="">İlçe</option>
                                            {formData.city && TURKEY_CITIES[formData.city]?.map(dist => <option key={dist} value={dist}>{dist}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase ml-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="input-field"
                                placeholder="ornek@email.com"
                                required
                            />
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase ml-1">Şifre</label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="input-field"
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 mt-4 font-black rounded-xl transition-all active:scale-95 ${loading
                                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                : 'bg-neon-green text-black hover:bg-[#32e010] shadow-[0_0_20px_rgba(57,255,20,0.3)]'
                                }`}
                        >
                            {loading ? 'İşleniyor...' : (isLogin ? 'GİRİŞ YAP' : 'KAYIT OL')}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-gray-400 text-sm">
                            {isLogin ? "Hesabın yok mu?" : "Zaten hesabın var mı?"}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="text-neon-green font-bold ml-2 hover:underline"
                            >
                                {isLogin ? "Kayıt Ol" : "Giriş Yap"}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
