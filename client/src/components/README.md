# Mini Car World — UI Component System

Documented reusable components built for the automotive showroom design system (`Poppins` display + `Inter` body, WCAG AA verified tokens).

## Components
- **`Button`** (`Button.tsx`): Variants `primary`, `secondary`, `outline`, `ghost`, `danger`; sizes `sm`, `md`, `lg`; `isLoading`, `leftIcon`, `rightIcon`.
- **`Badge`** (`Badge.tsx`): Variants `neutral`, `pink`, `cyan`, `success`, `warning`, `danger`, `dark`.
- **`Card`** (`Card.tsx`): Rounded showroom card container with `hoverable` and `padding` props.
- **`ProductCard`** (`ProductCard.tsx`): Miniature car card with LKR price, discount badge, stock status, wishlist toggle, and add-to-cart action.
- **`CarCard`** (`CarCard.tsx`): Real full-size car card showing generation, production years, and `"Not available"` for null specifications.
- **`FormControls`** (`FormControls.tsx`): `Input`, `Select`, `Textarea`, `Checkbox` with `forwardRef`, label association, hint, and `role="alert"` error states.
- **`Modal` / `ConfirmDialog`** (`Modal.tsx`, `ConfirmDialog.tsx`): Accessible dialogs supporting Escape dismissal and destructive action confirmation.
- **`Breadcrumbs`** (`Breadcrumbs.tsx`): Semantic `<nav aria-label="Breadcrumb">` trail.
- **`Pagination`** (`Pagination.tsx`): Server-driven page selector.
- **`Skeleton` / `CardSkeleton`** (`Skeleton.tsx`): Loading placeholders.
- **`EmptyState` / `ErrorState`** (`EmptyState.tsx`, `ErrorState.tsx`): Actionable empty and retryable error panels.
- **`ToastViewport`** (`Toast.tsx` + `ToastContext.tsx`): Polite live region toast notifications.
- **`Tabs`** (`Tabs.tsx`): Keyboard-friendly tabbed content switcher.
- **`ThemeToggle`** (`ThemeToggle.tsx` + `ThemeContext.tsx` + `useTheme.ts`): Accessible Light/Dark/System switcher supporting a compact header icon (`variant="icon"`) and a 3-way segmented radio group (`variant="segmented"`), persisted to `mcw_theme_v1` with pre-paint FOUC prevention via `public/theme-init.js`.
- **`DataTable`** (`DataTable.tsx`): Responsive table for specs, orders, and admin lists.
- **`PageLayout` / `SectionHeading`** (`PageLayout.tsx`, `SectionHeading.tsx`): Consistent max-width layout containers and editorial headings.
- **`AdSpace`** (`AdSpace.tsx`): Fixed `minHeightPx` AdSense-ready container clearly labelled `"Advertisement"`, never mimicking buttons or cards.
