# Hardware Test Worksheet

*One worksheet per device per test session. Save completed copies as `results/DEV-xx_TP-yy_YYYY-MM-DD.md`. Also published as companion resource CR-11.*

**Device ID:** ______ **Date:** ____________ **Tester:** ______________

## A. Device details
| Field | Value |
|---|---|
| Manufacturer / model | |
| Serial number | *(record privately — do not publish)* |
| CPU (model, cores/threads) | |
| RAM (size, type, speed, slots used) | |
| Storage (type, model, capacity) | |
| Graphics | |
| Wi-Fi / Bluetooth chipset (`lspci -nn`, `lsusb`) | |
| Firmware type & version | |
| Secure Boot (on/off) | |
| TPM (version / none) | |
| Windows 11 eligible (PC Health Check result) | |
| Linux distribution, edition, version | |
| Kernel (`uname -r`) | |

## B. Live-session compatibility (TP-01)
| Component | Pass / Partial / Fail | Notes (driver, workaround) |
|---|---|---|
| Wi-Fi | | |
| Ethernet | | |
| Bluetooth | | |
| Speakers / headphone jack | | |
| Microphone | | |
| Webcam | | |
| Touchpad (incl. gestures) | | |
| Touchscreen / pen | | |
| Keyboard, Fn keys, backlight | | |
| Graphics / display brightness | | |
| External monitor (HDMI/DP/USB-C) | | |
| USB ports (2.0/3.x/C) | | |
| SD card reader | | |
| Sleep and resume | | |
| Hibernate (if applicable) | | |

## C. Measurements (record all five runs)
| Test | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 | Median | Notes |
|---|---|---|---|---|---|---|---|
| TP-04 Boot: power → login (s) | | | | | | | |
| TP-04 Boot: login → desktop (s) | | | | | | | |
| TP-05 Shutdown (s) | | | | | | | |
| TP-06 Idle RAM used (MB) | | | | — | — | | |
| TP-06 Idle CPU % | | | | — | — | | |
| TP-07 Disk used after updates (GB) | | — | — | — | — | | |
| TP-08 Firefox cold / warm (s) | | | | | | | |
| TP-08 Writer cold / warm (s) | | | | | | | |
| TP-09 Browser benchmark (score, version) | | | | | | | |
| TP-10 Battery runtime (h:mm) | | — | — | — | — | | |
| TP-11 First update: time / MB | | — | — | — | — | | |

## D. Issues and fixes
| Issue | Steps taken | Outcome | Book chapter affected |
|---|---|---|---|
| | | | |

## E. Screenshots captured
| Screenshot ID | File name | Notes |
|---|---|---|
| | | |

**Sign-off:** I confirm these results were measured as described in the Testing Methodology. ____________
