# Tacoma Street Kingz

## Current State
Full app exists with: Authorization, blob-storage, user profiles (server-side), missions (250+), race challenges (drag/drift, username-based, default win), meetups, chat, leaderboard, hide & seek, Facebook group link. UserProfile has username, bio, carMake, carModel, carYear, carMods, carPhoto, totalPoints, lastSeen.

## Requested Changes (Diff)

### Add
- `battleWins` and `battleLosses` fields to UserProfile in the backend
- When a race winner is declared (declareWinner or claimDefaultWin), increment winner's battleWins and loser's battleLosses
- `getBattleRecord` query returning wins/losses for any user by principal
- ~95 new missions to the missions list in MissionsTab, with tiered points
- Battle record display (Wins / Losses) on the ProfileTab and leaderboard entries, visible to everyone

### Modify
- UserProfile type: add battleWins and battleLosses Nat fields
- declareWinner: also update winner battleWins + 1 and loser battleLosses + 1
- claimDefaultWin: winner battleWins + 1, opponent battleLosses + 1
- ProfileTab: show W/L record badge on profile card
- Leaderboard entries: show W/L alongside points

### Remove
- Nothing removed

## Implementation Plan
1. Update backend UserProfile type to include battleWins and battleLosses
2. Update declareWinner to track both winner and loser stats
3. Update claimDefaultWin to track winner/loser stats
4. Add getBattleRecord query
5. Regenerate backend bindings
6. Update ProfileTab to display W/L record from profile
7. Add ~95 new missions to MissionsTab
