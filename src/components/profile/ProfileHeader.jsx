import React from 'react';
import { Camera, Trophy, Star } from 'lucide-react';

const ProfileHeader = ({ user, isPlayerOfTheWeek, isProfileEditing, tempUser, setTempUser, handlePhotoClick, isEditing }) => {
    return (
        <div className={`glass-card p-6 relative overflow-hidden mb-6 transition-all duration-500 ${isPlayerOfTheWeek ? 'border-neon-green/30 shadow-[0_0_50px_rgba(57,255,20,0.15)]' : ''}`}>
            {/* Background Decor */}
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
                <Star size={150} className="text-white fill-white" />
            </div>

            <div className="flex flex-col items-center justify-center text-center relative z-10">
                {/* Avatar with Camera Overlay */}
                <div className="relative mb-4 group">
                    <div className={`w-28 h-28 rounded-full overflow-hidden border-4 shadow-2xl ${isPlayerOfTheWeek ? 'border-neon-green' : 'border-white/10'} bg-gray-800`}>
                        {(isEditing ? tempUser.avatar : user.avatar) ? (
                            <img src={isEditing ? tempUser.avatar : user.avatar} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-700 to-gray-900">
                                <span className="text-3xl font-black text-white/20">AVATAR</span>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handlePhotoClick}
                        className="absolute bottom-0 right-0 bg-neon-green text-black p-2 rounded-full shadow-lg hover:scale-110 transition-transform cursor-pointer"
                    >
                        <Camera size={16} />
                    </button>
                </div>

                {!isEditing && (
                    <>
                        <h2 className="text-2xl font-black text-white flex items-center gap-2">
                            {user.name}
                            {isPlayerOfTheWeek && <Trophy size={18} className="text-yellow-400 drop-shadow-md" />}
                        </h2>
                        <div className="text-neon-green font-bold text-sm tracking-widest uppercase mb-1">
                            {user.position} {user.age && `• ${user.age} Yaş`}
                        </div>
                        {user.city && (
                            <div className="text-gray-500 text-[10px] font-bold uppercase tracking-wider mb-2">
                                {user.city} {user.district && `/ ${user.district}`}
                            </div>
                        )}
                        <p className="text-gray-400 text-sm max-w-[250px] mx-auto mb-4">{user.bio}</p>
                    </>
                )}
            </div>
        </div>
    );
};

export default ProfileHeader;
