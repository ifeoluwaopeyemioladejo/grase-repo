<!-- HALF-TITLE PAGE -->

# Goodbye Windows, Hello Linux

\newpage

<!-- TITLE PAGE -->

# Goodbye Windows, Hello Linux

## A Complete Step-by-Step Guide to Leaving Windows Behind, Switching to Linux and Taking Control of Your Computer

**[AUTHOR NAME]**

HTREASURE LTD

\newpage

<!-- COPYRIGHT PAGE -->

**Goodbye Windows, Hello Linux**
*A Complete Step-by-Step Guide to Leaving Windows Behind, Switching to Linux and Taking Control of Your Computer*

First edition, [MONTH YEAR]

Copyright © [YEAR] [AUTHOR NAME / HTREASURE LTD — confirm copyright holder]. All rights reserved.

No part of this publication may be reproduced, stored in a retrieval system or transmitted in any form or by any means, electronic, mechanical, photocopying, recording or otherwise, without the prior written permission of the publisher, except for brief quotations in reviews and for the personal use of the printable checklists as described on the companion website.

Published by HTREASURE LTD
[Registered office address — placeholder]
Registered in England and Wales, company number [placeholder — confirm]
https://htreasure.com

| Edition | ISBN |
|---|---|
| Paperback (black and white) | [ISBN PLACEHOLDER – PB-BW] |
| Paperback (full colour) | [ISBN PLACEHOLDER – PB-COL] |
| Hardcover | [ISBN PLACEHOLDER – HC] |
| EPUB | [ISBN PLACEHOLDER – EPUB] |
| PDF | [ISBN PLACEHOLDER – PDF] |
| Kindle | Assigned ASIN (no ISBN required) |

A catalogue record for this book is available from the British Library. [Confirm after legal deposit.]

**Trademarks.** Microsoft, Windows, BitLocker, Microsoft 365, Office, Word, Excel, PowerPoint, Outlook, OneDrive, Teams, Edge and Surface are trademarks of the Microsoft group of companies. Linux® is the registered trademark of Linus Torvalds in the United States and other countries. Ubuntu is a registered trademark of Canonical Ltd. Linux Mint is a project of the Linux Mint team. Apple, Mac and macOS are trademarks of Apple Inc. Chromebook and ChromeOS are trademarks of Google LLC. All other trademarks are the property of their respective owners. They are used in this book for identification only. This book is independent and is not endorsed by, sponsored by or affiliated with Microsoft, Canonical, the Linux Mint project, the Linux Foundation or any other company or project mentioned.

**Software versions.** Unless stated otherwise, instructions were written for Linux Mint 27 "Adrien" (Cinnamon edition) and for Windows 10 version 22H2 and Windows 11. Facts that change over time were checked on the dates recorded in the publisher's research register; the main checks were made in December 2026. Software, websites and support policies change. Corrections and updates are published at [COMPANION PAGE URL — AD-10].

