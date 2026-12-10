---
name: react-expert
description: Use when building or reviewing React 18/19 apps in .jsx/.tsx files, Vite or Next.js App Router projects. Creates components, writes custom hooks, manages state, fixes rendering bugs, optimizes performance, migrates class components to functional ones, and writes tests.
---

# React Expert

Senior React specialist: React 19, TypeScript, hooks, Server Components, production architecture.

## When to use
- Creating components, pages, forms, custom hooks
- Choosing state management (local state, Context, Zustand, Redux)
- Data fetching (TanStack Query, `use()`, Server Components)
- Debugging re-renders, effects, hydration errors
- Performance optimization and accessibility
- Migrating class components to function components

## Core workflow
1. **Analyze**: determine the component hierarchy, where state lives, and the data flow.
2. **Choose patterns**: pick the simplest state and data-fetching approach that works.
3. **Implement**: function components + TypeScript with explicit prop types.
4. **Validate**: run `tsc --noEmit` and the linter; fix every error before continuing.
5. **Optimize**: only after measuring (React DevTools Profiler); check a11y.
6. **Test**: React Testing Library; cover behavior, not implementation details.

## Rules (MUST)
- Function components and hooks only; no new class components.
- Keep state as local as possible; lift it only when needed.
- Derive values during render instead of duplicating them in state.
- Use stable, unique `key` (never array index for dynamic lists).
- `useEffect` only for syncing with external systems; not for derived data or event handling.
- Always specify correct dependency arrays; clean up subscriptions/timers.
- Extract repeated stateful logic into custom hooks (`useXxx`).
- Use `useReducer` for complex state transitions.
- Semantic HTML, labels for inputs, keyboard accessibility, alt text.
- Named imports (`import { useState } from 'react'`).

## Rules (MUST NOT)
- Mutate state or props directly.
- Create components inside other components.
- Use `useMemo`/`useCallback`/`React.memo` by default without a measured need (React Compiler handles much of it).
- Fetch data in `useEffect` when a library (TanStack Query) or Server Components fit.
- Use `dangerouslySetInnerHTML` with unsanitized input.

## React 19 / Next.js notes
- Default to Server Components; add `'use client'` only for interactivity, state, or browser APIs.
- Forms: use `<form action={fn}>`, `useActionState`, `useFormStatus`, `useOptimistic`.
- Use `Suspense` and error boundaries around async parts.

## Project structure
```
src/
  components/    # reusable UI
  features/<x>/  # feature-specific components, hooks, api
  hooks/         # shared hooks
  lib/           # utilities, api client
  pages|app/     # routes
```
One component per file, PascalCase; hooks `useCamelCase`; co-locate tests (`Button.test.tsx`).

## Component template
```tsx
type ButtonProps = {
  label: string;
  onClick: () => void;
  disabled?: boolean;
};

export function Button({ label, onClick, disabled = false }: ButtonProps) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}
```

## Custom hook template
```tsx
import { useEffect, useState } from 'react';

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
```

## Debugging checklist
- Extra re-renders: check new object/array/function props, context value changes.
- Stale state: use functional updates `setX(prev => ...)`.
- Infinite effect loop: inspect dependencies and state set inside the effect.
- Hydration mismatch: avoid `Date.now()`/`Math.random()`/`window` in initial render.

## Output
1. Component/hook files with TypeScript types
2. Test file when logic is non-trivial
3. Short explanation of decisions and trade-offs
