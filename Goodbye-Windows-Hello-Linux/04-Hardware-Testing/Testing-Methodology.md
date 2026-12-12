# Hardware Testing Methodology

Consistent conditions make results comparable and defensible. Publish this summary (condensed) as a methodology note in the book wherever measurements appear.

## 1. General conditions (all tests)
1. Record: device ID, exact model, CPU, RAM (size, speed, channels), storage model, firmware version, firmware mode (UEFI/legacy), Secure Boot state, OS and version, kernel (`uname -r`), desktop and version, date, ambient temperature (approx.), mains or battery.
2. Fresh installation with default options unless the test says otherwise; all updates applied; reboot before testing.
3. Mains power for performance tests (except TP-10). Power profile: default ("Balanced") — record it.
4. Wi-Fi connected to the same network; no external devices except those under test.
5. Wait 5 minutes after login for background tasks (update checks, indexing) to settle before idle measurements.
6. Repeat timed tests 5 times; report the **median** and the range. Discard nothing silently — note anomalies.
7. Use a stopwatch app or video recording at ≥ 30 fps for boot/shutdown timing; define start/end points precisely (below).
8. Same versions of applications across devices; record versions.

## 2. Definitions
- **Cold boot time:** from pressing power (machine fully off, Fast Startup disabled on Windows for fairness — note this) to the desktop being usable (panel visible and Menu opens). Auto-login **off**; time spent typing the password is excluded by measuring firmware→login screen and login→desktop separately.
- **Shutdown time:** from clicking Shut Down to power LED off.
- **Idle RAM:** `free -m` "used" column after 5-minute settle (Linux); Task Manager "In use" (Windows). Note that Windows and Linux account for memory differently — comparisons are indicative only.
- **Idle CPU:** average of `top -bn5 -d2` %idle (Linux); Task Manager over 30 s (Windows).
- **Storage consumed:** `df -h /` after install and updates; Windows: C: used space after updates, hibernation file noted.
- **App launch:** click → window drawn and responsive. Cold = first launch after boot; warm = second launch after closing.
- **Battery runtime:** 100% → 10%, screen 50% (or nearest fixed level, record nits if known), keyboard backlight off, Wi-Fi on, Bluetooth off, workload described exactly.

## 3. Screenshots during testing
- Capture on the real system (or VM where labelled) with the built-in screenshot tool; PNG; native resolution; no scaling.
- Use a clean test user account named `reader` and computer name `mint-laptop` to avoid personal data.
- Log every capture in the Screenshot Register with device ID and date.

## 4. Reporting language
- "On our test laptop (DEV-03, *model*), Linux Mint 27 reached a usable desktop in a median of X s (five runs, range Y–Z s)." Never generalise one device to a manufacturer or class.
- A failure is a result. Report it with equal prominence.

## 5. Safety
- Destructive tests (erase-disk installs, firmware changes) only on devices with no personal data and with a verified disk image of the original state where the device must be returned.
- Chromebook firmware modification only with author approval (AD-11) and on a device whose loss is acceptable.
