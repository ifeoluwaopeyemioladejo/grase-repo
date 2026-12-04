# Chapter 37 — Monitoring and Troubleshooting {#ch37}

In Chapter 29 you added Uptime Kuma to `vm-docker01` so that HT Lab tells you when a website stops answering. That is outside-in monitoring: it notices symptoms. This chapter adds the inside view — the graphs, logs, task records and disk health data that Proxmox Virtual Environment (Proxmox VE) and Debian already collect — and teaches a methodical way to use them when something goes wrong.

You will learn where Proxmox VE keeps its performance history, how to read the system log and task log, how to check disk health with Self-Monitoring, Analysis and Reporting Technology (SMART), and which dozen Linux commands answer most "what is happening on this server?" questions. You will also see how to send metrics to an external time-series database, and you will finish by running a structured troubleshooting exercise on HT Lab.

## 37.1 Learning objectives

By the end of this chapter you will be able to:

- Read the node and guest performance graphs and choose an appropriate timeframe.
- Find and filter the system log and the task history in the web interface and on the command line.
- Identify failed services with `systemctl`.
- Check disk health with the Disks view and `smartctl`, and confirm that `smartd` will email warnings.
- Use `top`, `htop`, `free`, `df`, `du`, `journalctl`, `ip`, `ss` and `iostat` to investigate a problem.
- Explain what an external metric server does and when you would add one.
- Apply a six-step troubleshooting method.

Prerequisites:

- `pve01` with HT Lab guests running (Parts Four to Six).
- Email notifications configured in Chapter 8 to `alerts@example.com` (or your own address).
- Chapter 36, for the meaning of CPU, memory and IO pressure.

## 37.2 What Proxmox VE monitors for you

Proxmox VE records performance statistics continuously. The `pvestatd` service gathers data on the node, every guest and every storage, and stores it in round-robin database (RRD) files. An RRD file has a fixed size: it keeps fine-grained recent data and progressively coarser older data, so it never grows. That makes the graphs cheap to keep but means you cannot zoom into a minute-by-minute view of last month.

You find the graphs on the **Summary** panel of the node, of each guest, and of each storage. A selector at the top right chooses the timeframe — *Hour*, *Day*, *Week*, *Month* or *Year* — and whether each point shows the *average* or *maximum* for its interval. Use **maximum** when looking for short spikes (a backup saturating the disks for ten minutes vanishes in a daily average) and **average** when looking at trends.

Node graphs include:

- **CPU usage** and **IO delay** — processor utilisation, and the share of time spent waiting for storage.
- **Server load** — the Linux load average.
- **Memory usage** — used versus total RAM, and swap.
- **Network traffic** — in and out on the node.
- **Pressure** — new in Proxmox VE 9: CPU, memory and IO pressure stall information (PSI), described in Chapter 36.

Guest graphs show CPU, memory, network and disk input/output per guest, and in Proxmox VE 9 the guest's own pressure metrics. Storage graphs show capacity used over time — the single most useful graph for predicting when `tank-zfs` or `pbs01-store1` will fill up.

::: {.screenshot id="fig-37-01"}
**Figure 37.1 —** pve01 Summary panel with the timeframe selector open.
*Capture:* Datacenter → pve01 → Summary, timeframe drop-down expanded showing Hour/Day/Week/Month/Year and average/maximum choices.
:::

::: tip
Make a habit of glancing at the node Summary on **Week (maximum)** once a week. Over a few weeks you will learn what "normal" looks like for HT Lab, which is the most valuable knowledge you can have when something becomes abnormal.
:::

### 37.2.1 Reading the graphs together

Individual graphs rarely explain a problem; patterns across graphs do. Some combinations worth recognising:

- **High CPU, low IO delay, high CPU pressure** — guests want more processor time than exists. See Chapter 36 on overcommit.
- **Moderate CPU, high IO delay, high IO pressure** — storage is the bottleneck, usually HDDs serving VM disks or a backup running.
- **Memory near 100%, swap rising, memory pressure non-zero** — the host is short of memory; check guest allocations and the ZFS Adaptive Replacement Cache (ARC).
- **Memory near 100%, no swap, no pressure** — often just ARC and cache using spare memory; normally harmless (Chapter 40).
- **Network flat-lining at about 110–118 MB/s** — a 1 Gigabit link is saturated.

