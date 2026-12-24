# GROCIFY — Architectural & Design Decisions

This document tracks all design and technical decisions made during the build.

## Phase 1 Decisions
- **Workspace layout:** Initialized the Expo app directly in repository root `g:\grocify` with specs organized under `docs/` and images in `docs/reference/` for clean repository hierarchy.
- **Image strategy:** Using `ItemImagePlaceholder` component via `src/data/itemImages.ts` for all 28 catalog items during early phases, documenting missing image files in `docs/ASSETS_NEEDED.md`.
- **Preview and testing workflow:** Primary preview via Expo Go / dev client and automated Jest unit and store test suites.
- **Dev-only gallery & seeder:** Supporting both `/_dev/gallery` route and long-press on GROCIFY header wordmark to seed sample shelf items, strictly gated behind `__DEV__`.
- **Notifications stub in Phase 1:** Notifications service stubbed to return `null` and resolve no-ops in Phase 1–5 to isolate store and domain tests from native modules.

## Phase 2 Decisions
- **Cross-platform SVG Gradients:** Standardized `PrimaryButton` vertical gradient and highlights using `react-native-svg` (`Svg`, `Defs`, `LinearGradient`, `Stop`, `Rect`) to ensure pixel-perfect appearance across iOS, Android, and Web without undeclared native packages.
- **Platform-adaptive DateField:** Implemented native `@react-native-community/datetimepicker` inside an iOS bottom sheet modal with "Done", direct Android dialog, and HTML5 native date input overlay on Web.
- **Vercel deployment setup:** Added `"web"` configuration in `app.json`, installed `@expo/metro-runtime`, `react-dom`, and `react-native-web`, added `build` script in `package.json`, and created `vercel.json` for zero-configuration Vercel deployment.
- **Reanimated & Test Setup for React 19:** Configured `jest.setup.js` with `react-native-reanimated` mock, Lucide icon proxy mock, and async test-renderer compatibility for `@testing-library/react-native` v14.

## Phase 3 Decisions
- **ScrollView wrapper for Welcome:** Wrapped the Welcome fridge in a `ScrollView` (bounces off) to gracefully handle very small devices (< 667 pt height) without content clipping, while still feeling fridge-like on standard sizes.
- **Compartment panel transition = scale 0.985 + haptic (not shared-element expansion):** Shared-element expansion with Reanimated Layout requires a development build. The UIUX Section 8 spec explicitly allows a fade-with-scale fallback; scale 0.985 is implemented and looks faithful. Recorded here per Kickoff Section 5.
- **`StyleSheet.absoluteFill` not `absoluteFillObject`:** RN 0.88 with the new TypeScript typegen removed `absoluteFillObject` from the `StyleSheet` type; `absoluteFill` (a StyleProp spread) is the correct equivalent.
- **`react-native-svg` mock completeness:** Added all 20+ SVG element mocks (`Path`, `Circle`, `G`, `ClipPath`, etc.) to `jest.setup.js` because the Phase 3 `SproutLogo` component introduces `Path` which was absent from the Phase 2 mock, causing test failures.
- [x] Phase 3 Task 3.11 Decision: **Dev menu via long-press on wordmark:** Long-press (500 ms delay) on the compact header wordmark opens an action sheet (iOS) / Alert (Android+Web) offering seed, clear, and gallery actions; invisible in production builds.

## Phase 4 Decisions
- **ItemShowcaseCavity as shared component:** Both Add Details and Review screens share the same `ItemShowcaseCavity` component with a configurable `height` prop (260 pt in Details, 190 pt in Review) rather than duplicating the cavity rendering logic. This keeps the glass shelf, light strip, and gradient exactly consistent.
- **Draft store drives Add Flow state — no prop drilling:** All three screens (Pick → Details → Review) read from `useDraftStore` directly. Navigation between them is a plain `router.push('/add/details')` rather than passing params, keeping screen files thin and avoiding deep prop chains.
- **`isHighlighted` glow pulse on `CompartmentPanel`:** The post-save success animation is a 600 ms Reanimated `withTiming` opacity pulse (0 → 0.4 → 0) on a full-size accent-colored overlay inside `CompartmentPanel`. This is driven by an `isHighlighted` prop from `app/fridge.tsx` reading `justAdded` route param — avoids a global event bus or shared Reanimated value.
- **Notifications stubbed to Phase 6:** `setReminderDays` is stored in the fridge item but no actual notification is scheduled. The stub returns `null` in `src/services/notifications.ts`; full scheduling lands in Phase 6 when EAS and permissions are configured.
- **No unawaited `act()` in synchronous `beforeEach`:** React 19 always returns a thenable from `act()`. Calling it without `await` in a synchronous `beforeEach` causes React to schedule work that bleeds into the next test's `render()`, breaking all element queries. Store mutations on unmounted state (i.e., before any `render`) need no `act()` at all — call Zustand store methods directly.
- **`jest.setTimeout(15000)` for ItemPicker:** VirtualizedList schedules item batch rendering via `setTimeout(0)`. In Jest without fake timers, `waitFor` polls at 50 ms intervals; tests that assert on item grid changes after a state update need enough budget for VirtualizedList's internal scheduling. 15 s is comfortable without making the suite slow overall.

