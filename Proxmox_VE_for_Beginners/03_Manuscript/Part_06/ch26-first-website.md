# Chapter 26 — Hosting Your First Website {#ch26}

A website is often the first service people want to run themselves, and it is a perfect way to practise the skills from Chapter 25. In this chapter you publish a small static website for HT Lab from an **nginx** container on vm-docker01 (192.168.10.110). You will organise the site as a Compose stack, add a custom nginx configuration with a health-check page, give the site an internal name in the `htlab.internal` domain, prepare the public DNS record for `www.example.com`, and learn how to read its logs and check that it is healthy.

You will deliberately stop short of exposing the site to the internet. Doing that properly requires HTTPS, and HTTPS is the subject of Chapter 27, where Traefik takes over the public side. Here you build and test everything on the inside first — a habit worth keeping for every service you deploy.

## 26.1 Learning objectives

After this chapter you will be able to:

- explain what a web server does and what "static website" means;
- deploy nginx as a Compose stack with bind-mounted content and configuration;
- add a container health check and read its status;
- reach the site by IP address and by an internal DNS name;
- describe the public DNS records needed for `www.example.com` and why HTTPS comes next;
- view and follow web-server logs with `docker compose logs`;
- carry out basic monitoring checks;
- install nginx or Apache directly in a guest as an alternative to Docker.

**Prerequisites**

- vm-docker01 with Docker Engine and the Compose plugin, and the `/opt/stacks` layout (Chapter 25).
- DNS concepts and access to your router's local DNS settings (Chapter 19).
- An admin PC on the HT Lab network (or connected through WireGuard, Chapter 23).

## 26.2 Web servers and static sites

A **web server** listens for requests using the Hypertext Transfer Protocol (HTTP) — normally on TCP port 80, or 443 for HTTPS, the encrypted version — and returns files or generated content. A **static website** is one where the server simply returns files exactly as they are stored: HyperText Markup Language (HTML) pages, Cascading Style Sheets (CSS), images and JavaScript. There is no database and no server-side program, which makes static sites fast, cheap to run and very hard to attack. Many organisations' brochure sites, documentation portals and personal blogs (built with static-site generators) work this way.

**nginx** (pronounced "engine-x") is a widely used, efficient web server and reverse proxy. Its official Docker image is small, especially the Alpine Linux variant, and serves files from `/usr/share/nginx/html` by default.

## 26.3 Planning the website stack

The stack lives at `/opt/stacks/website` and contains:

| Path | Purpose |
|---|---|
| `compose.yaml` | Defines the nginx service |
| `html/` | Website files (bind-mounted read-only) |
| `nginx/default.conf` | nginx server configuration (bind-mounted read-only) |

Table 26.1 — Website stack layout

Everything that defines the site is in one directory, so backing it up or moving it to another Docker host means copying one folder. Because the content is a bind mount, you can update the site by editing files in `html/` — no rebuild or restart is required for static content.

## 26.4 Creating the content

Connect to vm-docker01 as `htadmin` and create the directories:

```bash
mkdir -p /opt/stacks/website/{html,nginx}
cd /opt/stacks/website
```

Create a simple home page at `html/index.html`:

```html
<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>HT Lab</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Welcome to HT Lab</h1>
    <p>This page is served by nginx in a Docker container
       on vm-docker01, running on Proxmox VE.</p>
  </main>
</body>
</html>
```

Add a small stylesheet at `html/style.css`:

```css
body { font-family: system-ui, sans-serif; margin: 0;
       background: #f4f4f4; color: #222; }
main { max-width: 40rem; margin: 4rem auto; padding: 2rem;
       background: #fff; border: 1px solid #ccc; }
```

And a custom "not found" page at `html/404.html` so that visitors who mistype a link see something friendlier than the default:

```html
<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">
<title>Not found</title></head>
<body><h1>Page not found</h1>
<p><a href="/">Return to the HT Lab home page</a></p></body></html>
```

## 26.5 The nginx configuration

The official image works without any configuration, but a short file of your own lets you turn off version disclosure, add a health-check address and use your custom error page. Create `nginx/default.conf`:

