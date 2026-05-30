import React from 'react';
import { User } from 'lucide-react';

interface AvatarProps {
  src?: string | null;
  fallback?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline' | 'idle' | 'dnd';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  fallback,
  size = 'md',
  status,
  className = '',
}) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'sm': return 'w-8 h-8 text-xs';
      case 'lg': return 'w-14 h-14 text-lg';
      case 'xl': return 'w-24 h-24 text-2xl';
      case 'md':
      default: return 'w-10 h-10 text-sm';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'online': return 'bg-[#00FF88] shadow-[0_0_8px_rgba(0,255,136,0.6)]';
      case 'idle': return 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)]';
      case 'dnd': return 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]';
      case 'offline': return 'bg-gray-500';
      default: return '';
    }
  };

  const getStatusSize = () => {
    switch (size) {
      case 'sm': return 'w-2.5 h-2.5 right-0 -bottom-0.5 border-2';
      case 'lg': return 'w-4 h-4 right-0.5 bottom-0.5 border-2';
      case 'xl': return 'w-6 h-6 right-1.5 bottom-1.5 border-4';
      case 'md':
      default: return 'w-3 h-3 right-0 -bottom-0 border-2';
    }
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <div className={`
        ${getSizeStyles()} 
        rounded-full bg-gradient-to-tr from-[#4D7CFF] to-[#7A5CFF] p-[2px] 
        shadow-[0_4px_10px_rgba(0,0,0,0.2)]
      `}>
        <div className="w-full h-full bg-white/5 backdrop-blur-md border border-white/10 rounded-full overflow-hidden flex items-center justify-center text-white font-bold">
          {src ? (
            <img src={src} alt="Avatar" className="w-full h-full object-cover" />
          ) : fallback ? (
            fallback.substring(0, 2).toUpperCase()
          ) : (
            <User size={size === 'sm' ? 14 : size === 'lg' ? 24 : size === 'xl' ? 40 : 18} className="text-white/70" />
          )}
        </div>
      </div>
      
      {status && (
        <span className={`
          absolute rounded-full border-[#11182E]
          ${getStatusColor()} 
          ${getStatusSize()}
        `} />
      )}
    </div>
  );
};

export default Avatar;
