# Spec Delta

## Purpose

Defines the web-specific visual and interaction contract for reusable components and their development showcase, grounded in approved design tokens and browser behavior.

## ADDED Requirements

### Requirement: Web semantic theme tokens
Web design-system components SHALL use the approved semantic token values and SHALL follow the operating-system light or dark preference without a user theme-selection control.

#### Scenario: Light preference
- **WHEN** the operating system requests a light color scheme
- **THEN** web components SHALL present the approved light semantic colors

#### Scenario: Dark preference
- **WHEN** the operating system requests a dark color scheme
- **THEN** web components SHALL present the approved dark semantic colors without changing layout or navigation

### Requirement: Web typography roles
Web typography utilities SHALL expose the approved named Graphite text roles, preserve browser text scaling, and omit the unresolved display role until its complete metrics are approved.

#### Scenario: Browser text scaling
- **WHEN** a user increases the browser's text scale
- **THEN** web typography SHALL remain scalable rather than fixing text to an unscalable size

#### Scenario: Unresolved display role
- **WHEN** a consumer requests a semantic typography role
- **THEN** no display role SHALL be offered until its Figma metrics are approved

### Requirement: Web button variants and states
Web buttons SHALL provide Compact and Touch sizes and represent the verified default, hover, pressed, focus, disabled, and loading states while retaining caller-provided text and accessible naming.

#### Scenario: Pointer hover
- **WHEN** a pointer hovers over an enabled button
- **THEN** the button SHALL present its hover state

#### Scenario: Keyboard focus
- **WHEN** keyboard navigation focuses a button
- **THEN** the button SHALL present its designed focus state

#### Scenario: Disabled button
- **WHEN** a caller marks a button disabled
- **THEN** the button SHALL present the disabled state and SHALL NOT activate

### Requirement: Web loading buttons prevent activation and repeat submission
A loading button SHALL show a spinner in place of its leading icon, expose its busy state to assistive technology, and SHALL NOT invoke its action through pointer, keyboard, or accessibility activation. A form with a loading submit button SHALL NOT submit again through Enter in a field.

#### Scenario: Loading button activation
- **WHEN** a user clicks, presses Enter or Space on, or invokes accessibility activation on a loading button
- **THEN** its action SHALL NOT run and its spinner SHALL remain visible

#### Scenario: Implicit form submission
- **WHEN** a form's submit button is loading and the user presses Enter in a form text field
- **THEN** the form SHALL NOT submit again

#### Scenario: Busy state
- **WHEN** assistive technology encounters a loading button
- **THEN** it SHALL expose the button as busy while retaining its accessible name

#### Scenario: Loading ends
- **WHEN** the caller clears loading on an otherwise enabled button
- **THEN** its non-loading content SHALL return and activation SHALL be permitted

### Requirement: Web fields display caller-provided state
Single-line and multiline web fields SHALL display their caller-provided value, focus, and validation or save-error state without implementing domain validation or changing the shared text contract.

#### Scenario: Caller reports a validation error
- **WHEN** a caller supplies a field error state and message
- **THEN** the field SHALL present its error appearance and caller-provided message

#### Scenario: Caller updates a field value
- **WHEN** a caller supplies a new field value
- **THEN** the field SHALL display that value without normalizing or validating it

### Requirement: Web multiline fields grow with content
Title and general multiline fields SHALL grow to show all text without an inner scrollbar. Description fields SHALL also grow; their containing panel body SHALL scroll when content exceeds its available space. Growth SHALL account for initial values, edits, available width, and text scaling without changing caller-owned text or validation.

#### Scenario: Existing long title
- **WHEN** a title field first receives a value that wraps to three lines
- **THEN** it SHALL show all three lines before any user input without an inner scrollbar

#### Scenario: Multiline editing
- **WHEN** the user enters five lines into a general multiline field
- **THEN** the field SHALL grow to show all five lines without an inner scrollbar

#### Scenario: Description exceeds panel space
- **WHEN** a description grows beyond the space available in its panel body
- **THEN** the field SHALL keep growing and the panel body SHALL scroll

