# Tacoma Street Kingz

## Current State
- HomeTab shows meetups (hub page) with RSVP/check-in but no delete for post owners
- ClubsTab has create/join club UI but club creation fails silently with "Failed to create club" toast
- Backend `createClub` requires `#user` role; `useActor` calls `_initializeAccessControlWithSecret` on login but may fail silently

## Requested Changes (Diff)

### Add
- Delete button on each meetup post in HomeTab visible to: (a) the player who created it, (b) any admin
- `createdByMe` tracking on locally-created meetups so creator can see their delete button
- Re-registration call (`_initializeAccessControlWithSecret`) in ClubsTab `createClub` mutation to ensure user is registered before club creation

### Modify
- HomeTab meetup items: show delete button when `isAdmin` OR when meetup was created by current user this session
- ClubsTab `createMutation`: call `_initializeAccessControlWithSecret("")` before `createClub` to ensure user has `#user` role registered; improve error message to show actual error
- ClubsTab `joinMutation`: same registration call before `joinClub`

### Remove
- Nothing removed

## Implementation Plan
1. HomeTab.tsx: Add `createdByPrincipal` field to Meetup interface; set it to current user's principal when creating; show delete button when `isAdmin || meetup.createdByPrincipal === myPrincipal`; delete handler removes from local state (+ backend call if admin + backendId)
2. ClubsTab.tsx: In `createMutation.mutationFn`, call `(actor as any)._initializeAccessControlWithSecret("")` before `actor.createClub(name)`; do same in `joinMutation.mutationFn`; catch and log actual error in onError
