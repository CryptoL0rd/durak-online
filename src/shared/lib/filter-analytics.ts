/**
 * Filter analytics and usage tracking
 * Tracks user behavior, popular filters, and search patterns
 */

import React from 'react';
import {
  LobbyFilterCriteria,
  FilterAnalytics,
  FilterPreset
} from '../../entities/lobby/lib/filter-types';

// Analytics event types
export type AnalyticsEventType =
  | 'filter_applied'
  | 'filter_cleared'
  | 'preset_used'
  | 'search_performed'
  | 'pagination_used'
  | 'sort_changed'
  | 'no_results'
  | 'result_clicked';

// Analytics event data
export interface AnalyticsEvent {
  type: AnalyticsEventType;
  timestamp: Date;
  sessionId: string;
  userId?: string;
  data: Record<string, any>;
}

// Filter usage statistics
export interface FilterUsageStats {
  totalSearches: number;
  uniqueUsers: number;
  averageFiltersPerSearch: number;
  popularFilters: Array<{
    filterType: string;
    usageCount: number;
    averageResults: number;
  }>;
  noResultsQueries: Array<{
    criteria: LobbyFilterCriteria;
    count: number;
    suggestions?: string[];
  }>;
  searchTrends: Array<{
    timeWindow: string;
    searchCount: number;
    popularTerms: string[];
  }>;
  performanceMetrics: {
    averageResponseTime: number;
    errorRate: number;
    cacheHitRate: number;
  };
}

// Analytics tracker class
export class FilterAnalyticsTracker {
  private events: AnalyticsEvent[] = [];
  private sessionId: string;
  private maxEvents = 1000;
  private flushInterval: number;

  constructor(options: { flushInterval?: number } = {}) {
    this.sessionId = this.generateSessionId();
    this.flushInterval = options.flushInterval || 30000; // 30 seconds
    this.startPeriodicFlush();
  }

  /**
   * Track a filter event
   */
  trackEvent(type: AnalyticsEventType, data: Record<string, any> = {}, userId?: string): void {
    const event: AnalyticsEvent = {
      type,
      timestamp: new Date(),
      sessionId: this.sessionId,
      userId,
      data,
    };

    this.events.push(event);

    // Keep only recent events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    // Persist to storage for offline analytics
    this.persistEvent(event);

    // Send to analytics service if online
    this.sendToAnalyticsService(event).catch(error => {
      console.warn('Failed to send analytics event:', error);
    });
  }

  /**
   * Track filter application
   */
  trackFilterApplied(criteria: LobbyFilterCriteria, userId?: string): void {
    const complexity = this.calculateFilterComplexity(criteria);
    const filterTypes = this.extractFilterTypes(criteria);

    this.trackEvent('filter_applied', {
      complexity,
      filterTypes,
      filterCount: filterTypes.length,
    }, userId);
  }

  /**
   * Track preset usage
   */
  trackPresetUsed(preset: FilterPreset, userId?: string): void {
    this.trackEvent('preset_used', {
      presetId: preset.id,
      presetName: preset.name,
      presetType: preset.isDefault ? 'default' : 'user',
    }, userId);
  }

  /**
   * Track search with no results
   */
  trackNoResults(criteria: LobbyFilterCriteria, userId?: string): void {
    this.trackEvent('no_results', {
      criteria: this.sanitizeCriteria(criteria),
      suggestions: this.generateSuggestions(criteria),
    }, userId);
  }

  /**
   * Track result interaction
   */
  trackResultClicked(lobbyId: string, position: number, criteria: LobbyFilterCriteria, userId?: string): void {
    this.trackEvent('result_clicked', {
      lobbyId,
      position,
      criteria: this.sanitizeCriteria(criteria),
    }, userId);
  }

  /**
   * Track pagination usage
   */
  trackPaginationUsed(page: number, totalPages: number, userId?: string): void {
    this.trackEvent('pagination_used', {
      page,
      totalPages,
      direction: page > 1 ? 'next' : 'previous',
    }, userId);
  }