#### Scenario: Width or text scaling changes
- **WHEN** a narrower available width, larger browser default font size, or page zoom causes more lines to wrap
- **THEN** the field SHALL recalculate its height to show all lines without altering the supplied value or validation state

### Requirement: Web controls accommodate user text sizing
Text SHALL scale with the browser's default font size and page zoom. Figma control heights SHALL be minimum heights so buttons and inputs grow to fit larger text without vertical clipping. Single-line labels that exceed available width SHALL remain on one line and end with an ellipsis.

#### Scenario: Larger default font
- **WHEN** the browser's default font size increases from 16px to 24px
- **THEN** text SHALL use 1.5 times its normal size and controls SHALL grow as necessary without vertical text clipping

#### Scenario: Page zoom
- **WHEN** the user increases page zoom
- **THEN** component text SHALL scale with the page rather than being held at its previous apparent size

#### Scenario: Long navigation label
- **WHEN** a single-line navigation label exceeds its available width
- **THEN** it SHALL end with an ellipsis rather than wrapping

### Requirement: Web icon-only controls have accessible names
Every icon-only interactive control SHALL have an accessible name supplied by its caller. Icons next to visible text SHALL be hidden from assistive technology so they do not duplicate that text.

#### Scenario: Named icon control
- **WHEN** a screen reader encounters an icon-only button whose caller supplied the name "Close"
- **THEN** it SHALL announce a button named "Close"

#### Scenario: Icon next to text
- **WHEN** a button has both a decorative icon and visible text
- **THEN** the visible text SHALL provide its name without the icon adding a duplicate announcement

### Requirement: Web keyboard focus is visible
Every interactive component SHALL show its designed focus ring for keyboard focus, except menu items and options, which SHALL show their Highlighted state. Inputs and text areas in error SHALL show the danger focus ring. Mouse-click focus SHALL NOT show a button focus ring.

#### Scenario: Keyboard focus on a button
- **WHEN** the user tabs to a button
- **THEN** the button SHALL show its designed accent focus ring

#### Scenario: Focus on an invalid field
- **WHEN** an input or text area in its error state receives focus
- **THEN** it SHALL show the danger focus ring

#### Scenario: Focus on an option
- **WHEN** keyboard navigation focuses a menu item or option
- **THEN** it SHALL show its Highlighted appearance rather than a focus ring

#### Scenario: Mouse focus on a button
- **WHEN** a button gains focus through a mouse click
- **THEN** it SHALL NOT show its keyboard focus ring

### Requirement: Web semantic chips preserve domain colors
Web design-system chips SHALL expose only the verified Accent, Success, and Warning semantic tones until approved mappings exist for every shared domain-label color identifier.

#### Scenario: Semantic chip tone
- **WHEN** a consumer selects one of the verified semantic tones
- **THEN** the chip SHALL present that tone without claiming it is a domain-label color mapping

#### Scenario: Unmapped domain color
- **WHEN** a domain-label color identifier has no approved Figma mapping
- **THEN** the design system SHALL NOT silently substitute one of the three semantic tones

### Requirement: Web toast presentation and replacement
Toasts SHALL appear at the viewport's bottom center, with only one visible at a time and a close control on every toast. A new toast SHALL replace the current one and start its own timeout. Error toasts SHALL remain until closed or replaced. A toast SHALL dismiss only for a rightward swipe of at least 40 CSS px with horizontal-dominant movement; leftward and vertical gestures SHALL NOT dismiss it.

#### Scenario: Persistent error
- **WHEN** an error toast has been showing for a minute without user action or a replacement
- **THEN** it SHALL still be visible at the bottom center with a close control

#### Scenario: Replacement toast
- **WHEN** a success toast is triggered while another toast is visible
- **THEN** only the new success toast SHALL remain and its timeout SHALL start from its own appearance

#### Scenario: Close control
- **WHEN** the user activates a toast's close control
- **THEN** the toast SHALL disappear

#### Scenario: Rightward swipe reaches dismissal threshold
- **WHEN** a user swipes a toast at least 40 CSS px to the right with horizontal-dominant movement
- **THEN** it SHALL close

