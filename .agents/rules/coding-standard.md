---
trigger: always_on
---

# coding-standard.md

# SellSnap Coding Standards

Version: 1.0
Project: SellSnap
Purpose: Establish consistent coding, architecture, styling, accessibility, security, and AI-generated code standards across the project.

---

# Core Principles

Every piece of code must be:

- Readable
- Maintainable
- Reusable
- Predictable
- Type-safe
- Accessible
- Performance-focused

The project follows:

- Component-first architecture
- Design Token system
- Mobile-first responsive development
- Clean Architecture
- SOLID principles
- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple)
- YAGNI (You Aren't Gonna Need It)

---

# Language Standards

Frontend

- TypeScript only
- Strict Mode enabled
- No JavaScript files except configuration

Backend

- TypeScript only
- Use async/await
- Never use promise chains

---

# Folder Structure

Follow feature-based architecture.

Example

src/

    app/
    components/
    features/
    hooks/
    lib/
    services/
    store/
    styles/
    types/
    utils/

Do not place unrelated files together.

---

# Naming Conventions

Files

UserCard.tsx

ProductGrid.tsx

order.service.ts

auth.middleware.ts

Component Names

PascalCase

Example

UserProfile

ProductCard

Variables

camelCase

Example

userName

totalPrice

Functions

camelCase

Example

calculateTotal()

fetchProducts()

Constants

UPPER_SNAKE_CASE

Example

MAX_UPLOAD_SIZE

API_BASE_URL

Interfaces

Prefix with I only if required by project preference.

Preferred

interface User

instead of

interface IUser

Enums

PascalCase

Example

enum UserRole

---

# React Standards

Always use

- Functional Components
- Hooks
- Composition over inheritance

Never

- Class Components
- Inline component definitions
- Anonymous exports

Good

export function ProductCard(){}

Bad

export default () => {}

---

# Component Rules

Each component should have a single responsibility.

Maximum component size

≈200 lines

If larger

Split into:

- UI
- Hooks
- Logic
- Utilities

---

# Styling Rules

Only use the SellSnap Design System.

Never hardcode

- Colors
- Font sizes
- Spacing
- Radius
- Typography

Always consume Design Tokens.

Example

color: var(--color-primary);

font-size: var(--headline-medium);

spacing:

padding: var(--space-md);

---

# Typography

Typography must only use exported typography tokens.

Never write

font-size: 32px;

Instead

font-size: var(--headline-medium);

Use the responsive typography mapping defined by the design system. :contentReference[oaicite:1]{index=1}

---

# Color Rules

Never use hex colors inside components.

Incorrect

#219653

Correct

var(--color-success)

Only semantic color roles are allowed.

---

# CSS

Prefer

CSS Variables

CSS Modules

Tailwind (if adopted)

Never

!important

Deep selector nesting

Inline styles unless dynamic

---

# Accessibility

Every page must satisfy WCAG AA.

Required

- Keyboard navigation
- Visible focus
- Proper heading order
- Labels for inputs
- ARIA only when necessary
- Alt text for images

---

# API Standards

Every endpoint must

Validate input

Return typed responses

Handle errors

Return consistent response structure

Example

{
  success: true,
  data: {},
  message: "",
  error: null
}

---

# Error Handling

Never silently ignore errors.

Always

Log

Display user-friendly messages

Handle edge cases

---

# State Management

Use

Context

Zustand

Redux Toolkit (if required)

Avoid unnecessary global state.

---

# Performance

Lazy-load large modules

Memoize expensive computations

Optimize images

Avoid unnecessary renders

Use pagination

Virtualize long lists

---

# Security

Never expose

Secrets

API Keys

Tokens

Passwords

Always

Validate inputs

Sanitize outputs

Use HTTPS

Use secure authentication

Protect against XSS

Protect against CSRF

Protect against SQL Injection

---

# AI Generated Code Rules

AI must never

Invent colors

Invent typography

Invent spacing

Invent border radius

Invent icons

Invent animations

Invent API structures

AI must

Reuse existing components

Reuse design tokens

Follow project architecture

Follow naming conventions

Generate production-ready TypeScript

---

# Code Formatting

Use

Prettier

ESLint

No formatting exceptions.

---

# Git Standards

Branch names

feature/login

feature/cart

fix/payment

refactor/navbar

Commit Messages

feat:

fix:

refactor:

docs:

test:

style:

chore:

Example

feat(auth): add Google login

---

# Testing

Unit Tests

Business Logic

Utilities

Hooks

Integration Tests

API

Authentication

Critical Flows

End-to-End

Checkout

Registration

Payments

---

# Documentation

Every exported function should include documentation when the logic is non-trivial.

Every module should explain

Purpose

Inputs

Outputs

Dependencies

---

# Pull Request Checklist

Before merging

✓ Builds successfully

✓ No TypeScript errors

✓ No ESLint errors

✓ Responsive

✓ Accessible

✓ Uses design tokens

✓ No hardcoded colors

✓ No hardcoded typography

✓ Components reused

✓ Tests pass

✓ Documentation updated

---

# Definition of Done

A feature is complete only when

- Functionality works
- Responsive on all supported devices
- Accessible
- Tested
- Uses design tokens
- Follows folder structure
- Passes linting
- Passes formatting
- Passes type checking
- Reviewed
- Approved
- Documented

---

# Non-Negotiable Rules

1. Never hardcode colors.
2. Never hardcode typography.
3. Never bypass design tokens.
4. TypeScript only.
5. Reuse components before creating new ones.
6. Keep components small.
7. Accessibility is mandatory.
8. Security by default.
9. Performance is part of the feature.
10. Code must always be production-ready.