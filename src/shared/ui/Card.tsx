import { HTMLAttributes, ReactNode } from 'react';

interface CardContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function CardContainer({ children, padding = 'md', className = '', ...props }: CardContainerProps) {
  const paddingClasses = {
    none: '',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <div
      className={`card ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}