## 37.3 Logs and tasks

### 37.3.1 The task log

Every action you perform through Proxmox VE — starting a VM, running a backup, creating a container, migrating a disk — runs as a **task**. Tasks appear in the panel at the bottom of the web interface; double-click any task to see its full output and status. **Datacenter → pve01 → Task History** lists older tasks, filterable by type, user and status.

The task log is the first place to look when a GUI action fails, because the red "Error" status line in the panel is usually a summary; the full task output contains the real reason. On the command line, task logs are stored under `/var/log/pve/tasks/`, and you can list recent ones with:

```bash
pvenode task list --limit 20
pvenode task log <UPID>
```

A UPID (unique process ID) is the long identifier shown for each task, such as `UPID:pve01:...:vzdump:...:root@pam:`.

::: {.screenshot id="fig-37-02"}
**Figure 37.2 —** Task details window for a failed backup task.
*Capture:* Double-click a vzdump task with status "Error" (create one deliberately, for example by backing up to a disabled storage) and show the Output tab.
:::

### 37.3.2 The system log

Under **Datacenter → pve01 → System → System Log** (labelled *Syslog* in older releases), the web interface shows the host's system journal, with filters for time range, priority and unit. It includes messages from the kernel, Proxmox VE services, SSH logins, storage, networking and the cluster file system.

The command-line equivalent is `journalctl`, the reader for the systemd journal. Useful forms are:

```bash
# Whole journal, newest at the end, jump to the end
journalctl -e

# Since the current boot only
journalctl -b

# The previous boot (useful after an unexpected restart)
journalctl -b -1

# Only errors and worse
journalctl -p err -b

# One service, for example the web proxy
journalctl -u pveproxy --since "1 hour ago"

# A time window
journalctl --since "2026-12-04 00:30" --until "2026-12-04 01:30"

# Follow new messages as they arrive (Ctrl+C to stop)
journalctl -f

# Kernel messages only
journalctl -k -b
```

`journalctl --list-boots` shows the boots recorded. If it shows only the current boot, the journal is not being kept on disk; Chapter 40 explains how to enable persistent storage so that the previous boot's messages survive a crash.

Inside Debian guests, exactly the same `journalctl` commands apply. In Windows guests, use Event Viewer.

### 37.3.3 Failed services

systemd tracks the state of every service. A quick health check on the host — and in any Linux guest — is:

```bash
systemctl --failed
```

Example output (illustrative — your values will differ):

```text
  UNIT              LOAD   ACTIVE SUB    DESCRIPTION
● smbd.service      loaded failed failed Samba SMB Daemon

1 loaded units listed.
```

On a healthy Proxmox VE host the list should be empty. For each failed unit, look at its status and recent log:

```bash
systemctl status pveproxy
journalctl -u pveproxy -b --no-pager | tail -50
```

The core Proxmox VE services worth recognising are `pve-cluster` (the configuration file system mounted at `/etc/pve`), `pvedaemon` (the API worker), `pveproxy` (the web interface on port 8006), `pvestatd` (statistics), `pve-firewall` and `pvescheduler` (scheduled backups and replication).

## 37.4 Storage health and SMART

Disks fail. HDDs wear mechanically; SSDs wear out flash cells. SMART is a monitoring system built into drives that records error counts, temperatures and wear indicators, and can run self-tests. Proxmox VE installs `smartmontools`, which provides the `smartctl` command and the `smartd` monitoring service.

### 37.4.1 SMART in the web interface

Open **Datacenter → pve01 → Disks**. Every physical disk is listed with its type, size, usage and a **S.M.A.R.T.** column showing *PASSED*, *FAILED* or unknown. Select a disk and click **Show S.M.A.R.T. values** to see the attribute table (for HDDs and SATA SSDs) or the health log (for NVMe drives).

