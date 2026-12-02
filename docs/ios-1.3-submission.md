# iOS 1.3: next submission (prepared while 1.2 waits for review)

**Do not submit while 1.2 is "Waiting for Review".** Use this only if Apple rejects 1.2 again, or after 1.2 is approved (as a normal update).

Build: Codemagic workflow "iOS → TestFlight" on the commit that sets MARKETING_VERSION 1.3.

## What 1.3 adds over 1.2 (all already live on Android 2.5)

- **Trending trips** on the home screen: Rome, Istanbul, Marrakech and Tokyo, ready-made. They open with no account and have the full tabs (itinerary, map, photo spots…) plus stored photos. "Make this trip mine" opens the planner prefilled.
- **Booking links**: flights (Aviasales), car rental (GetRentacar), eSIM (Yesim) and tickets & activities (Tiqets). They appear in Overview, Itinerary and Budget, plus a car button in Transport and a tickets button in Activities. They open in Safari, and the privacy policy mentions them.
- **Freemium**:
  - the first trip is full;
  - later trips are free "previews": days 1–2 and a sample of each list, the rest locked;
  - the paywall shows a free trial if the store offers one on the annual plan.
- **Update prompt**: at launch, if a newer version is on the App Store, a dialog offers "Update now" (opens the App Store page) or "Later".
- **Faster photos**: display-sized images, and trip photos load in parallel.
- Tab order: Itinerary first, then Overview.

Kept from 1.2: Add to Calendar, share sheet, Apple Maps directions, offline trips, Sign in with Apple, 6 languages including RTL Arabic.

## Before submitting

1. **TestFlight test on the iPhone**:
   - trending trip with no account;
   - booking buttons open Safari;
   - a 2nd trip is a preview with locked content, and the paywall opens;
   - in a sandbox account, purchase unlocks the full trip;
   - Calendar, share and offline still work.
2. **Free trial on iOS (optional)**: in App Store Connect → Subscriptions → annual plan, add an Introductory Offer (free, 1 week) **only after** the subscriptions are approved. The app shows it automatically.
3. **Screenshots (6.9")**:
   - home with trending trips;
   - a trip's Overview with the colored booking card;
   - the itinerary;
   - the day-colored map;
   - Add to Calendar;
   - Arabic (RTL).

## App Review Information → Notes

Hello,

JourneyPilot AI is an original AI travel planner and my only app. About the 5.6 issue on 1.2: the internal error log that opened by tapping the logo 7 times (a debugging aid, with no user function) has been removed entirely. This build has no hidden gestures, panels or features: everything is listed below. Version 1.3 builds on the iPhone features of 1.2 (Add to Calendar, share sheet, Apple Maps directions, offline trips) and adds:

- Ready-made sample trips (Rome, Istanbul, Marrakech, Tokyo) on the home screen. Anyone can open them without an account, with a day-by-day itinerary, map, photo spots and budget. "Make this trip mine" opens the planner prefilled.
- Booking links for flights, car rental, eSIM and attraction tickets. These are affiliate links to partner websites, opened in Safari; nothing is sold inside the app (guideline 3.1.3(e)).
- A freemium model: the first generated trip is complete. Later trips show a free preview (first two days and a sample of each list), and the rest is unlocked by the JourneyPilot AI Premium auto-renewable subscription (In-App Purchase).

How to test:
1. Open the app and tap a trending trip (no account needed).
2. Check the booking buttons in Overview.
3. Tap "Plan my journey", generate a trip and sign in (demo account in the sign-in fields, or Sign in with Apple). The first trip is complete.
4. Generate a second trip: it is a preview, and "Unlock" opens the subscription screen (sandbox purchase).

Best regards,
Firas Chaouachi

## "What's New in This Version"

**English**
New in 1.3:
• Trending trips: open Rome, Istanbul, Marrakech or Tokyo for free, no account needed
• "Make this trip mine" to plan your own version in seconds
• Book flights, car rental, eSIM and tickets straight from your trip
• Photos load much faster
• The app tells you when an update is available

**Français**
Nouveau dans la 1.3 :
• Voyages tendance : ouvrez Rome, Istanbul, Marrakech ou Tokyo gratuitement, sans compte
• « Adapter ce voyage à moi » pour créer votre version en quelques secondes
• Réservez vols, location de voiture, eSIM et billets depuis votre voyage
• Les photos se chargent beaucoup plus vite
• L'app vous prévient quand une mise à jour est disponible

**العربية**
الجديد في الإصدار 1.3:
• رحلات رائجة: افتح روما أو إسطنبول أو مراكش أو طوكيو مجاناً ومن دون حساب
• «عدّل هذه الرحلة لي» لإنشاء نسختك في ثوانٍ
• احجز الطيران وتأجير السيارات وشريحة eSIM والتذاكر من رحلتك مباشرة
• الصور تُحمَّل بسرعة أكبر بكثير
• التطبيق ينبّهك عند توفر تحديث جديد
