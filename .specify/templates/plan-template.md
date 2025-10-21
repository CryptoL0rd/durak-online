# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: [e.g., Python 3.11, Swift 5.9, Rust 1.75 or NEEDS CLARIFICATION]  
**Primary Dependencies**: [e.g., FastAPI, UIKit, LLVM or NEEDS CLARIFICATION]  
**Storage**: [if applicable, e.g., PostgreSQL, CoreData, files or N/A]  
**Testing**: Browser-based performance testing with MCP DevTools - Performance thresholds: LCP ≤ 2.5s, CLS ≤ 0.1 (per constitution)
**Target Platform**: [e.g., Linux server, iOS 15+, WASM or NEEDS CLARIFICATION]
**Project Type**: [single/web/mobile - determines source structure]  
**Performance Goals**: [domain-specific, e.g., 1000 req/s, 10k lines/sec, 60 fps or NEEDS CLARIFICATION]  
**Constraints**: [domain-specific, e.g., <200ms p95, <100MB memory, offline-capable or NEEDS CLARIFICATION]  
**Scale/Scope**: [domain-specific, e.g., 10k users, 1M LOC, 50 screens or NEEDS CLARIFICATION]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Core Principles Alignment
- [ ] **TypeScript Strict Mode**: All code uses explicit typing (no `any` types)
- [ ] **ESLint + Prettier**: Code quality tools configured and enforced
- [ ] **Feature-Sliced Design**: Project structure follows FSD methodology
- [ ] **Testing Philosophy**: Browser-based performance testing with MCP DevTools (LCP ≤ 2.5s, CLS ≤ 0.1)
- [ ] **Design System**: CSS custom properties for consistent styling

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., src/pages, src/features, src/widgets). The delivered plan must
  not include Option labels.
-->

```
# [REMOVE IF UNUSED] Option 1: Feature-Sliced Design (DEFAULT for TypeScript/React projects)
src/
├── app/                    # Application configuration and setup
│   ├── providers/         # App-wide providers (theme, router, etc.)
│   ├── styles/            # Global styles and design tokens
│   └── main.tsx           # Application entry point
├── pages/                 # Page-level components (routing)
│   ├── [page-name]/
│   └── index.ts
├── widgets/               # Complex composite UI components
│   ├── [widget-name]/
│   └── index.ts
├── features/              # Feature-specific logic and components
│   ├── [feature-name]/
│   │   ├── ui/           # Feature UI components
│   │   ├── lib/          # Business logic
│   │   └── index.ts
│   └── index.ts
├── entities/              # Business entities and types
│   ├── [entity-name]/
│   │   ├── lib/          # Entity logic and types
│   │   ├── ui/           # Entity UI components (if needed)
│   │   └── index.ts
│   └── index.ts
└── shared/                # Shared utilities and configurations
    ├── api/              # API clients and configurations
    ├── lib/              # Shared business logic
    ├── ui/               # Shared UI components
    └── types/            # Shared TypeScript types

# [REMOVE IF UNUSED] Option 2: Monorepo structure
apps/
├── [app-name]/
│   └── src/ [Feature-Sliced Design structure as above]
└── [app-name]/
    └── src/ [Feature-Sliced Design structure as above]

packages/
└── shared/
    └── src/ [shared utilities, types, and configurations]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |

