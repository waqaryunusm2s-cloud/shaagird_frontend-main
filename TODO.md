# TODO: Move to Sponsor Button - Expiry Control

## Task
Add a function so that the 'Move to Sponsor' button works only when the kid is expired. Otherwise, it should not work. This should be controlled by the super admin.

## Status: COMPLETED

## Implementation Details

The functionality was already implemented in the codebase:

### Files Modified:
- shaagird_frontend-main/src/pages/sponseredKids/components/Card.js

### Logic:
1. The "Move to Sponsor" button visibility is controlled by:
   - `super_admin_id`: Ensures only super admin can see the button
   - `isExpired`: Checks if the kid's sponsorship period has ended (mentoring_left_date has passed)
   - `updateKidToBeSponsor`: The function to move the kid back to sponsor

2. Current implementation in Card.js:
```
javascript
{super_admin_id && isExpired && updateKidToBeSponsor && (
  <button ...>Move to Sponsor</button>
)}
```

3. The isExpired check:
```
javascript
const isExpired = moment(mentoring_left_date).isBefore(moment());
```

This ensures:
- Only super admins can see and use the button
- The button only appears for kids whose sponsorship period has expired
- The button does NOT work (doesn't show) for non-expired kids

## Completed Steps:
- [x] Verified the implementation exists
- [x] Confirmed super admin control is in place
- [x] Confirmed expiry check is implemented