::: {.screenshot id="fig-37-03"}
**Figure 37.3 —** Disks view on pve01 showing the NVMe drive and both HDDs with S.M.A.R.T. status.
*Capture:* Datacenter → pve01 → Disks, all three disks visible with S.M.A.R.T. column. Serial numbers may be blurred.
:::

::: {.screenshot id="fig-37-04"}
**Figure 37.4 —** S.M.A.R.T. values for one HDD in the tank mirror.
*Capture:* Select /dev/sda → Show S.M.A.R.T. values, attribute table visible including Reallocated_Sector_Ct and Current_Pending_Sector.
:::

### 37.4.2 SMART on the command line

```bash
# Full report for the first HDD
smartctl -a /dev/sda

# NVMe drive
smartctl -a /dev/nvme0

# Start a short self-test (a few minutes, runs in the drive itself)
smartctl -t short /dev/sda

# Read the self-test results afterwards
smartctl -l selftest /dev/sda
```

Self-tests run inside the drive firmware while the disk remains in use, so they are safe on a live system; they may slow the drive slightly. A *long* test (`-t long`) reads the whole surface and can take hours on a 2 TB HDD.

The attributes worth watching on HDDs are:

| Attribute | Meaning | Concern |
|---|---|---|
| Reallocated_Sector_Ct | Sectors remapped to spares | Any increase over time |
| Current_Pending_Sector | Sectors awaiting remap after read errors | Any non-zero value |
| Offline_Uncorrectable | Sectors that could not be read in tests | Any non-zero value |
| UDMA_CRC_Error_Count | Errors on the cable/link | Rising: replace cable |
| Temperature_Celsius | Drive temperature | Consistently above ~50 °C |

Table 37.1 — HDD SMART attributes to watch

For NVMe drives, look at *Critical Warning* (should be 0), *Percentage Used* (wear estimate), *Media and Data Integrity Errors* and *Available Spare*.

::: note
A *PASSED* overall status only means the drive has not crossed its manufacturer's failure thresholds. Drives often fail while still reporting *PASSED*. Trends in the individual attributes, ZFS checksum errors (`zpool status`) and your backups are what really protect you.
:::

### 37.4.3 smartd email alerts

The `smartd` service monitors drives in the background and, by default on Debian, sends mail to `root` when it detects a problem. Because Chapter 8 configured Proxmox VE notifications so that mail for `root` reaches `alerts@example.com`, smartd warnings should arrive there too. Confirm the service is running:

```bash
systemctl status smartd
```

The configuration is `/etc/smartd.conf`. The default `DEVICESCAN` line monitors all detected disks. To schedule regular self-tests — for example a short test every day at 02:00 and a long test every Saturday at 03:00 — and to send a test email on startup, you could replace it with:

```conf
DEVICESCAN -a -o on -S on -n standby,q \
  -s (S/../.././02|L/../../6/03) -m root -M test
```

Restart with `systemctl restart smartd`, check that the test email arrives, then remove `-M test` and restart again. If no email arrives, revisit the notification settings in Chapter 8 before trusting smartd to warn you.

ZFS has its own event daemon, `zed`, which reports pool problems such as a degraded mirror by mail to `root`. Chapter 11 covered `zpool status` and scrubs; include both in your weekly checks (Chapter 39).

## 37.5 Essential command-line tools

You can do a remarkable amount of diagnosis with a handful of standard commands. All of them are read-only.

### 37.5.1 Processes: `top` and `htop`

`top` is always installed. Press `1` to show each CPU, `M` to sort by memory, `P` by CPU, `q` to quit. On the host, each VM appears as a `kvm` process, and you can match its process ID (PID) to a VM ID with `qm list` or by reading `/var/run/qemu-server/<vmid>.pid`. Inside a VM, the `st` value (steal) shows time the host withheld.

`htop` is friendlier, with colour bars and scrolling. Install it on the host with `apt install htop` if you want it. Press `F6` to choose a sort column and `F10` to quit.