## Phase 5 Decisions
- **`ReanimatedSwipeable` from `react-native-gesture-handler/ReanimatedSwipeable`:** RNGH v3 deprecates legacy `Swipeable` in favor of `ReanimatedSwipeable`. Used to reveal the 80 pt `#B23B30` red delete button with a white `Trash2` icon on swipe-left. Configured test mock in `jest.setup.js` with `__esModule: true` and `default` export.
- **Memoized compartment item selection (`useMemo`):** Subscribed directly to `state.items` in `app/compartment/[id].tsx` and memoized `selectItemsByCompartment(allItems, validId)` via `React.useMemo`. In React 19 and Zustand v5 (`useSyncExternalStore`), returning a new array directly from a selector on every store tick triggers infinite re-render loops; memoizing the array against `allItems` and `validId` guarantees stable references.
- **Dual delete pathways:** Provided both swipe-left delete button and an in-sheet "Remove item" action inside `EditItemSheet`, ensuring accessibility on web and touchscreen devices. Both actions prompt `DeleteConfirmSheet` with warning haptics before calling `removeItem`.
- **Safe ID routing:** Route param `id` in `app/compartment/[id].tsx` is strictly validated against `['freezer', 'packed', 'veggies']`; invalid or unknown compartment IDs automatically trigger `router.replace('/fridge')` without crashing.
## Phase 6 Decisions
- **Real Expo Notifications Service:** Replaced stub with full `expo-notifications` integration, featuring foreground presentation banner handler, Android channel `expiry-reminders` (`#4A7753`, default importance), exact date trigger scheduling via `computeTriggerDate`, and cancellation.
- **60-Notification Ceiling & App Launch Reconciliation:** In accordance with TRD 8 and iOS's 64 local notification limit, `reconcileAll` cancels all existing scheduled reminders on startup after store hydration, sorts all items with future triggers ascending by trigger date, schedules the soonest 60 items, and resets `notificationId` to null for any items beyond 60.
- **Notification Permission Pre-Prompt Modal:** Implemented `NotificationPermissionSheet` per UIUX 9.4 with a 52 pt `#4A7753` circle, gloss sheen, title "Stay ahead of expiry", and "Allow notifications" / "Not now" actions. Triggered on the first item save if `hasPromptedNotificationPermission` is false.
- **Non-blocking Settings Notice for Denied Notifications:** If notifications are denied, the Review screen renders an accessible warning banner ("Turn on notifications to get expiry reminders") with a "Settings" link calling `Linking.openSettings()`.
- **Deep Linking via Notification Tap:** Configured `Notifications.getLastNotificationResponseAsync` and `Notifications.addNotificationResponseReceivedListener` in `app/_layout.tsx` to automatically route users directly to `/compartment/<compartment>` when tapping an expiry notification.
- **Production Security & Tooling Gating:** Gated dev gallery route (`app/_dev/gallery.tsx`) and sample data seeding behind `__DEV__`, redirecting production users to `/fridge`.
- **Release Configuration:** Configured `eas.json` with `development`, `preview` (standalone Android APK), and `production` profiles, alongside notification permissions in `app.json`.

