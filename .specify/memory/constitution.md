<!--
SYNC IMPACT REPORT
==================

Version Change: 1.0.0 → 1.1.0 (MINOR bump - added MCP DevTools testing requirements)

Modified Principles:
- Principle IV: Testing Philosophy (updated from "No tests requirement" to include MCP DevTools with performance thresholds)

Added Sections: None

Removed Sections: None

Templates Updated:
- ✅ plan-template.md - Updated testing approach references
- ✅ spec-template.md - No changes needed
- ✅ tasks-template.md - Updated testing approach references
- ✅ specs/001-online-durak-lobby/plan.md - Updated to reflect new testing requirements
- ✅ specs/001-online-durak-lobby/tasks.md - Updated testing approach

Follow-up TODOs: None - All placeholders resolved
-->

# Durak Online Constitution

## Core Principles

### I. TypeScript Strict Mode
TypeScript без any - Strict TypeScript usage without any types. All variables, function parameters, and return types must be explicitly typed. No implicit any types allowed to ensure type safety and code reliability.

### II. Code Quality Tools
ESLint + Prettier - Mandatory use of ESLint for code linting and Prettier for code formatting. All code must pass ESLint rules and be formatted with Prettier before commits. Consistent code style and quality across the entire codebase.

### III. Feature-Sliced Architecture
Modular architecture approach - Implementation of Feature-Sliced Design methodology for project structure. Clear separation of concerns with features as the primary architectural unit, organized in layers (pages, widgets, features, entities, shared).

### IV. Testing Philosophy
Browser-based performance testing with MCP DevTools - Project maintains focus on manual testing and user acceptance testing while requiring automated browser checks through MCP Chrome DevTools integration. Performance thresholds: LCP ≤ 2.5s, CLS ≤ 0.1 (violations fail tasks). Before speckit.implement, connect DevTools MCP and run performance traces, console error checks, network assertions, and screenshots for key screens.

### V. Design System Consistency
Unified design tokens - Consistent design system using CSS custom properties (variables) for colors, typography, border radius, and shadows. Centralized design tokens ensure visual consistency across all components.

## User Experience Standards
Forms with inline validation and optimistic UI with rollback - All forms must implement real-time inline validation with immediate user feedback. Optimistic UI updates for better perceived performance, with proper rollback mechanisms on errors. Clear loading states and error handling throughout the application.

## [SECTION_3_NAME]
<!-- Example: Development Workflow, Review Process, Quality Gates, etc. -->

[SECTION_3_CONTENT]
<!-- Example: Code review requirements, testing gates, deployment approval process, etc. -->

## Governance
Constitution supersedes all other practices. All development decisions must align with the established principles. Amendments require explicit documentation and migration planning.

**Version**: 1.1.0 | **Ratified**: 2025-10-19 | **Last Amended**: 2025-10-20