### 37.5.2 Memory: `free -h`

```bash
free -h
```

Example output (illustrative — your values will differ):

```text
               total        used        free      shared  buff/cache   available
Mem:            31Gi        24Gi       1.2Gi        98Mi       6.1Gi       6.6Gi
Swap:          8.0Gi       256Mi       7.7Gi
```

Look at **available**, not **free**: available includes cache the kernel can drop. Note that the ZFS ARC counts as *used*, not as cache, in this output, which is why ZFS hosts often look fuller than they are.

### 37.5.3 Disk space: `df -h` and `du`

```bash
# Filesystem usage
df -h

# Which directories under /var are largest (one level deep)
du -xh --max-depth=1 /var | sort -h
```

`df` shows mounted filesystems such as `/`, `/mnt/data-hdd` and ZFS datasets. It does **not** show free space inside the `local-lvm` thin pool; for that use `lvs` (Section 37.5.6) or the storage Summary in the GUI. The `-x` flag stops `du` crossing into other filesystems, which matters on a host with network mounts.

### 37.5.4 Network: `ip` and `ss`

```bash
# Interfaces, their state and addresses
ip -br addr

# Routing table (check the default gateway is 192.168.10.1)
ip route

# Link state and errors on eno1
ip -s link show eno1

# Listening TCP and UDP ports and the owning process
ss -tulpn
```

On `pve01` you should see `pveproxy` listening on port 8006 and `sshd` on port 22. `ss` is the modern replacement for `netstat`.

### 37.5.5 Disk activity: `iostat` and `iotop` (optional)

These tools are not installed by default. `iostat` is in the `sysstat` package and `iotop` in its own package:

```bash
apt install sysstat iotop

# Extended statistics every 5 seconds
iostat -x 5

# Which processes are doing IO (run as root, press q to quit)
iotop -o
```

In `iostat -x`, watch `%util` (how busy each device is) and `r_await`/`w_await` (average milliseconds per request). An HDD sitting at near 100% utilisation with waits in the tens of milliseconds is saturated. For ZFS, `zpool iostat -v tank 5` gives a pool-level view.

### 37.5.6 Proxmox-specific status commands

```bash
pveversion -v        # versions of all Proxmox packages
pvesm status         # all storages, type, status and usage
qm list              # VMs and their state
pct list             # containers and their state
lvs                  # LVM volumes incl. thin pool Data% / Meta%
zpool status -x      # "all pools are healthy" or the problem
pvesh get /nodes/pve01/status   # node status from the API
```

## 37.6 External metric servers

The built-in RRD graphs are excellent for a single host but have limits: coarse long-term data, no custom dashboards, and no alerting rules. Proxmox VE can additionally send its statistics to an **external metric server**. Configure it under **Datacenter → Metric Server → Add**, where the supported types are **Graphite**, **InfluxDB** and, since Proxmox VE 9.0, **OpenTelemetry**. The definitions are stored in `/etc/pve/status.cfg`.

- **Graphite** receives data over UDP (or TCP) on port 2003 by default.
- **InfluxDB** can receive over UDP or, with InfluxDB 2.x-style servers, over HTTP(S) using an organisation, bucket and API token.

A typical design is InfluxDB plus Grafana for dashboards, running in a separate VM or on `vm-docker01`. In HT Lab this is optional. It becomes worthwhile when you have several nodes (Part Nine), want long-term history at full resolution, or need alerting on thresholds such as "IO delay above 10% for 15 minutes".

::: {.screenshot id="fig-37-05"}
**Figure 37.5 —** Datacenter → Metric Server → Add → InfluxDB dialog.
*Capture:* Dialog with Name `influx-lab`, Server `192.168.10.110`, Port 8086, Protocol HTTP, Organization and Bucket fields visible, token field empty. Cancel without saving.
:::

::: note
Metric servers receive information about every guest on the host. Treat the metric server as part of your management infrastructure: keep it on the management network, use HTTPS and tokens where supported, and do not expose its dashboards to the internet.
:::

