import React from 'react';

interface SkeletonProps {
  variant?: 'text' | 'avatar' | 'card' | 'rectangular';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  width?: string | number;
  height?: string | number;
}

export function Skeleton({
  variant = 'text',
  size = 'md',
  className = '',
  width,
  height
}: SkeletonProps) {
  const baseClasses = `skeleton skeleton--${variant}`;

  const sizeClasses = variant === 'text'
    ? `skeleton--text skeleton--text--${size}`
    : '';

  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  return (
    <div
      className={`${baseClasses} ${sizeClasses} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

// Preset skeleton components
export function SkeletonText({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return <Skeleton variant="text" size={size} className={className} />;
}

export function SkeletonAvatar({ size = 40, className = '' }: { size?: number; className?: string }) {
  return <Skeleton variant="avatar" width={size} height={size} className={className} />;
}

export function SkeletonCard({ className = '' }: { className?: string }) {
  return <Skeleton variant="card" className={className} />;
}