  /**
   * Track sorting changes
   */
  trackSortChanged(sortBy: string, sortOrder: string, userId?: string): void {
    this.trackEvent('sort_changed', {
      sortBy,
      sortOrder,
    }, userId);
  }

  /**
   * Get analytics summary
   */
  getAnalyticsSummary(): FilterUsageStats {
    const events = this.getRecentEvents();

    return {
      totalSearches: events.filter(e => e.type === 'filter_applied').length,
      uniqueUsers: new Set(events.map(e => e.userId).filter(Boolean)).size,
      averageFiltersPerSearch: this.calculateAverageFiltersPerSearch(events),
      popularFilters: this.getPopularFilters(events),
      noResultsQueries: this.getNoResultsQueries(events),
      searchTrends: this.getSearchTrends(events),
      performanceMetrics: this.getPerformanceMetrics(events),
    };
  }

  /**
   * Export analytics data
   */
  exportAnalytics(): {
    events: AnalyticsEvent[];
    summary: FilterUsageStats;
    sessionId: string;
  } {
    return {
      events: [...this.events],
      summary: this.getAnalyticsSummary(),
      sessionId: this.sessionId,
    };
  }

  /**
   * Clear analytics data
   */
  clearAnalytics(): void {
    this.events = [];
    localStorage.removeItem('lobby-filter-analytics');
  }

  // Private methods
  private generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private startPeriodicFlush(): void {
    setInterval(() => {
      this.flushEvents();
    }, this.flushInterval);
  }

  private flushEvents(): void {
    // Send batched events to analytics service
    if (this.events.length > 0) {
      this.sendBatchToAnalyticsService([...this.events]).catch(error => {
        console.warn('Failed to flush analytics events:', error);
      });
    }
  }

  private persistEvent(event: AnalyticsEvent): void {
    try {
      const stored = localStorage.getItem('lobby-filter-analytics');
      const events: AnalyticsEvent[] = stored ? JSON.parse(stored) : [];

      events.push(event);

      // Keep only last 1000 events in storage
      if (events.length > 1000) {
        events.splice(0, events.length - 1000);
      }

      localStorage.setItem('lobby-filter-analytics', JSON.stringify(events));
    } catch (error) {
      console.warn('Failed to persist analytics event:', error);
    }
  }

  private getRecentEvents(days = 7): AnalyticsEvent[] {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return this.events.filter(event => event.timestamp >= cutoff);
  }

  private calculateFilterComplexity(criteria: LobbyFilterCriteria): number {
    let complexity = 0;

    if (criteria.searchQuery) complexity += 1;
    if (criteria.status?.length) complexity += criteria.status.length * 0.5;
    if (criteria.minCapacity || criteria.maxCapacity) complexity += 1;
    if (criteria.minPlayers || criteria.maxPlayers) complexity += 1;
    if (criteria.isPrivate !== undefined) complexity += 0.5;
    if (criteria.gameSettings) complexity += 2;
    if (criteria.createdAfter || criteria.createdBefore) complexity += 1;
    if (criteria.createdBy) complexity += 0.5;

    return Math.min(complexity, 10);
  }

  private extractFilterTypes(criteria: LobbyFilterCriteria): string[] {
    const types: string[] = [];

    if (criteria.searchQuery) types.push('search');
    if (criteria.status?.length) types.push('status');
    if (criteria.minCapacity || criteria.maxCapacity) types.push('capacity');
    if (criteria.minPlayers || criteria.maxPlayers) types.push('players');
    if (criteria.isPrivate !== undefined) types.push('privacy');
    if (criteria.gameSettings) types.push('gameSettings');
    if (criteria.createdAfter || criteria.createdBefore) types.push('date');
    if (criteria.createdBy) types.push('creator');

    return types;
  }

  private sanitizeCriteria(criteria: LobbyFilterCriteria): Record<string, any> {
    // Remove sensitive data from criteria for analytics
    const sanitized = { ...criteria };
    delete sanitized.createdBy; // Remove user-specific data
    return sanitized;
  }