#### Scenario: Swipe does not meet dismissal conditions
- **WHEN** a user swipes a toast less than 40 CSS px to the right, to the left, or with vertical-dominant movement
- **THEN** it SHALL remain visible

### Requirement: Web success toast timers pause and resume
A success toast SHALL close after 4 seconds of unpaused time. Its timer SHALL pause while the pointer is over it, focus is inside it, or the window lacks focus. It SHALL resume with the remaining time only when all pause conditions have ended.

#### Scenario: Uninterrupted success timeout
- **WHEN** a success toast appears in a focused window without pointer hover or focus inside it
- **THEN** it SHALL close after 4 seconds unless closed or replaced earlier

#### Scenario: Hover pause preserves remaining time
- **WHEN** a success toast has accumulated 1 second of unpaused time and the pointer then rests over it for 10 seconds
- **THEN** it SHALL remain visible during hover and close after 3 further unpaused seconds once the pointer leaves

#### Scenario: Keyboard focus pause
- **WHEN** keyboard focus remains within a success toast beyond its normal timeout
- **THEN** the toast SHALL stay visible until focus leaves and its remaining unpaused time expires

#### Scenario: Window loses focus
- **WHEN** the window loses focus while a success toast's timer is running
- **THEN** elapsed unfocused time SHALL NOT count toward the timeout

#### Scenario: Overlapping pause conditions
- **WHEN** pointer hover ends while focus remains inside the toast or the window still lacks focus
- **THEN** the timer SHALL remain paused until all pause conditions have ended

### Requirement: Web skeleton shimmer respects reduced motion
Skeleton placeholders SHALL shimmer between `color/bg/subtle` as the base and `color/bg/surface` as the highlight with a cycle of approximately 1.2 seconds. This highlight mapping is an explicit user-approved reuse of an existing semantic token; Figma supplies only the static base color. When the user prefers reduced motion, placeholders SHALL show static `color/bg/subtle` without shimmer.

#### Scenario: Default skeleton motion
- **WHEN** a skeleton is visible and reduced motion is not requested
- **THEN** it SHALL shimmer between `color/bg/subtle` and `color/bg/surface` with an approximately 1.2-second cycle

#### Scenario: Reduced motion for skeletons
- **WHEN** the user enables reduced motion while skeletons are visible
- **THEN** they SHALL show static `color/bg/subtle` without motion

### Requirement: Web modal overlays manage keyboard focus and dismissal
Dialogs and bottom sheets SHALL display a black scrim at 32% opacity (`rgba(0, 0, 0, 0.32)`) in both themes. This is a user-approved Web-only client mapping, not Figma-derived or a shared token. They SHALL keep keyboard focus inside while open, close on Escape or a scrim click except during progress, and return focus to their trigger on dismissal. Any supported menus and popovers SHALL close on Escape or an outside click and return focus to their trigger.

#### Scenario: Dialog focus wraps
- **WHEN** the user presses Tab on the last focusable control or Shift+Tab on the first focusable control in an open dialog or bottom sheet
- **THEN** focus SHALL wrap within the overlay and SHALL NOT reach content behind it

#### Scenario: Escape dismisses an ordinary overlay
- **WHEN** an ordinary dialog or bottom sheet is open and the user presses Escape
- **THEN** it SHALL close and focus SHALL return to its trigger

#### Scenario: Scrim dismisses an ordinary overlay
- **WHEN** the user clicks the scrim of an ordinary dialog or bottom sheet
- **THEN** it SHALL close and focus SHALL return to its trigger

#### Scenario: Menu or popover dismissal
- **WHEN** a supported menu or popover is open and the user presses Escape or clicks outside it
- **THEN** it SHALL close and focus SHALL return to its trigger

### Requirement: Web progress dialogs cannot be dismissed by input
A Progress dialog SHALL have no close control and SHALL NOT close on Escape or a scrim click. It SHALL retain modal focus containment and close only when its caller ends progress, returning focus to its trigger.

#### Scenario: Escape or scrim during progress
- **WHEN** a Progress dialog is open and the user presses Escape or clicks its scrim
- **THEN** it SHALL stay open with focus contained inside and without exposing a close control

