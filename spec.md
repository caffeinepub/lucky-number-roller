# Lucky Number Roller

## Current State
New project, no existing app.

## Requested Changes (Diff)

### Add
- A button that generates a random number 1–25 using weighted probability (higher numbers are rarer)
- Display the resulting number prominently

### Modify
- N/A

### Remove
- N/A

## Implementation Plan
- Backend: weighted random number generator (1–25, inverse weight by value) exposed as a query/update call
- Frontend: single page with a large number display and a roll button