## Post-release Improvements (December 2026)
- **Web compartment pages are pre-rendered:** `generateStaticParams` in `app/compartment/[id].tsx` emits one HTML file per compartment, so refresh and direct links no longer return 404 on static hosting.
- **SVG gradient ids are unique per instance (`useSvgId`):** On web, ids are page-wide, and a duplicate resolving into a hidden screen painted nothing (invisible "Add to fridge" button).
- **Fixed-width column (`layout.maxContentWidth`, 480):** The fridge keeps its phone shape on tablets and desktop; bottom sheets match.
- **Web makes no reminder promises:** Browsers cannot schedule local notifications, so web skips the permission sheet and says the fridge will flag the item instead (`src/utils/reminderCopy.ts`).
- **Save uses `router.dismissTo('/fridge')`:** `replace` left the finished add screens in the stack, reachable with the system back button.
- **"Use first" bar:** One line above the fridge naming the item to use next. Expired items are kept separate so the app never suggests eating them. Reuses the status colors.
- **Compartment badge (FR-F4):** Shows a count beside the `alert-circle`, so urgency is not conveyed by color alone.
- **Custom items (FR-P3):** The search box doubles as the name field. Without a locked compartment, search covers the whole catalog.
- **Suggested expiry (FR-A7):** Superseded, see "Shelf life and recipes" below.
- **Duplicates:** Adding the same food with the same date tops up the existing entry. The picker and details screens show what is already in stock.
- **Used vs. wasted (FR-I7):** "Used it up" logs *used* and can be undone. Removing an expired item logs *wasted*. Removing a fresh item logs nothing, since it is usually a correction.
- **Sorting (FR-I5) and default reminder (FR-R6):** A sort toggle in the inventory and a settings sheet on the fridge screen. New icons: `settings-2`, `arrow-up-down`, `utensils`, `undo-2`.
- **Compact list rows:** The badge shows "2 days left" and the subtitle only the date; the longer text from UIUX 9.3 was clipped on phones.

### Laptop layout (from 980 px)
- **The open fridge is the whole app:** `DesktopFridge` replaces the stretched phone column. All three compartments are visible at once, and the open door holds the working panel (use first, edit, add), so nothing navigates away. `/add/*` and `/compartment/*` lead back to it.
- **Shelf-edge tags** carry name, quantity, and days left. Quantity also shows as a bunch of up to three pieces.
- **Shelves size to the window:** food scales so the fridge fits without scrolling; a full shelf adds another shelf, and the door stays in view while scrolling.
- **One big motion:** on first visit the closed door swings open about its hinge and becomes the panel. It respects reduced motion.
- **Blue enamel body** reuses the welcome fridge colors (UIUX 3.2). Screens below 980 px keep the phone design.

### Motion and sound (December 2026)
The product owner asked for a playful fridge, which replaces the "calm motion, no extra animations" rule in UIUX 2 and 13.
- **Food is alive:** it drops onto shelves, shivers near its date, slumps past it, and shows a face and a line of speech when noticed (`src/effects/LivingFood.tsx`). The mood always follows the real expiry status.
- **Actions are scenes:** used up is eaten bite by bite, removed goes in the bin, added flies to its shelf, and clearing the last urgent item sets off confetti. The item is saved when its scene ends; asking twice does nothing extra.
- **Brush strokes** (`src/effects/Brush.tsx`) paint a panel or compartment in with its color. They never block touches.
- **Sounds are synthesised** in the browser with Web Audio (`sound.web.ts`), so there are no audio files. Native builds use haptics only (`sound.ts`). The speaker button mutes everything and is remembered.
- **Reduced motion** removes every loop, scene, and wipe. Results are the same.
- **Laptop:** the closed door carries draggable letter magnets and opens a crack on hover. The logo closes the fridge. `/` searches, `A` adds, `Esc` goes back.

### Shelf life and recipes (December 2026)
- **The suggested date is preselected** (`ExpiryField`), based on the type of food, with "Custom date" as the option under it.
- **Fresh foods cannot be dated past their shelf life** (`isFresh` in the catalog: every veggie, plus milk, curd, and bread). A custom date may only be earlier. When editing, the limit counts from the day the item was added, so a date can never be extended. Items saved earlier with a later date keep it, but it cannot grow. Packed and frozen foods stay free, since the pack has a printed date; for those, the last choice is suggested next time.
- **Milk and bread went from 5 to 7 days and curd from 7 to 10,** because the number is now a hard limit and normal pack dates must fit.
- **Recipes are built in** (`src/data/recipes.ts`), so they work offline. Dishes that use expiring food come first, one per expiring food. Expired food is never cooked with, and egg and chicken dishes only show to people who keep those.
- **Mixes** (`src/data/mixes.ts`) are dishes with a pool of foods. The app works out every combination the fridge allows, and the pan deals them out one toss at a time.