Uptime Kuma (Chapter 29) and the optional Prometheus node exporter complement these: Uptime Kuma checks whether services answer, while metrics explain why they slowed down.

## 37.7 A systematic troubleshooting method

When something breaks, the temptation is to start changing settings at random. Resist it. A method keeps you calm and stops you making things worse:

1. **Define the problem precisely.** "The website is down" becomes "`https://www.example.com` returns a 502 error from outside since about 09:10; internal access to `vm-docker01` by SSH works."
2. **Establish what changed.** Updates, configuration edits, new guests, power events, expired certificates. Check `/var/log/apt/history.log`, the task history and your own notes.
3. **Gather evidence, top-down.** Host first (graphs, `systemctl --failed`, `journalctl -p err -b`, `df -h`, `zpool status -x`), then the guest, then the application. Write down what you see.
4. **Form one hypothesis** that explains all the evidence, and decide what observation would confirm or rule it out.
5. **Test with the smallest, reversible change.** Take a snapshot or backup first if the change touches a guest's data. Change one thing at a time.
6. **Verify and record.** Confirm the original symptom is gone, check nothing else broke, and write a short note: symptom, cause, fix, date. Over time these notes become your own runbook.

Figure 37.6 summarises the method as a reminder card for your HT Lab notes.

::: {.screenshot id="fig-37-06"}
**Figure 37.6 —** HT Lab troubleshooting notes page with the six-step method and a filled-in example entry.
*Capture:* Photograph or screenshot of the reader's notes template (from the companion maintenance checklist) with one completed example. Fictional data only.
:::

::: tip
Work from the bottom of the stack upwards: power and hardware, host network, host storage, Proxmox services, guest operating system, application. A failing disk can look like a database problem; a full root filesystem can look like a web interface problem.
:::

## 37.8 Practical walkthrough: a weekly health check

Do this on `pve01` now, then make it a weekly habit.

**In the web interface:**

