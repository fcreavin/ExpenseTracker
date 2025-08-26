# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Workflow
1. Before making any changes, create and checkout a feature branch named `feature-[brief-description]`
2. Write comprehensive tests for all new functionality
3. Compile code and run all tests before committing
4. Write detailed commit messages explaining the changes and rationale
5. Commit all changes to the feature branch

## Development Commands

- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Create production build
- `npm start` - Start production server
- `npm run lint` - Run ESLint for code quality checks

## Architecture Overview

This is a modern expense tracking web application built with:

**Core Stack:**
- Next.js 15 with App Router
- TypeScript for type safety
- Tailwind CSS for styling
- React Context for state management
- localStorage for data persistence

**Key Architecture Patterns:**

### State Management
- **ExpenseContext** (`src/contexts/ExpenseContext.tsx`) - Central state management using React Context
- Provides expense CRUD operations, filtering, and summary calculations
- Handles data persistence through the storage service
- Manages derived state like filtered expenses and summary statistics

### Data Layer
- **storageService** (`src/lib/storage.ts`) - localStorage abstraction for expense data
- **cloudExportService** (`src/lib/cloudExportService.ts`) - Mock cloud integration service for advanced export features
- **Types** (`src/types/index.ts`) - Comprehensive TypeScript definitions including cloud export system types

### Component Architecture
- **Layout Components**: `Layout.tsx`, `Navigation.tsx` for app structure
- **Feature Components**: `ExpenseForm.tsx`, `ExpenseList.tsx`, `ExpenseFilters.tsx` for core functionality
- **Dashboard Components**: `SummaryCards.tsx`, `CategoryChart.tsx`, `RecentExpenses.tsx` for analytics
- **Advanced Features**: `CloudExportDashboard.tsx` for modern SaaS-style export functionality

### Page Structure (App Router)
- `/` - Dashboard with expense summaries and charts
- `/add` - Add new expense form
- `/expenses` - Full expense list with filtering capabilities

### Key Features
- **Expense Categories**: Food, Transportation, Entertainment, Shopping, Bills, Other
- **Data Export**: CSV export functionality with advanced cloud export options
- **Filtering**: Search, category, and date range filters
- **Analytics**: Monthly summaries, category breakdowns, spending trends
- **Cloud Integration**: Mock integrations with Google Sheets, Dropbox, OneDrive, email
- **Share Features**: QR codes, shareable links with expiration and password protection
- **Scheduled Exports**: Recurring exports with customizable frequencies

## File Organization

The codebase follows Next.js App Router conventions with clean separation of concerns:

- `src/app/` - Next.js pages and layouts
- `src/components/` - Reusable React components
- `src/contexts/` - React Context providers
- `src/lib/` - Utility functions and services
- `src/types/` - TypeScript type definitions

## Import Patterns

Uses TypeScript path mapping with `@/*` pointing to `src/*`. Components import types from `@/types`, utilities from `@/lib`, and contexts from `@/contexts`.

## Data Model

**Expense Interface:**
- id, amount, description, category, date, createdAt, updatedAt
- Categories are strictly typed as union type

**Cloud Export System:**
- Supports multiple export templates (tax reports, monthly summaries, category analysis)
- Integration with various cloud services (Google Sheets, Dropbox, OneDrive, email)
- Scheduled export functionality with different frequencies
- Shareable links with QR codes and security options

## Development Notes

- Uses React hooks extensively for component logic
- Date handling with date-fns library
- Charts implemented with Recharts
- QR code generation for share functionality
- Mock cloud service implementations simulate real integrations
- All expense data persists in localStorage for demo purposes