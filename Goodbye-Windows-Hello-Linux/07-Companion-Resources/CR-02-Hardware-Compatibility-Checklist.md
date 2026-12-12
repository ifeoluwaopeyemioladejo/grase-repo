# CR-02 Hardware Compatibility Checklist (Chapter 5)
*Goodbye Windows, Hello Linux — companion resource. © HTREASURE LTD. Free to print for personal use. Generated from the manuscript; see the book for full explanations.*

Fill in this table for each computer you plan to move to Linux. It is also available as printable companion resource **CR-02**.

*Table 5.3 – Hardware compatibility checklist (companion resource CR-02)*

| Item | Where to find it (Windows) | Where to find it (Linux live) | Your value | OK? |
|---|---|---|---|---|
| Manufacturer and exact model | msinfo32 ▸ System Model | System Info / `inxi -Fxz` | | |
| Processor (64-bit, not ARM) | Settings ▸ System ▸ About | `inxi -Fxz` | | |
| RAM (2 GB min; 4 GB+ advised) | Task Manager ▸ Performance | System Info | | |
| Storage type and size | Task Manager ▸ Performance | `lsblk` (ROTA, TRAN) | | |
| Graphics chip and vendor | Device Manager ▸ Display adapters | `lspci -nnk` | | |
| Wi-Fi chip and vendor code | Device Manager ▸ Network adapters | `lspci -nnk` / `lsusb` | | |
| Bluetooth adapter | Device Manager ▸ Bluetooth | `lsusb` | | |
| Firmware: UEFI or legacy BIOS | msinfo32 ▸ BIOS Mode | `/sys/firmware/efi` test | | |
| Secure Boot state | msinfo32 ▸ Secure Boot State | `mokutil --sb-state` | | |
| Partition style: GPT or MBR | Disk Management ▸ Properties | `lsblk` (PTTYPE) | | |
| BitLocker / Device Encryption | `manage-bde -status` | `lsblk` (FSTYPE) | | |
| Recovery key saved? (Chapter 6) | account.microsoft.com | — | | |
| Must-have devices (printer, reader) | Device Manager | Test in live session | | |
