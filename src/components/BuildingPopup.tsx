import React from "react";
import { InstagramUser, BuildingType } from "../types";
import { X, ExternalLink, Share2 } from "lucide-react";

interface PopupProps {
  building: InstagramUser & { type: BuildingType };
  onClose: () => void;
  onShare: () => void;
}

export const BuildingPopup: React.FC<PopupProps> = ({ building, onClose, onShare }) => {
  return (
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 w-full max-w-sm bg-bg-raised/95 backdrop-blur-md border-[3px] border-border p-5 text-warm shadow-2xl z-50 animate-in fade-in slide-in-from-bottom-4">
      <button 
        onClick={onClose}
        className="absolute top-3 right-3 p-1 hover:text-cream transition-colors"
      >
        <X size={16} />
      </button>

      <div className="flex items-center gap-4 mb-4">
        <img 
          src={building.profile_pic_url || `https://picsum.photos/seed/${building.username}/100/100`} 
          alt={building.username}
          className="w-14 h-14 border-2 border-border"
          referrerPolicy="no-referrer"
        />
        <div className="overflow-hidden">
          <h3 className="text-sm font-bold text-cream truncate">@{building.username}</h3>
          <p className="text-accent text-[10px] uppercase tracking-wider">{building.type}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5">
        <div className="text-center p-2 bg-bg border border-border">
          <p className="text-[8px] text-muted uppercase mb-1">Followers</p>
          <p className="text-xs text-cream">{(building.followers / 1000000).toFixed(1)}M</p>
        </div>
        <div className="text-center p-2 bg-bg border border-border">
          <p className="text-[8px] text-muted uppercase mb-1">Following</p>
          <p className="text-xs text-cream">{building.following}</p>
        </div>
        <div className="text-center p-2 bg-bg border border-border">
          <p className="text-[8px] text-muted uppercase mb-1">Posts</p>
          <p className="text-xs text-cream">{building.posts}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <button 
          onClick={() => window.open(`/u/${building.username}`, "_blank")}
          className="btn-press flex-1 flex items-center justify-center gap-2 bg-accent text-bg font-bold py-2 text-[10px]"
          style={{ boxShadow: '3px 3px 0px 0px var(--color-accent-dark)' }}
        >
          <ExternalLink size={14} />
          View Profile
        </button>
        <button 
          onClick={onShare}
          className="btn-press p-2 border-[3px] border-border bg-bg/50 hover:border-border-light transition-colors"
        >
          <Share2 size={16} />
        </button>
      </div>
    </div>
  );
};
