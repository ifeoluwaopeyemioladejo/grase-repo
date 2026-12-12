# CR-07 Dual-Boot Preparation Checklist
*Chapter 11. Complete every item in Windows before installing Linux.*

- [ ] Full backup and **disk image** made and verified
- [ ] Windows fully updated; no pending restarts
- [ ] BitLocker / Device Encryption status known; recovery key saved off the PC and tested-readable
- [ ] (If BitLocker on) protection suspended before changing partitions, per Ch 11 — remember to resume afterwards
- [ ] Fast Startup turned off (Control Panel ▸ Power Options ▸ Choose what the power buttons do)
- [ ] Windows partition shrunk **from Windows Disk Management**, leaving at least ____ GB unallocated (recommended 50 GB+ for Linux)
- [ ] Firmware mode noted: ☐ UEFI ☐ Legacy (both systems must use the same mode)
- [ ] Secure Boot state noted (leave on)
- [ ] EFI System Partition located (FAT32, ~100–500 MB) — **will not be formatted**
- [ ] Partition plan written down: root `/` size ____ (ext4) in the free space; ESP mounted at `/boot/efi` without formatting
- [ ] Windows and Linux both boot after installation
- [ ] Clock mismatch fixed if Windows shows the wrong time (Ch 11)
- [ ] BitLocker protection resumed (if suspended)
