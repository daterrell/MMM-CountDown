# Changelog

## V1.3 - 2026-12-22

### Fixed
- On the 25-hour day when the clocks go back, a late-evening event showed "TODAY!" for up to an hour after midnight. The `T-` timer now runs all day, starting at `T-24:xx`.
- An invalid `date` showed "TODAY!". The module now hides and logs an error.

### Removed
- Variables that were no longer used (`diffDays`, `relHours`, `millisPerDay`).

## V1.2 - 2026-12-21

Documentation only. The module's behaviour is unchanged from V1.1.

### Changed
- The README now installs with `git clone` from this fork instead of from a zip file.

## V1.1 - 2026-12-21

Based on daterrell/MMM-CountDown commit 829fff4.

### Fixed
- The day count now changes at local midnight. It used to change at the time of day in `date`, and an hour off when a clock change fell in between.
- `toTime` now works. The code checked `isToTime`, which is not an option, and the check would also have hidden events more than 24 hours away.
- Annual events roll over to next year at midnight after the event, without a restart.
- The days label comes back after "TODAY!" or the `T-` timer has been shown.
- The screen refresh lines up with the whole minute, so the midnight change is no longer up to a minute late.
- Visibility is worked out from the current time, not from the previous refresh.

### Changed behaviour
- Annual events use the time in `date`, if there is one. It used to be dropped.
- Past events hide, and "TODAY!" clears, at midnight instead of 24 hours after the event.

## V1.0

Original upstream module at commit 829fff4.