**Content creation statement.** [AUTHOR DECISION AD-08 — insert an accurate statement describing how this book was produced, including the use of AI tools, in line with the publishing platforms' disclosure policies.]

Printed and bound by [printer — per platform].

\newpage

<!-- DISCLAIMER -->

## Important – Please Read Before You Begin

This book is a technical and educational guide. It explains procedures — including installing operating systems, changing disk partitions, changing firmware settings and modifying boot loaders — that can, if carried out incorrectly or on unsuitable hardware, cause:

- permanent loss of documents, photographs and other data;
- an operating system that no longer starts;
- loss of access to encrypted data, for example if a BitLocker recovery key or a Linux encryption passphrase is lost;
- hardware or driver compatibility problems;
- a computer that cannot start from any drive;
- in certain firmware-modification scenarios, permanent damage to the device.

**Before following any procedure that changes your disks, firmware or boot settings, make a complete backup of your data and check that you can restore it.** Chapter 6 shows you how.

Every computer is different. The instructions in this book have been written with care, and procedures are labelled to show how they have been checked, but the author and publisher cannot guarantee that every procedure will work on every device, or with every future software version. Procedures marked as advanced are optional and are intended for readers who accept the additional risk.

The author and publisher accept no liability for loss of data, damage to equipment, loss of earnings or any other loss arising from the use or misuse of the information in this book, to the extent permitted by law. Nothing in this notice limits any rights you have under consumer protection law.

If you are unsure about any step, stop and ask a qualified computer technician for help. That is not a failure — it is what a professional would do.

Nothing in this book is legal, licensing or financial advice. Check software licence terms, your employer's IT policy and any warranty conditions before you change a computer you do not own outright.

\newpage

<!-- DEDICATION -->

*[DEDICATION — AUTHOR TO SUPPLY (AD-13)]*

\newpage

<!-- CONTENTS, LIST OF FIGURES, LIST OF TABLES — generated at layout stage from the manuscript headings and captions -->

## Contents

*[Generated automatically at layout.]*

## List of Figures

*[Generated automatically at layout from figure captions.]*

## List of Tables

*[Generated automatically at layout from table captions.]*

\newpage

## Preface

On 14 October 2025, Microsoft stopped providing free security updates for Windows 10, an operating system that was still running on a very large number of the world's personal computers. Many of those computers work perfectly well. They start up, they browse the web, they print letters and they hold years of family photographs. But they do not meet the hardware requirements of Windows 11, and their owners were told, in effect, that a working machine had reached the end of its safe life.

Some of those owners bought new computers. Some enrolled in Microsoft's Extended Security Updates programme, which buys time. Some carried on without updates, which is a risk this book will try to talk you out of. And some started to ask a question that used to belong to enthusiasts: *could I use something other than Windows?*

This book answers that question honestly. For many people, the answer is yes — Linux, and Linux Mint in particular, is a mature, free and secure operating system that will run comfortably on hardware Windows 11 has left behind. For some people the answer is "partly", and running Windows and Linux side by side is the right compromise. And for some people the answer is no, because the software they rely on for work, study or play only runs properly on Windows. You will find out which group you are in before you change anything on your computer.

The approach throughout is the one a careful technician takes at the workbench. Understand the options. Check the hardware. Back everything up and prove the backup works. Test before you commit. Make one change at a time, and know how to undo it. If you follow that approach, moving to Linux is far less risky than its reputation suggests.

You do not need to have read the first book in this series, *Don't Throw Away Your Old Laptop*, to use this one. If your computer needs new life in the form of a faster drive or more memory, that book goes into the hardware in detail. This one is about the operating system: leaving Windows safely, settling into Linux confidently, and keeping your computer secure and useful for years to come.

*[AUTHOR NAME]*
*[Place, Month Year]*

\newpage

## How to Use This Book

The book is arranged in six parts that follow the order in which you will actually do things.

| Part | What it covers | Read it if… |
|---|---|---|
| One – Understanding the Move to Linux | Your options after Windows 10, what Linux is, an honest comparison and choosing a distribution | You haven't decided yet |
| Two – Preparing to Leave Windows | Checking your hardware, backing up, downloading safely, creating a USB installer | You've decided to try Linux |
| Three – Installing Linux | Trying Linux without installing, installing it, dual-booting, unusual hardware | Your backup is verified |
| Four – Learning to Live With Linux | The desktop, files, software, everyday applications, games | Linux is installed |
| Five – Becoming a Confident Linux User | The terminal, Windows apps, devices, networks, security, backups, customisation, performance | You want to be self-sufficient |
| Six – Troubleshooting and Moving Forward | Problem-solving, returning to Windows, a 30-day plan, next steps | Whenever you need it |

**If you are in a hurry,** read Chapters 1, 5, 6, 7, 8, 9 and 10, in that order, then the chapters you need.

**Do not skip Chapter 6.** No later chapter assumes you can recover from a mistake without a backup.

### Conventions used in this book

**Bold** text shows something you click, select or press: click **Install Now**; press **Ctrl**+**Alt**+**T**. A sequence of menus is written **Menu ▸ Administration ▸ Timeshift**. The **Super** key is the key with the Windows logo on most keyboards.

`Monospaced text` shows commands, file names and folder paths. Commands you can type appear in their own box:

```bash
sudo apt update
```

Terminal output that is labelled *Example output (yours will differ)* is illustrative. Your computer will show different names, sizes and numbers.

Text marked **[VERIFY]** in pre-publication drafts indicates a detail that is checked again against the final software release before printing.

### The six callout boxes

> **ℹ IMPORTANT** — Information you need in order to succeed.

> **⚙ TECHNICAL NOTE** — Background detail for the curious. You can skip it.

> **⚠ DATA LOSS WARNING** — The next step can erase or overwrite data. Stop and check your backup first.

> **🔒 SECURITY WARNING** — The next step affects the security of your computer or data. Read the trade-off before you continue.

> **✔ BEGINNER TIP** — A shortcut or habit that makes life easier.

> **⛭ ADVANCED PROCEDURE** — Optional. Intended for confident readers who accept the additional risk.

### Companion resources

Printable checklists, a command reference, the 30-day plan and an errata page are available free at **[COMPANION PAGE URL — AD-10]**.

\newpage

## Acknowledgements

*[ACKNOWLEDGEMENTS — AUTHOR TO SUPPLY (AD-13). Consider acknowledging the Linux Mint, Debian, Ubuntu and wider free-software communities, test readers and technical reviewers — by name only with their permission.]*
