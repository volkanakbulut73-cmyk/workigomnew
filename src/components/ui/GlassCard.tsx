import React from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: 'default' | 'glow-blue' | 'glow-purple' | 'glow-green';
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  className = '', 
  variant = 'default',
  hoverEffect = false,
  ...props 
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'glow-blue':
        return 'shadow-[0_4px_20px_rgba(77,124,255,0.1)] border-[#4D7CFF]/20';
      case 'glow-purple':
        return 'shadow-[0_4px_20px_rgba(122,92,255,0.1)] border-[#7A5CFF]/20';
      case 'glow-green':
        return 'shadow-[0_4px_20px_rgba(0,255,136,0.1)] border-[#00FF88]/20';
      default:
        return 'border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.4)]';
    }
  };

  return (
    <div 
      className={`bg-white/5 backdrop-blur-md border border-white/10 shadow-[0_0_15px_rgba(77,124,255,0.15)] rounded-2xl ${getVariantStyles()} ${hoverEffect ? 'transition-all duration-300 hover:-translate-y-1 hover:bg-white/10 hover:shadow-[0_0_25px_rgba(77,124,255,0.3)] hover:border-white/20' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassCard;