  private generateSuggestions(criteria: LobbyFilterCriteria): string[] {
    const suggestions: string[] = [];

    if (criteria.minCapacity && criteria.maxCapacity) {
      if (criteria.minCapacity > 2) {
        suggestions.push('Try lowering minimum capacity');
      }
      if (criteria.maxCapacity < 6) {
        suggestions.push('Try increasing maximum capacity');
      }
    }

    if (criteria.status?.length === 1 && criteria.status[0] === 'WAITING') {
      suggestions.push('Try including other game statuses');
    }

    if (criteria.isPrivate === true) {
      suggestions.push('Try including public lobbies');
    }

    return suggestions;
  }

  private calculateAverageFiltersPerSearch(events: AnalyticsEvent[]): number {
    const searchEvents = events.filter(e => e.type === 'filter_applied');
    if (searchEvents.length === 0) return 0;

    const totalFilters = searchEvents.reduce((sum, event) =>
      sum + (event.data.filterCount || 0), 0
    );

    return totalFilters / searchEvents.length;
  }

  private getPopularFilters(events: AnalyticsEvent[]): Array<{
    filterType: string;
    usageCount: number;
    averageResults: number;
  }> {
    const filterUsage = new Map<string, { count: number; totalResults: number }>();

    events.filter(e => e.type === 'filter_applied').forEach(event => {
      const filterTypes = event.data.filterTypes || [];

      filterTypes.forEach((type: string) => {
        const current = filterUsage.get(type) || { count: 0, totalResults: 0 };
        current.count++;
        current.totalResults += event.data.resultCount || 0;
        filterUsage.set(type, current);
      });
    });

    return Array.from(filterUsage.entries()).map(([filterType, data]) => ({
      filterType,
      usageCount: data.count,
      averageResults: data.totalResults / data.count,
    })).sort((a, b) => b.usageCount - a.usageCount);
  }

  private getNoResultsQueries(events: AnalyticsEvent[]): Array<{
    criteria: LobbyFilterCriteria;
    count: number;
    suggestions?: string[];
  }> {
    const noResultsEvents = events.filter(e => e.type === 'no_results');

    // Group by similar criteria
    const criteriaGroups = new Map<string, { events: AnalyticsEvent[]; suggestions: string[] }>();

    noResultsEvents.forEach(event => {
      const criteriaStr = JSON.stringify(event.data.criteria);

      if (!criteriaGroups.has(criteriaStr)) {
        criteriaGroups.set(criteriaStr, { events: [], suggestions: event.data.suggestions || [] });
      }

      criteriaGroups.get(criteriaStr)!.events.push(event);
    });

    return Array.from(criteriaGroups.entries()).map(([criteriaStr, group]) => ({
      criteria: JSON.parse(criteriaStr),
      count: group.events.length,
      suggestions: group.suggestions,
    })).sort((a, b) => b.count - a.count);
  }

  private getSearchTrends(events: AnalyticsEvent[]): Array<{
    timeWindow: string;
    searchCount: number;
    popularTerms: string[];
  }> {
    // Group events by hour
    const hourlyGroups = new Map<string, AnalyticsEvent[]>();

    events.filter(e => e.type === 'filter_applied').forEach(event => {
      const hour = event.timestamp.toISOString().slice(0, 13); // YYYY-MM-DDTHH

      if (!hourlyGroups.has(hour)) {
        hourlyGroups.set(hour, []);
      }

      hourlyGroups.get(hour)!.push(event);
    });

    return Array.from(hourlyGroups.entries()).map(([timeWindow, events]) => {
      const searchTerms = events
        .map(e => e.data.searchQuery)
        .filter(Boolean);

      const termCounts = new Map<string, number>();
      searchTerms.forEach(term => {
        termCounts.set(term, (termCounts.get(term) || 0) + 1);
      });

      const popularTerms = Array.from(termCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([term]) => term);

      return {
        timeWindow,
        searchCount: events.length,
        popularTerms,
      };
    }).sort((a, b) => b.searchCount - a.searchCount);
  }