```nginx
server {
    listen 80;
    server_name www.example.com www.htlab.internal;

    root /usr/share/nginx/html;
    index index.html;

    # Do not advertise the nginx version in headers/error pages
    server_tokens off;

    # Basic security headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Lightweight health-check endpoint for monitoring
    location = /healthz {
        access_log off;
        default_type text/plain;
        return 200 "ok\n";
    }

    location / {
        try_files $uri $uri/ =404;
    }

    error_page 404 /404.html;
}
```

Line by line, the important parts are:

- **`listen 80`** — nginx listens on port 80 *inside the container*. Which port the outside world uses is decided by Docker (now) or Traefik (Chapter 27).
- **`server_name`** — the host names this site answers to. Requests for other names fall back to the first server block, which here is the same one; that is fine for a single site.
- **`server_tokens off`** — hides the exact nginx version, giving attackers slightly less information.
- **`location = /healthz`** — returns the text `ok` with status 200. Monitoring tools (Docker's health check now, Uptime Kuma in Chapter 29) can call it cheaply.
- **`try_files $uri $uri/ =404`** — serve the requested file or directory, or return 404.

## 26.6 The Compose file

Create `compose.yaml`:

```yaml
services:
  web:
    image: nginx:stable-alpine
    container_name: website
    restart: unless-stopped
    ports:
      - "8080:80"     # internal testing only; removed in Chapter 27
    volumes:
      - ./html:/usr/share/nginx/html:ro
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro
    environment:
      TZ: Europe/London
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://127.0.0.1/healthz"]
      interval: 30s
      timeout: 5s
      retries: 3
```

What each part does:

- **`image: nginx:stable-alpine`** — the nginx "stable" branch on Alpine Linux. Once the site works, replace it with the exact version shown on Docker Hub (for example `nginx:1.x.y-alpine`) so that updates happen only when you choose (Section 25.9).
- **`container_name: website`** — a fixed, readable name for `docker` commands. Without it Compose generates one such as `website-web-1`.
- **`restart: unless-stopped`** — start the container when Docker starts (after a VM reboot) unless you stopped it deliberately.
- **`ports: "8080:80"`** — publish container port 80 as port 8080 on the VM, for testing from the LAN. Remember from Chapter 25 that published ports bypass firewalls inside the VM; the Proxmox firewall on VM 110 (outside the VM) admits 8080 only through the temporary rule described below, and the line is removed in Chapter 27.
- **`volumes`** — the content and configuration are bind-mounted read-only.
- **`healthcheck`** — every 30 seconds Docker runs `wget` inside the container against `/healthz`. The Alpine-based image includes BusyBox `wget`, so no extra tools are needed. After three consecutive failures the container is marked *unhealthy*.

The companion file `06_Companion_Resources/examples/docker/website/compose.yaml` contains the final version of this stack, ready for Traefik, with the testing port shown as a comment.

::: note
VM 110's firewall (security groups `admin` and `webserver` from Chapter 22) allows only SSH, ping, HTTP and HTTPS. While you test, add a temporary rule on VM 110 — direction in, action ACCEPT, protocol tcp, destination port 8080, source `lan_net` — with the comment `TEMP website test, remove in Ch 27`, and delete it in Chapter 27.
:::

Start the stack:

```bash
docker compose up -d
docker compose ps
```

```text
Example output (illustrative — your values will differ)
NAME      IMAGE                 COMMAND                  SERVICE   STATUS                    PORTS
website   nginx:stable-alpine   "/docker-entrypoint.…"   web       Up 40 seconds (healthy)   0.0.0.0:8080->80/tcp
```

The status first shows `(health: starting)` and changes to `(healthy)` after the first successful check.

## 26.7 Viewing the site on the internal network

### 26.7.1 By IP address

From your admin PC, browse to:

```text
http://192.168.10.110:8080/
```

You should see the HT Lab welcome page. Try `http://192.168.10.110:8080/missing` to see the custom 404 page, and `http://192.168.10.110:8080/healthz` to see `ok`.

::: {.screenshot id="fig-26-01"}
**Figure 26.1 —** The HT Lab welcome page served from vm-docker01, viewed in a browser on the admin PC.
*Capture:* Browser at http://192.168.10.110:8080/ showing "Welcome to HT Lab" heading; address bar visible.
:::

From the command line on any Linux machine, `curl` shows the response headers, which is useful for checking configuration:

```bash
curl -I http://192.168.10.110:8080/
```

```text
Example output (illustrative — your values will differ)
HTTP/1.1 200 OK
Server: nginx
Content-Type: text/html
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```

Notice the `Server:` header shows `nginx` without a version number — `server_tokens off` at work.

### 26.7.2 By internal name

People remember names better than addresses. In Chapter 19 you learned that HT Lab's router (192.168.10.1) provides local DNS for the `htlab.internal` domain. Add a host record there:

| Name | Type | Value |
|---|---|---|
| `www.htlab.internal` | A | 192.168.10.110 |
| `docker01.htlab.internal` | A | 192.168.10.110 |

Table 26.2 — Internal DNS records for the website

The exact screen differs from router to router; look for "Local DNS", "DNS host records" or "Static DNS". If your router cannot do this, add the line `192.168.10.110 www.htlab.internal` to the admin PC's hosts file as a temporary measure (`C:\Windows\System32\drivers\etc\hosts` on Windows, `/etc/hosts` on Linux and macOS).

::: {.screenshot id="fig-26-02"}
**Figure 26.2 —** Router local DNS settings with an A record for www.htlab.internal pointing to 192.168.10.110.
*Capture:* Router web interface, local DNS / host records page. Generic router; hide the router model and any real public IP.
:::

Check resolution and browse to `http://www.htlab.internal:8080/`:

```bash
nslookup www.htlab.internal 192.168.10.1
```

## 26.8 Preparing public DNS

For the outside world to find the site, the public domain needs DNS records pointing at HT Lab's public IP address, 203.0.113.10. You manage these at your **DNS provider** — often the company you registered the domain with. HT Lab uses the reserved documentation domain `example.com`; substitute your own domain.

| Name | Type | Value | Purpose |
|---|---|---|---|
| `example.com` | A | 203.0.113.10 | Apex (bare) domain |
| `www.example.com` | A or CNAME | 203.0.113.10 or `example.com` | Website |
| `app.example.com` | A | 203.0.113.10 | Sample application (Ch 27) |
| `status.example.com` | A | 203.0.113.10 | Status page (Ch 27, 29) |

Table 26.3 — Public DNS records for HT Lab (documentation values)

::: {.screenshot id="fig-26-03"}
**Figure 26.3 —** DNS provider control panel showing A records for example.com and www.example.com pointing to 203.0.113.10.
*Capture:* Any DNS provider's record editor with the four records from Table 26.3. Use only documentation values; hide account details.
:::

A few practical points:

- **Time to live (TTL).** Each record has a TTL telling resolvers how long to cache it. Use a short TTL (for example 300 seconds) while setting up, so mistakes are corrected quickly; raise it later.
- **Dynamic public IP.** Many home and small-office connections have a public IP address that changes. If yours does, use your router's or DNS provider's dynamic DNS feature, or ask your provider for a static address.
- **IPv6.** If your connection has IPv6, you may also add AAAA records — but only once the services are reachable over IPv6 and protected by your firewall. Leaving an AAAA record pointing at nothing makes the site appear broken for IPv6 users.
- **Split DNS.** Inside the lab, `www.example.com` will resolve to the public address, and many routers cannot "loop back" (hairpin) traffic to their own public address. Chapter 27 shows how to add internal overrides so that LAN clients reach Traefik directly.

You can create the public records now — they do no harm on their own — but **do not forward any ports on the router yet.** Serving a public site over plain HTTP is no longer acceptable: browsers mark it "Not secure", forms can be intercepted, and you would be advertising an unprotected service. Chapter 27 adds Traefik and HTTPS first, then opens ports 80 and 443.

## 26.9 Logs

The official nginx image sends its access and error logs to the container's standard output and standard error, which Docker captures (with the rotation you configured in Section 25.5.1). Read them with Compose from the stack directory:

```bash
docker compose logs web             # everything so far
docker compose logs --tail 50 web   # last 50 lines
docker compose logs -f web          # follow live; Ctrl+C to stop
docker compose logs --since 1h web  # last hour
```

An access-log line looks like this:

```text
Example output (illustrative — your values will differ)
192.168.10.50 - - [04/Dec/2026:10:15:02 +0000] "GET / HTTP/1.1" 200 412 "-" "Mozilla/5.0 ..."
```

The fields are: client address, identity and user (unused), time, request line, HTTP status, bytes sent, referring page and the browser's user agent. Status codes in the 200s mean success, 300s redirects, 400s client errors (404 not found, 403 forbidden) and 500s server errors.

::: {.screenshot id="fig-26-04"}
**Figure 26.4 —** `docker compose logs -f web` following live access-log entries while a browser loads the site.
*Capture:* SSH session to vm-docker01 in /opt/stacks/website running the follow command; refresh the page in a browser twice.
:::

::: tip
After Chapter 27, requests arrive through Traefik, so nginx logs Traefik's container address as the client. Traefik's own access log then becomes the place to see real visitor addresses.
:::

## 26.10 Basic monitoring

Before setting up full monitoring in Chapter 29, get into the habit of three quick checks:

1. **Is the container running and healthy?** `docker compose ps` shows `Up ... (healthy)`. `docker inspect --format '{{.State.Health.Status}}' website` prints just the health state.
2. **Does it answer?** `curl -fsS http://127.0.0.1:8080/healthz` on vm-docker01 prints `ok`; the `-f` makes `curl` exit with an error code on HTTP errors, so it is suitable for scripts.
3. **Is the VM healthy?** In the Proxmox web interface, **110 (vm-docker01) › Summary** shows CPU, memory, network and disk input/output graphs. A static site barely registers; a sudden spike in network traffic is worth investigating.

`docker stats --no-stream` shows the CPU and memory each container is using at that moment.

::: {.screenshot id="fig-26-05"}
**Figure 26.5 —** vm-docker01 Summary page in Proxmox showing CPU, memory and network graphs.
*Capture:* 110 (vm-docker01) › Summary, time frame "Hour (average)", while the website is idle.
:::

## 26.11 Updating the site

Because `html/` is bind-mounted, publishing a new version is simply copying files into it — for example from your PC with `scp` or `rsync`:

```bash
rsync -av --delete ./site-build/ \
  htadmin@192.168.10.110:/opt/stacks/website/html/
```

::: warning
**`rsync --delete` removes files.** Anything in `html/` on the server that is not in your local `site-build/` folder is deleted. *Check first:* run the same command with `--dry-run` and read the list. *Recover:* restore `html/` from the vm-docker01 backup, or keep your site in Git so the folder can always be regenerated.
:::

Changes to `nginx/default.conf` need nginx to reload. Test the configuration first, then reload without dropping connections:

```bash
docker compose exec web nginx -t
docker compose exec web nginx -s reload
```

## 26.12 Alternative: nginx or Apache directly in a guest

Docker is not the only way. For a single static site you can install a web server directly in a Debian VM or LXC container. For example, in a small unprivileged container:

```bash
apt update
apt install nginx
# content lives in /var/www/html
systemctl status nginx
```

Or with the Apache HTTP Server:

```bash
apt update
apt install apache2
# content lives in /var/www/html
systemctl status apache2
```

Both are mature, well documented in Debian and receive security updates through `apt`. The trade-offs, compared with the Docker approach HT Lab uses, are summarised in Table 26.4.

| Aspect | Web server in a guest | nginx in Docker |
|---|---|---|
| Updates | `apt` with the OS | Pull new image |
| Isolation | One guest per site (or shared) | Container per site in one VM |
| Fits with Traefik | Traefik routes to guest IP | Traefik discovers via labels |
| Portability | Copy config and content | Copy stack directory |

Table 26.4 — Comparing a native web server with a containerised one

HT Lab uses Docker because the same pattern will serve the sample application and Uptime Kuma, and Traefik can discover all of them automatically.

## 26.13 Security and safety considerations

- **No public exposure without HTTPS.** Keep ports 80/443 closed on the router until Chapter 27.
- **Read-only mounts.** The container cannot modify its own content or configuration, which limits the damage of a compromise.
- **Static means small attack surface.** There is no database or server-side code to exploit; keep it that way unless you need dynamic features.
- **Hide version information** and keep the image updated with the routine from Chapter 25.
- **Remove temporary access.** Delete the testing port 8080 and its Proxmox firewall rule once Traefik is in place.

## 26.14 Common mistakes

- Placing files in `/opt/stacks/website/` instead of `html/`, so nginx returns 404 or its default page.
- File permissions too strict for nginx to read: files need to be world-readable (`chmod -R a+rX html`).
- Editing `default.conf` and forgetting to reload, or reloading without `nginx -t` first.
- Creating a public AAAA record when IPv6 is not configured.
- Forwarding port 80 "just to test" and forgetting to close it.

## 26.15 Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Browser cannot connect to :8080 | Container stopped, Proxmox firewall blocks 8080 | `docker compose ps`; add temporary firewall rule |
| nginx welcome page instead of HT Lab page | Bind mount path wrong | Check `volumes:` and `ls html/` |
| 403 Forbidden | Content not readable or no `index.html` | `chmod -R a+rX html`; check file name |
| Container `unhealthy` | `/healthz` missing from config, or nginx failing | `docker compose logs web`; `nginx -t` |
| `www.htlab.internal` does not resolve | Record missing, PC uses another DNS server | `nslookup www.htlab.internal 192.168.10.1` |
| Container exits immediately | Syntax error in `default.conf` | `docker compose logs web` shows the line |

Table 26.5 — Website troubleshooting

## 26.16 Practical exercise — publish the HT Lab site internally

1. Create `/opt/stacks/website` with `html/` and `nginx/` as described.
2. Write `index.html`, `style.css`, `404.html` and `nginx/default.conf`.
3. Write `compose.yaml` and start the stack; wait for `(healthy)`.
4. Browse to the site by IP; test `/healthz` and a missing page.
5. Add `www.htlab.internal` to your router's local DNS and browse by name.
6. Create the four public DNS records in Table 26.3 (with your own domain, or simply document them if you do not own one).
7. Follow the logs while loading the site from two devices; identify each device's address in the log.
8. Change the heading in `index.html` and reload the browser — no restart required.
9. Replace `stable-alpine` with an exact version tag, run `docker compose pull && docker compose up -d`, and confirm the site still works.

## 26.17 Verification checklist

- [ ] `/opt/stacks/website` contains `compose.yaml`, `html/` and `nginx/default.conf`.
- [ ] `docker compose ps` shows the container `Up (healthy)`.
- [ ] The site loads at `http://192.168.10.110:8080/` and `http://www.htlab.internal:8080/`.
- [ ] `/healthz` returns `ok`; unknown paths show the custom 404 page.
- [ ] Response headers show `Server: nginx` with no version.
- [ ] Public DNS records exist (or are documented) for `www`, `app` and `status`.
- [ ] No ports are forwarded on the router yet.
- [ ] The image tag is pinned.

## 26.18 Chapter summary

You deployed a static website as a Compose stack on vm-docker01, with content and configuration bind-mounted read-only, a health-check endpoint, hidden version information and a custom error page. You reached the site by IP and by an internal `htlab.internal` name, prepared the public DNS records for `example.com`, and learned to read the logs and perform basic health checks. You also saw how to run nginx or Apache directly in a guest. The site is ready for the world — but only once it can be served securely. In Chapter 27 you add Traefik, obtain Let's Encrypt certificates and finally open ports 80 and 443.

## 26.19 Review questions

1. What makes a website "static", and why does that reduce its attack surface?
2. In the Compose file, what does `"8080:80"` mean, and why is it only temporary in HT Lab?
3. Why are `html/` and `default.conf` mounted with `:ro`?
4. What does the `healthcheck` section do, and how can you see its result?
5. Which DNS record would you create internally for the site, and which publicly?
6. Why does HT Lab not forward port 80 on the router in this chapter?
7. Which command shows the last 50 lines of the website's log?
8. How do you safely apply a change to `default.conf`?
9. Give one advantage and one disadvantage of installing nginx directly in a guest rather than in Docker.
