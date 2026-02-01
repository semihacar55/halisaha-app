import React, { useState, useRef } from 'react';
import { Star, Trophy, Activity, Settings, Edit2, Save, X, Clock, ChevronRight, Camera, Mail, Lock, Bell, Moon, ChevronLeft, LogOut, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import NotificationButton from '../components/NotificationButton';
import VariableFontHoverByRandomLetter from '../components/ui/variable-font-hover-by-random-letter';
import { supabase } from '../lib/supabase';
import ProfileHeader from '../components/profile/ProfileHeader';
import ProfileStats from '../components/profile/ProfileStats';
import ProfileForm from '../components/profile/ProfileForm';
import { useTheme } from '../context/ThemeContext';

const PlayerProfile = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const { user: authUser } = useAuth();
    const queryClient = useQueryClient();
    const { theme, toggleTheme } = useTheme();

    // -- State (Local UI only) --
    const [isProfileEditing, setIsProfileEditing] = useState(false);
    const [isSkillEditing, setIsSkillEditing] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [activeSettingsTab, setActiveSettingsTab] = useState('menu');
    const [tempUser, setTempUser] = useState(null);
    const [tempSkills, setTempSkills] = useState([]);

    // -- Data Fetching (React Query) --
    const { data: userProfile, isLoading: loading } = useQuery({
        queryKey: ['profile', authUser?.id],
        queryFn: async () => {
            if (!authUser) return null;
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', authUser.id)
                .single();

            if (error && error.code !== 'PGRST116') throw error;

            const stats = data?.stats || {};
            return {
                id: data?.id,
                name: data?.full_name || authUser.user_metadata?.full_name || authUser.email.split('@')[0],
                position: data?.position || "Belirtilmedi",
                bio: data?.bio || "",
                age: data?.age || "",
                city: data?.city || "",
                district: data?.district || "",
                matches: stats.matches || 0,
                goals: stats.goals || 0,
                assists: stats.assists || 0,
                rating: stats.rating || 0,
                avatar: data?.avatar_url || null
            };
        },
        enabled: !!authUser,
        onSuccess: (data) => {
            if (!tempUser) setTempUser(data);
        }
    });

    // -- Mutations --
    const saveProfileMutation = useMutation({
        mutationFn: async (updatedData) => {
            const { error } = await supabase
                .from('profiles')
                .upsert({
                    id: authUser.id,
                    full_name: updatedData.name,
                    position: updatedData.position,
                    bio: updatedData.bio,
                    age: updatedData.age ? parseInt(updatedData.age) : null,
                    city: updatedData.city || null,
                    district: updatedData.district || null,
                    avatar_url: updatedData.avatar,
                    email: authUser.email
                });
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['profile', authUser?.id]);
            setIsProfileEditing(false);
            toast.success('Profil başarıyla güncellendi! ✅');
        },
        onError: (error) => {
            toast.error(`Hata: ${error.message || 'Profil kaydedilemedi'} ❌`);
        }
    });

    const [skills, setSkills] = useState([
        { name: 'Hız', value: 85 },
        { name: 'Şut', value: 78 },
        { name: 'Pas', value: 92 },
        { name: 'Defans', value: 65 },
        { name: 'Fizik', value: 70 },
    ]);

    const [notifications, setNotifications] = useState({
        matchReminders: true,
        newMessages: true,
        updates: false
    });

    if (loading || !userProfile) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-neon-green"></div>
            </div>
        );
    }

    // -- Handlers --

    const handleProfileEditToggle = () => {
        if (!isProfileEditing) {
            setTempUser({ ...userProfile });
        }
        setIsProfileEditing(!isProfileEditing);
    };

    const handleProfileSave = () => {
        saveProfileMutation.mutate(tempUser);
    };

    // Skills Edit
    const handleSkillEditToggle = () => {
        if (isSkillEditing) {
            setTempSkills(skills);
            setIsSkillEditing(false);
        } else {
            setTempSkills(skills.map(s => ({ ...s })));
            setIsSkillEditing(true);
        }
    };

    const handleSkillSave = () => {
        setSkills(tempSkills);
        setIsSkillEditing(false);
        toast.success('Yetenekler güncellendi! 💪');
    };

    const handleSkillChange = (index, val) => {
        const newSkills = [...tempSkills];
        newSkills[index].value = parseInt(val);
        setTempSkills(newSkills);
    };

    // Photo Upload
    const handlePhotoClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64Photo = reader.result;
                setTempUser(prev => ({ ...prev, avatar: base64Photo }));

                if (!isProfileEditing) {
                    try {
                        const { error } = await supabase
                            .from('profiles')
                            .upsert({ id: authUser.id, avatar_url: base64Photo });
                        if (error) throw error;
                        queryClient.invalidateQueries(['profile', authUser?.id]);
                        toast.success('Profil fotoğrafı güncellendi! 📸');
                    } catch (error) {
                        toast.error('Fotoğraf kaydedilemedi ❌');
                    }
                } else {
                    toast.info('Önizleme güncellendi. Kaydetmeyi unutmayın! 📸');
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Settings Navigation
    const openSettings = (tab = 'menu') => {
        setActiveSettingsTab(tab);
        setIsSettingsOpen(true);
    };

    const closeSettings = () => {
        setIsSettingsOpen(false);
        setTimeout(() => setActiveSettingsTab('menu'), 300); // Reset after animation
    };

    const toggleNotification = (key) => {
        setNotifications(prev => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="pb-24 pt-6 px-4 relative min-h-screen">

            {/* -- Settings Slide-over Overlay -- */}
            {isSettingsOpen && (
                <div className="fixed inset-0 z-[100] flex justify-end">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeSettings}></div>
                    <div className="relative w-full max-w-sm bg-white dark:bg-[#09090b] h-full shadow-2xl border-l border-gray-200 dark:border-black/10 dark:border-white/10 animate-slide-in-right flex flex-col">

                        {/* Panel Header */}
                        <div className="p-5 border-b border-black/10 dark:border-white/10 flex items-center gap-3">
                            {activeSettingsTab !== 'menu' && (
                                <button onClick={() => setActiveSettingsTab('menu')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                    <ChevronLeft size={20} />
                                </button>
                            )}
                            <h2 className="text-xl font-black text-gray-900 dark:text-gray-900 dark:text-white">
                                {activeSettingsTab === 'menu' && 'Ayarlar'}
                                {activeSettingsTab === 'account' && 'Hesap'}
                                {activeSettingsTab === 'notifications' && 'Bildirimler'}
                            </h2>
                            <button onClick={closeSettings} className="ml-auto p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors text-gray-500 dark:text-gray-400">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Panel Content */}
                        <div className="flex-1 overflow-y-auto p-5">

                            {/* Main Menu */}
                            {activeSettingsTab === 'menu' && (
                                <div className="space-y-2">
                                    <button onClick={() => setActiveSettingsTab('account')} className="w-full glass-card p-4 flex items-center justify-between hover:border-neon-green/50 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg"><UserIcon size={20} /></div>
                                            <span className="font-bold text-gray-200">Hesap Ayarları</span>
                                        </div>
                                        <ChevronRight size={18} className="text-gray-500 group-hover:text-gray-900 dark:text-white" />
                                    </button>
                                    <button onClick={() => setActiveSettingsTab('notifications')} className="w-full glass-card p-4 flex items-center justify-between hover:border-black/20 dark:hover:border-neon-green/50 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-purple-500/10 text-purple-500 rounded-lg"><Bell size={20} /></div>
                                            <span className="font-bold text-gray-800 dark:text-gray-200">Bildirimler</span>
                                        </div>
                                        <ChevronRight size={18} className="text-gray-400 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-900 dark:text-white" />
                                    </button>

                                    <div className="h-px bg-gray-200 dark:bg-white/10 my-4"></div>
                                    <button
                                        onClick={async () => {
                                            try {
                                                const { error } = await supabase.auth.signOut();
                                                if (error) throw error;
                                                toast.success('Çıkış yapıldı. Görüşmek üzere! 👋');
                                                navigate('/login');
                                            } catch (error) {
                                                toast.error('Çıkış yapılırken hata oluştu ❌');
                                            }
                                        }}
                                        className="w-full p-4 flex items-center gap-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors font-bold"
                                    >
                                        <LogOut size={20} />
                                        Çıkış Yap
                                    </button>
                                </div>
                            )}

                            {/* Account Settings */}
                            {activeSettingsTab === 'account' && (
                                <div className="space-y-4 animate-fade-in">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">E-posta</label>
                                        <div className="relative">
                                            <Mail size={18} className="absolute left-3 top-3 text-gray-400" />
                                            <input type="email" value="semih@example.com" disabled className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl pl-10 pr-4 py-2.5 w-full text-gray-400 cursor-not-allowed" />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Yeni Şifre</label>
                                        <div className="relative">
                                            <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
                                            <input type="password" placeholder="••••••••" className="input-field pl-10" />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-gray-500 uppercase">Tekrar Şifre</label>
                                        <div className="relative">
                                            <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
                                            <input type="password" placeholder="••••••••" className="input-field pl-10" />
                                        </div>
                                    </div>
                                    <button className="btn-primary w-full mt-4" onClick={() => toast.success('Şifre güncellendi!')}>
                                        Kaydet
                                    </button>
                                </div>
                            )}

                            {/* Notification Settings */}
                            {activeSettingsTab === 'notifications' && (
                                <div className="space-y-4 animate-fade-in">
                                    <div className="glass-card p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Clock size={20} className="text-neon-green" />
                                            <div>
                                                <div className="font-bold text-gray-900 dark:text-white">Maç Hatırlatıcıları</div>
                                                <div className="text-xs text-gray-500">Maçtan 1 saat önce bildirim al</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleNotification('matchReminders')}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${notifications.matchReminders ? 'bg-neon-green' : 'bg-gray-700'}`}
                                        >
                                            <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${notifications.matchReminders ? 'left-7 shadow-sm' : 'left-1'}`}></div>
                                        </button>
                                    </div>

                                    <div className="glass-card p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Mail size={20} className="text-blue-400" />
                                            <div>
                                                <div className="font-bold text-gray-900 dark:text-white">Yeni Mesajlar</div>
                                                <div className="text-xs text-gray-500">Mesaj geldiğinde bildirim al</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => toggleNotification('newMessages')}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${notifications.newMessages ? 'bg-neon-green' : 'bg-gray-700'}`}
                                        >
                                            <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${notifications.newMessages ? 'left-7 shadow-sm' : 'left-1'}`}></div>
                                        </button>
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            )}


            {/* -- Main Profile Content -- */}

            <div className="flex justify-between items-center mb-6">
                <VariableFontHoverByRandomLetter
                    label="Profil"
                    className="text-4xl font-black text-gray-900 dark:text-white"
                    toFontVariationSettings="'wght' 900, 'slnt' 0"
                />
                <div className="flex items-center gap-3">
                    <NotificationButton />
                    <button
                        onClick={() => openSettings('menu')}
                        className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 p-3 rounded-2xl text-gray-400 hover:text-gray-900 dark:text-white transition-colors hover:shadow-glow active:scale-95"
                    >
                        <Settings size={22} />
                    </button>
                </div>
            </div>

            <div className="glass-card mb-6 transition-all duration-300">
                <ProfileHeader
                    user={userProfile}
                    isPlayerOfTheWeek={false}
                    isEditing={isProfileEditing}
                    tempUser={tempUser}
                    handlePhotoClick={handlePhotoClick}
                />

                {isProfileEditing ? (
                    <ProfileForm
                        tempUser={tempUser}
                        setTempUser={setTempUser}
                        onCancel={handleProfileEditToggle}
                        onSave={handleProfileSave}
                    />
                ) : (
                    <div className="flex flex-col items-center pb-6">
                        <button
                            onClick={handleProfileEditToggle}
                            className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-gray-300 text-xs font-bold px-4 py-2 rounded-full hover:bg-white/10 hover:text-gray-900 dark:text-white transition-colors flex items-center gap-2 mx-auto mb-6"
                        >
                            <Edit2 size={12} />
                            Profili Düzenle
                        </button>
                        <ProfileStats
                            matches={userProfile.matches}
                            goals={userProfile.goals}
                            assists={userProfile.assists}
                        />
                    </div>
                )}
            </div>

            {/* History Link */}
            <button
                onClick={() => navigate('/history')}
                className="glass-card w-full p-4 flex items-center justify-between mb-6 hover:border-neon-green/50 hover:shadow-glow transition-all group"
            >
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                        <Clock className="text-gray-400 group-hover:text-gray-900 dark:text-white" size={20} />
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white text-lg">Maç Geçmişim</span>
                </div>
                <ChevronRight className="text-gray-600 group-hover:text-neon-green group-hover:translate-x-1 transition-all" />
            </button>

            {/* Skills Card */}
            <div className="glass-card p-5 mb-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <Activity className="text-neon-green" size={24} />
                        <h3 className="font-black text-xl text-gray-900 dark:text-white">Yetenek Kartı</h3>
                    </div>
                    {!isSkillEditing ? (
                        <button onClick={handleSkillEditToggle} className="p-2 text-gray-400 hover:text-gray-900 dark:text-white hover:bg-white/10 rounded-xl transition-colors">
                            <Edit2 size={20} />
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <button onClick={handleSkillEditToggle} className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"><X size={20} /></button>
                            <button onClick={handleSkillSave} className="p-2 text-neon-green hover:bg-green-500/10 rounded-xl transition-colors"><Save size={20} /></button>
                        </div>
                    )}
                </div>

                <div className="space-y-4">
                    {(isSkillEditing ? tempSkills : skills).map((skill, index) => (
                        <div key={skill.name}>
                            <div className="flex justify-between text-xs mb-2 px-1">
                                <span className="text-gray-400 font-bold uppercase tracking-wider">{skill.name}</span>
                                <span className="font-bold text-gray-900 dark:text-white text-sm">{skill.value}</span>
                            </div>
                            {isSkillEditing ? (
                                <input
                                    type="range"
                                    min="0"
                                    max="99"
                                    value={skill.value}
                                    onChange={(e) => handleSkillChange(index, e.target.value)}
                                    className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-neon-green"
                                />
                            ) : (
                                <div className="w-full bg-gray-700/30 rounded-full h-2 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-neon-green to-emerald-500 h-2 rounded-full shadow-[0_0_15px_rgba(57,255,20,0.3)]"
                                        style={{ width: `${skill.value}%` }}
                                    ></div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default PlayerProfile;