  private getPerformanceMetrics(events: AnalyticsEvent[]): {
    averageResponseTime: number;
    errorRate: number;
    cacheHitRate: number;
  } {
    // This would need actual performance data from API calls
    // For now, return placeholder values
    return {
      averageResponseTime: 150, // milliseconds
      errorRate: 0.02, // 2%
      cacheHitRate: 0.85, // 85%
    };
  }

  private async sendToAnalyticsService(event: AnalyticsEvent): Promise<void> {
    // In a real implementation, this would send to an analytics service
    // For now, we'll just log it
    console.log('Analytics Event:', event);
  }

  private async sendBatchToAnalyticsService(events: AnalyticsEvent[]): Promise<void> {
    // Batch send events to analytics service
    console.log('Analytics Batch:', events.length, 'events');
  }
}

// Singleton instance
export const filterAnalytics = new FilterAnalyticsTracker();

/**
 * React hook for filter analytics
 */
export function useFilterAnalytics(userId?: string) {
  const trackFilterApplied = React.useCallback((criteria: LobbyFilterCriteria) => {
    filterAnalytics.trackFilterApplied(criteria, userId);
  }, [userId]);

  const trackPresetUsed = React.useCallback((preset: FilterPreset) => {
    filterAnalytics.trackPresetUsed(preset, userId);
  }, [userId]);

  const trackNoResults = React.useCallback((criteria: LobbyFilterCriteria) => {
    filterAnalytics.trackNoResults(criteria, userId);
  }, [userId]);

  const trackResultClicked = React.useCallback((lobbyId: string, position: number, criteria: LobbyFilterCriteria) => {
    filterAnalytics.trackResultClicked(lobbyId, position, criteria, userId);
  }, [userId]);

  const trackPaginationUsed = React.useCallback((page: number, totalPages: number) => {
    filterAnalytics.trackPaginationUsed(page, totalPages, userId);
  }, [userId]);

  const trackSortChanged = React.useCallback((sortBy: string, sortOrder: string) => {
    filterAnalytics.trackSortChanged(sortBy, sortOrder, userId);
  }, [userId]);

  const getAnalyticsSummary = React.useCallback(() => {
    return filterAnalytics.getAnalyticsSummary();
  }, []);

  return {
    trackFilterApplied,
    trackPresetUsed,
    trackNoResults,
    trackResultClicked,
    trackPaginationUsed,
    trackSortChanged,
    getAnalyticsSummary,
  };
}

/**
 * Analytics utility functions
 */
export const analyticsUtils = {
  /**
   * Generate analytics report
   */
  generateReport: (timeframe: 'day' | 'week' | 'month' = 'week'): FilterUsageStats => {
    return filterAnalytics.getAnalyticsSummary();
  },

  /**
   * Get filter effectiveness score
   */
  getFilterEffectiveness: (criteria: LobbyFilterCriteria, resultCount: number): number => {
    const complexity = filterAnalytics['calculateFilterComplexity'](criteria);
    const maxScore = 10;

    // Higher score for reasonable complexity and good result count
    const complexityScore = Math.max(0, maxScore - Math.abs(complexity - 3));
    const resultScore = Math.min(maxScore, resultCount * 2);

    return (complexityScore + resultScore) / 2;
  },

  /**
   * Get search quality indicators
   */
  getSearchQualityIndicators: (): {
    averageComplexity: number;
    successRate: number;
    popularPatterns: string[];
  } => {
    const summary = filterAnalytics.getAnalyticsSummary();

    return {
      averageComplexity: summary.averageFiltersPerSearch,
      successRate: 1 - (summary.noResultsQueries.length / Math.max(summary.totalSearches, 1)),
      popularPatterns: summary.popularFilters.slice(0, 5).map(f => f.filterType),
    };
  },

  /**
   * Export analytics for debugging
   */
  exportForDebug: () => {
    return filterAnalytics.exportAnalytics();
  },
};