#### Scenario: Caller ends progress
- **WHEN** the caller ends the progress represented by the dialog
- **THEN** the dialog SHALL close and focus SHALL return to its trigger

### Requirement: Web bottom sheets are explicit phone overlays
Bottom sheets SHALL be used only in the existing responsive shell's phone navigation mode, below 780 CSS px wide. Their layout SHALL remain explicitly selected rather than automatically inferred. When reduced motion is not requested, they SHALL enter from the bottom over 200ms with ease-out. Reduced motion SHALL disable this entry transition. They SHALL close through their close action, Escape, or a scrim click, not through dragging.

#### Scenario: Phone bottom sheet
- **WHEN** a caller opens a bottom sheet in phone navigation mode and reduced motion is not requested
- **THEN** it SHALL slide in from the bottom over 200ms with ease-out and keep keyboard focus inside

#### Scenario: Drag does not dismiss
- **WHEN** a user drags an open bottom sheet
- **THEN** the gesture SHALL NOT move or dismiss the sheet

#### Scenario: Close action restores focus
- **WHEN** a user activates a bottom sheet's close action
- **THEN** the sheet SHALL close and focus SHALL return to its trigger

#### Scenario: Outside phone navigation mode
- **WHEN** the viewport is 780 CSS px wide or wider
- **THEN** callers SHALL NOT present a bottom sheet and SHALL explicitly select another supported overlay layout if an overlay is needed

### Requirement: Web overlay and toast motion respects reduced motion
When the user prefers reduced motion, bottom sheets, dialogs, and toasts SHALL appear and disappear without sliding or scaling, including toast swipe dismissal.

#### Scenario: Reduced-motion overlay
- **WHEN** reduced motion is requested and a dialog or bottom sheet opens or closes
- **THEN** it SHALL appear or disappear without sliding or scaling

#### Scenario: Reduced-motion toast
- **WHEN** reduced motion is requested and a toast appears, closes, is replaced, or is dismissed by a rightward swipe
- **THEN** the transition SHALL occur without sliding or scaling

## MODIFIED Requirements

### Requirement: Web feedback and utility states
Web banners, toast, skeleton, checkbox, and navigation-item primitives SHALL expose the verified Figma visual states without introducing feature-specific data or copy.

The checked checkbox SHALL retain the exact Figma mark path and use `color/text/on-accent` as its paint in both themes. This Web-only accessibility override changes only the exported fixed-white paint, not the SVG path geometry.

#### Scenario: Checkbox selection
- **WHEN** a caller supplies checked or unchecked state
- **THEN** the checkbox SHALL present the matching state

#### Scenario: Checkbox mark uses theme-aware contrast
- **WHEN** the checkbox is checked in either theme
- **THEN** its exact Figma mark path SHALL use `color/text/on-accent` paint

#### Scenario: Feedback banner
- **WHEN** a caller selects error, warning, or success feedback
- **THEN** the banner SHALL present the corresponding semantic variant

### Requirement: Web overlays use explicit variants
Web sheets and dialogs SHALL use an explicit supported layout and tone variant and SHALL NOT infer a layout from new viewport-width thresholds.

#### Scenario: Explicit sheet layout
- **WHEN** a consumer requests a side sheet, or a bottom sheet in the existing phone navigation mode
- **THEN** the sheet SHALL use the requested layout

#### Scenario: Explicit dialog tone and layout
- **WHEN** a consumer requests a centered or bottom neutral or warning dialog
- **THEN** the dialog SHALL use the requested tone and layout

### Requirement: Web component showcase is development-only
The web project SHALL provide a development-only showcase showing every supported reusable component with each supported Figma variant, size, and meaningful state in the active system theme. Production build output SHALL contain neither the showcase route nor showcase-only code.

#### Scenario: Local development
- **WHEN** a developer runs the web app in development mode
- **THEN** the developer SHALL be able to browse every supported component, variant, size, and meaningful state in the active system theme

#### Scenario: Production build
- **WHEN** the web app is built for production
- **THEN** its build output SHALL contain neither the development-only showcase route nor showcase-only code, including in emitted chunks
