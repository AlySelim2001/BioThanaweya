import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SpatialHud } from '../components/SpatialHud';

interface SpatialHudScreenProps {
  onBack: () => void;
}

export const SpatialHudScreen: React.FC<SpatialHudScreenProps> = ({ onBack }) => {
  const { isRtl } = useLanguage();

  return (
    <div
      data-testid="screen-spatial-hud"
      aria-label="Interactive 3D Spatial HUD"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-10 space-y-6 animate-in fade-in duration-300"
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{ paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
        <button
          aria-label="Back"
          data-testid="nav-back"
          onClick={onBack}
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 hover:text-white transition min-h-[44px]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            Interactive 3D Spatial HUD
          </h1>
          <p className="text-xs text-slate-200">Glowing anatomical/systems dashboard with hotspots</p>
        </div>
      </div>

      <SpatialHud />
    </div>
  );
};

export default SpatialHudScreen;