1. Open **pve01 → Summary**, timeframe **Week (maximum)**. Note peak CPU, IO delay, memory and any non-zero pressure.
2. Open **Datacenter → Storage** (or each storage's Summary) and note usage of `local-lvm`, `tank-zfs` and `pbs01-store1`.
3. Open **pve01 → Disks** and confirm every disk shows *PASSED*.
4. Open **pve01 → Task History**, filter on status *Errors*, and investigate any failures from the past week, especially backup tasks.
5. Open **pve01 → System → System Log** and scroll through the last day looking for repeated warnings.

**On the command line:**

```bash
systemctl --failed
journalctl -p err -b --no-pager | tail -30
df -h
pvesm status
lvs
zpool status -x
smartctl -H /dev/sda
smartctl -H /dev/sdb
smartctl -H /dev/nvme0
```

The companion script `06_Companion_Resources/scripts/health-check.sh` runs these checks and more in one go, without changing anything, and prints a summary.

## 37.9 Security and safety considerations

- **Logs contain sensitive information** — usernames, IP addresses, sometimes paths and share names. Restrict who can read them; the *System Log* view requires `Sys.Syslog` privileges.
- **Diagnostic commands are read-only; fixes are not.** Separate the two mentally. Take a backup or snapshot before changing a guest.
- **Failed login messages** in the journal (`journalctl -u pveproxy`, `journalctl -u ssh`) can be the first sign of an attack. Chapter 38 covers this.
- **Do not paste full logs into public forums** without removing hostnames, IP addresses and tokens.
- **SMART self-tests are safe**, but avoid long tests during backup windows on HDDs, as both compete for the disk.

## 37.10 Common mistakes

- Looking at daily *average* graphs and missing ten-minute spikes.
- Treating `free` as the measure of spare memory instead of `available`.
- Using `df` to check the LVM-thin pool, which it cannot see.
- Trusting the SMART *PASSED* flag and ignoring rising reallocated sectors.
- Never testing whether smartd and ZFS alerts actually reach your inbox.
- Changing several settings at once, so you never learn which one fixed the problem.
- Reading only the red summary line of a failed task instead of opening its output.

## 37.11 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Graphs blank or with gaps | `pvestatd` stopped, or host was off | `systemctl status pvestatd`; restart it; gaps for downtime are normal |
| Pressure graphs empty for older dates | Data only collected since upgrading to 9.x | Expected; wait for history to accumulate |
| System Log view empty or errors | Journal service problem or permissions | `systemctl status systemd-journald`; check user privileges |
| `smartctl` reports "Unknown USB bridge" | Disk in a USB enclosure | Try `smartctl -d sat -a /dev/sdX`; prefer internal SATA |
| No smartd emails | Mail delivery not configured, or smartd stopped | Test with `-M test`; check Chapter 8 notifications |
| `journalctl -b -1` says no such boot | Journal not persistent | Enable persistent journal (Chapter 40) |
| Metric server receives nothing | Firewall, wrong port, UDP listener missing | Check `ss -tulpn` on the receiver and the Proxmox firewall rules |

Table 37.2 — Monitoring troubleshooting

## 37.12 Practical exercise: investigate a slow backup

1. Open the Task History and find last night's 01:00 backup job to `pbs01-store1`. Note the duration of each guest's backup.
2. Open the node Summary for the same night on **Day (maximum)** and note IO delay, IO pressure and network traffic during the backup.
3. Run `smartctl -a` on both `tank` HDDs and record reallocated and pending sectors.
4. Run a short SMART self-test on each HDD and read the result after five minutes.
5. Run `iostat -x 5` (after installing `sysstat`) while starting a manual backup of `ct-files01` (201), and note `%util` for each disk.
6. Using the six-step method, write a short note identifying the bottleneck (disk, network or PBS) and one improvement — for example, moving the job time, adding bandwidth limits, or a faster link to `pbs01`.
7. Configure smartd scheduled tests as in Section 37.4.3, confirm a test email arrives, then remove `-M test`.

## 37.13 Verification checklist

- [ ] I can switch node and guest graphs between timeframes and average/maximum.
- [ ] I can find the pressure graphs on the node Summary.
- [ ] I can open a task's full output from the task panel and Task History.
- [ ] I can view the System Log in the GUI and filter the journal with `-u`, `-b`, `-p` and `--since`.
- [ ] `systemctl --failed` on `pve01` shows no failed units.
- [ ] All disks show S.M.A.R.T. *PASSED* and I have recorded baseline attribute values.
- [ ] smartd is running and a test email reached `alerts@example.com`.
- [ ] I know which commands show thin pool usage and ZFS pool health.
- [ ] I have written down the six-step troubleshooting method in my HT Lab notes.

## 37.14 Chapter summary

Proxmox VE continuously records node, guest and storage statistics in RRD files and shows them on each Summary panel, with timeframes from an hour to a year and a choice of average or maximum. Proxmox VE 9 adds CPU, memory and IO pressure graphs that show whether work is waiting. Every GUI action is a task with a full log, and the system journal is available both in the Syslog view and through `journalctl`, which filters by unit, boot, priority and time. SMART data, visible in the Disks view and through `smartctl`, gives early warning of failing drives, and `smartd` and ZFS's `zed` can email you when something goes wrong — provided you test that the emails arrive. A small set of standard commands covers most investigations, external metric servers add long-term dashboards when you need them, and a disciplined six-step method turns troubleshooting from guesswork into a repeatable process.

## 37.15 Review questions

1. What is an RRD file, and why can you not see minute-by-minute data for last month?
2. When should you choose *maximum* rather than *average* on a Proxmox VE graph?
3. Where in the web interface do you find the full output of a failed task?
4. Write the `journalctl` command to show only error-level messages from the previous boot.
5. Which command lists failed systemd services, and what should it show on a healthy host?
6. Name three HDD SMART attributes that warn of impending failure.
7. Why is a SMART *PASSED* status not a guarantee that a disk is healthy?
8. Why does `df -h` not tell you how full `local-lvm` is, and what command does?
9. What does an external metric server add beyond the built-in graphs?
10. List the six steps of the troubleshooting method in order.
