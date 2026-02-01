import React from 'react';

const Skeleton = ({ className }) => {
    return (
        <div className={`animate-pulse bg-white/5 rounded-xl ${className}`}></div>
    );
};

export const MatchSkeleton = () => (
    <div className="glass-card p-4 space-y-4">
        <Skeleton className="h-6 w-3/4" />
        <div className="flex justify-between items-center">
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-1/4" />
        </div>
        <Skeleton className="h-10 w-full rounded-xl" />
    </div>
);

export const ProfileSkeleton = () => (
    <div className="space-y-6">
        <div className="glass-card p-8 flex flex-col items-center space-y-4">
            <Skeleton className="w-28 h-28 rounded-full" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
            <div className="grid grid-cols-3 gap-4 w-full pt-6 border-t border-white/10">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
            </div>
        </div>
        <Skeleton className="h-16 w-full" />
        <div className="glass-card p-5 space-y-4">
            <Skeleton className="h-6 w-1/3 mb-4" />
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-4 w-full" />)}
        </div>
    </div>
);

export default Skeleton;
