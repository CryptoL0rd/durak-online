import React, { ReactNode } from 'react';
import './PageLayout.css';

interface PageLayoutProps {
  children: ReactNode;
  className?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  background?: 'default' | 'muted' | 'primary';
}

/**
 * Consistent page layout component for all application pages
 * Provides uniform spacing, max-widths, and background options
 */
export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  className = '',
  maxWidth = 'lg',
  padding = 'md',
  background = 'default',
}) => {
  const layoutClasses = [
    'page-layout',
    `page-layout--max-width-${maxWidth}`,
    `page-layout--padding-${padding}`,
    `page-layout--background-${background}`,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={layoutClasses}>
      <div className="page-layout__container">
        {children}
      </div>
    </div>
  );
};

/**
 * Page header component for consistent page titles and actions
 */
interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  actions,
  className = '',
}) => {
  return (
    <div className={`page-header ${className}`}>
      <div className="page-header__content">
        <div className="page-header__text">
          <h1 className="page-header__title">{title}</h1>
          {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
      </div>
    </div>
  );
};

/**
 * Page content wrapper for consistent content spacing
 */
interface PageContentProps {
  children: ReactNode;
  className?: string;
}

export const PageContent: React.FC<PageContentProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`page-content ${className}`}>
      {children}
    </div>
  );
};

/**
 * Page section component for organizing content into sections
 */
interface PageSectionProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  background?: 'default' | 'muted' | 'primary';
}

export const PageSection: React.FC<PageSectionProps> = ({
  children,
  className = '',
  size = 'md',
  background = 'default',
}) => {
  const sectionClasses = [
    'page-section',
    `page-section--size-${size}`,
    `page-section--background-${background}`,
    className,
  ].filter(Boolean).join(' ');

  return (
    <section className={sectionClasses}>
      {children}
    </section>
  );
};