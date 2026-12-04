# Chapter 27 — Reverse Proxies and SSL Certificates {#ch27}

HT Lab now has a working website, and soon it will have more web services: a sample application and a status page. Each listens inside its own container, but your internet connection has only one public IP address (203.0.113.10) and only one port 443. How do three — or thirty — services share it, each with its own name and a valid certificate? The answer is a **reverse proxy**.

In this chapter you deploy **Traefik v3** on vm-docker01 as HT Lab's single front door. Traefik will receive every web request on ports 80 and 443, redirect plain HTTP to HTTPS, obtain and renew free certificates from **Let's Encrypt** automatically, and route `www.example.com`, `app.example.com` and `status.example.com` to the right containers. You will restrict the status page to the LAN and VPN, and only then forward ports 80 and 443 from the router. Throughout, one rule is absolute: **the Proxmox web interface on port 8006 is never routed through Traefik or forwarded from the router.**

## 27.1 Learning objectives

After this chapter you will be able to:

- explain what a reverse proxy does and why it simplifies hosting several services;
- explain TLS (Transport Layer Security), certificates and certificate authorities in plain terms;
- describe how Let's Encrypt validates domains using the HTTP-01 and DNS-01 challenges;
- deploy Traefik v3 with Docker Compose, a static configuration file and a dynamic file provider;
- route services using Docker labels, redirect HTTP to HTTPS and attach middlewares;
- restrict a route to trusted networks with the `ipAllowList` middleware;
- use the Let's Encrypt staging environment safely, then switch to production;
- explain TLS termination versus passthrough, and certificate renewal;
- protect the Docker socket that Traefik uses;
- recognise Nginx Proxy Manager as an alternative.

**Prerequisites**

- vm-docker01 with Docker and Compose (Chapter 25) and the website stack (Chapter 26).
- Public DNS records for `www`, `app` and `status` pointing to 203.0.113.10 (Section 26.8).
- Access to your router's port-forwarding settings (Chapter 19) and the Proxmox firewall rules for VM 110 (Chapter 25).
- The WireGuard VPN (Chapter 23) for testing the restricted status page from outside.

## 27.2 What a reverse proxy does

A *forward* proxy sits in front of clients and fetches web pages on their behalf. A **reverse proxy** sits in front of *servers*: clients connect to it, believing it is the website, and it passes each request on to the right internal service (the **backend**) and relays the answer back.

Figure 27.1 shows HT Lab's design.

![Figure 27.1 — HT Lab reverse-proxy architecture with Traefik on vm-docker01](../../05_Diagrams/svg/d14-reverse-proxy.svg){#fig-27-01}

The router forwards TCP 80 and 443 from 203.0.113.10 to vm-docker01 (192.168.10.110). Traefik reads the **Host** header of each request — the name the visitor typed — and chooses a route:

| Host name | Backend | Access |
|---|---|---|
| `www.example.com` | nginx website container | Public |
| `app.example.com` | sample application container | Public |
| `status.example.com` | Uptime Kuma container (Ch 29) | LAN and VPN only |

Table 27.1 — HT Lab routes

A reverse proxy gives you:

- **One public entry point.** Only Traefik publishes ports; backends publish none.
- **Centralised HTTPS.** Certificates are obtained, stored and renewed in one place.
- **Shared policies.** Redirects, security headers and access restrictions are defined once and attached to any route.
- **Name-based hosting.** Any number of sites share one IP address.

## 27.3 TLS and certificates in brief

**HTTPS** is HTTP carried inside **TLS**, the protocol that encrypts traffic and proves the server's identity. (Its predecessor was SSL, Secure Sockets Layer — hence the everyday phrase "SSL certificate", although SSL itself is long obsolete.) The proof of identity comes from a **certificate**: a signed statement binding a domain name to a public key. Browsers trust a certificate if it is signed by a **certificate authority (CA)** they already trust and if it is valid for the name in the address bar and not expired.

**Let's Encrypt** is a free, automated, non-profit CA. It issues domain-validated certificates through a protocol called ACME (Automatic Certificate Management Environment). Its certificates are deliberately short-lived, so renewal must be automatic — exactly what Traefik does.

Before issuing a certificate, Let's Encrypt must confirm that you control the domain. Two challenge types matter here:

- **HTTP-01.** Let's Encrypt asks your ACME client to place a token at `http://<domain>/.well-known/acme-challenge/<token>` and fetches it over port 80 from the internet. Simple, but port 80 must be reachable from the internet, and it cannot issue wildcard certificates.
- **DNS-01.** Your ACME client creates a TXT record `_acme-challenge.<domain>` at your DNS provider through the provider's API. No inbound port is needed, so it works for internal-only names and for wildcard certificates (`*.example.com`). It needs an API token for your DNS provider, which must be guarded carefully.

Let's Encrypt applies **rate limits** to its production service — including limits on failed validations and on duplicate certificates. While you experiment, use its **staging environment**, which has much higher limits but issues certificates that browsers do not trust. Once everything works, switch to production.

## 27.4 Traefik concepts

Traefik's vocabulary maps neatly onto Table 27.1:

- **Entrypoints** — the ports Traefik listens on. HT Lab uses `web` (port 80) and `websecure` (port 443).
- **Routers** — rules that match requests, for example ``Host(`www.example.com`)``, and connect them to a service.
- **Services** — the backends that receive the traffic, such as the website container on port 80.
- **Middlewares** — processing steps attached to routers: redirects, headers, IP allow lists, authentication.
- **Providers** — where Traefik learns about routers and services. The **Docker provider** reads labels on containers; the **file provider** reads YAML files you write.
- **Certificate resolvers** — ACME configurations that obtain certificates.

Traefik's configuration has two layers. **Static configuration** (`traefik.yml`) is read once at start-up and defines entrypoints, providers and certificate resolvers; changing it needs a restart. **Dynamic configuration** (labels and files in the `dynamic/` directory) defines routers, services and middlewares and is reloaded automatically.

## 27.5 Preparing vm-docker01

Create a shared Docker network that Traefik and every proxied service will join:

```bash
docker network create proxy
```

Then create the Traefik stack directory:

```bash
mkdir -p /opt/stacks/traefik/{dynamic,letsencrypt,logs}
cd /opt/stacks/traefik
touch letsencrypt/acme.json
chmod 600 letsencrypt/acme.json
```

`acme.json` will hold your certificates *and their private keys*. Traefik refuses to use it if other users can read it, hence `chmod 600`.

## 27.6 Traefik's static configuration

Create `/opt/stacks/traefik/traefik.yml`:

```yaml
global:
  checkNewVersion: false
  sendAnonymousUsage: false

log:
  level: INFO

accessLog:
  filePath: /var/log/traefik/access.log

api:
  dashboard: false

entryPoints:
  web:
    address: ":80"
    http:
      redirections:
        entryPoint:
          to: websecure
          scheme: https
  websecure:
    address: ":443"
    http:
      tls:
        certResolver: le
      middlewares:
        - security-headers@file

providers:
  docker:
    endpoint: "unix:///var/run/docker.sock"
    exposedByDefault: false
    network: proxy
  file:
    directory: /etc/traefik/dynamic
    watch: true

certificatesResolvers:
  le:
    acme:
      email: alerts@example.com
      storage: /letsencrypt/acme.json
      # Staging CA while testing; remove this line for production
      caServer: https://acme-staging-v02.api.letsencrypt.org/directory
      httpChallenge:
        entryPoint: web
```

The key decisions:

- **`entryPoints.web.http.redirections`** — every plain-HTTP request is redirected to HTTPS. Traefik still answers Let's Encrypt's HTTP-01 challenge on port 80 before the redirect applies.
- **`entryPoints.websecure.http.tls.certResolver: le`** — every route on port 443 gets a certificate from the `le` resolver by default.
- **`entryPoints.websecure.http.middlewares`** — the `security-headers` middleware (defined in the dynamic file below) is applied to every HTTPS route.
- **`exposedByDefault: false`** — Traefik ignores containers unless they carry the label `traefik.enable=true`. Without this, every container on the host would become reachable — including ones you never meant to publish.
- **`network: proxy`** — Traefik talks to backends over the `proxy` network.
- **`api.dashboard: false`** — Traefik's dashboard is useful but reveals your whole routing table. HT Lab leaves it off; if you enable it, protect it with the same allow list as the status page *and* authentication.
- **`caServer`** — points to the Let's Encrypt staging environment until you are confident.

## 27.7 Dynamic configuration: middlewares

Create `/opt/stacks/traefik/dynamic/middlewares.yml`:

```yaml
http:
  middlewares:
    security-headers:
      headers:
        contentTypeNosniff: true
        referrerPolicy: "strict-origin-when-cross-origin"
        frameDeny: true
        # Enable HSTS only after production certificates work:
        # stsSeconds: 31536000

    lan-vpn-only:
      ipAllowList:
        sourceRange:
          - "192.168.10.0/24"
          - "10.10.10.0/24"
```

- **`security-headers`** adds response headers that tell browsers to be stricter: not to guess content types, to send less referrer information and not to allow the site in frames. **HSTS** (HTTP Strict Transport Security) tells browsers to use only HTTPS for your domain for the given number of seconds. It is valuable, but if you enable it before HTTPS works properly, visitors' browsers will refuse to load the site until the period expires — so turn it on last.
- **`lan-vpn-only`** uses Traefik v3's **`ipAllowList`** middleware (named `ipWhiteList` in Traefik v2) to accept requests only from the HT Lab LAN and the WireGuard subnet. Other clients receive HTTP 403 Forbidden.

::: note
`ipAllowList` checks the address of the connection Traefik receives. If ct-wg01 masquerades VPN traffic (Chapter 23), VPN users arrive from 192.168.10.203, which the LAN range already allows. If your router performs "hairpin NAT" by rewriting the source address to its own (192.168.10.1), LAN users reaching the *public* address may also appear to come from the router. Test the restriction from outside your network — for example from a phone on mobile data — and confirm that you get 403. Section 27.10 explains split DNS, which avoids hairpin traffic altogether.
:::

## 27.8 Traefik's Compose file

Create `/opt/stacks/traefik/compose.yaml`:

```yaml
services:
  traefik:
    image: traefik:v3.8
    container_name: traefik
    restart: unless-stopped
    security_opt:
      - no-new-privileges:true
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - ./traefik.yml:/etc/traefik/traefik.yml:ro
      - ./dynamic:/etc/traefik/dynamic:ro
      - ./letsencrypt:/letsencrypt
      - ./logs:/var/log/traefik
    environment:
      TZ: Europe/London
    networks:
      - proxy

networks:
  proxy:
    external: true
```

- **`image: traefik:v3.8`** pins Traefik to a v3 minor series; patch releases arrive with `docker compose pull`. Check Traefik's release notes for the current series before you deploy, and move to newer minors deliberately.
- **Only Traefik publishes ports** — 80 and 443.
- **`no-new-privileges`** stops processes in the container from gaining extra privileges.
- **`networks: proxy` with `external: true`** joins the network you created by hand, so other stacks can join it too.

::: warning
**The Docker socket is powerful even when mounted `:ro`.** The `:ro` flag stops the container writing to the socket *file*, but anything that can talk to the socket can still use the full Docker API — including starting a privileged container that takes over vm-docker01. If Traefik were compromised, the attacker would inherit that power. *Mitigations:* keep Traefik updated; keep `no-new-privileges`; and for extra protection place a **Docker socket proxy** container between Traefik and the socket that allows only the read-only API calls Traefik needs (listing containers and networks). With a socket proxy on an internal network, Traefik's Docker provider `endpoint` changes to something like `tcp://socket-proxy:2375` and Traefik no longer mounts the socket at all. *Recovery if you suspect compromise:* stop the stack, restore vm-docker01 from a known-good backup (Part Seven) and rotate any secrets on the host.
:::

::: tip
Traefik talks to Docker through the Docker Engine API, whose minimum supported version rises over time. If Traefik logs errors about the Docker API version after a Docker upgrade, update Traefik to a current release.
:::

Start Traefik and watch its log:

```bash
cd /opt/stacks/traefik
docker compose up -d
docker compose logs -f traefik
```

Traefik should start without errors. It is listening, but it has no routes yet.

::: {.screenshot id="fig-27-02"}
**Figure 27.2 —** `docker ps` on vm-docker01 showing that only the traefik container publishes ports (80 and 443).
*Capture:* SSH session to vm-docker01 after Section 27.9; run `docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}'`. Expect traefik with 0.0.0.0:80->80/tcp and 0.0.0.0:443->443/tcp; website and app with no published ports.
:::

## 27.9 Routing the website through Traefik

Edit `/opt/stacks/website/compose.yaml` from Chapter 26. Remove the `ports:` section, add labels, and join the `proxy` network:

```yaml
services:
  web:
    image: nginx:stable-alpine
    container_name: website
    restart: unless-stopped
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
    networks:
      - proxy
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.www.rule=Host(`www.example.com`)"
      - "traefik.http.routers.www.entrypoints=websecure"
      - "traefik.http.routers.www.tls.certresolver=le"
      - "traefik.http.services.www.loadbalancer.server.port=80"

networks:
  proxy:
    external: true
```

Each label adds a piece of dynamic configuration:

- `traefik.enable=true` opts the container in.
- `routers.www.rule` matches requests for `www.example.com`. Note the **backticks** around the name inside the rule.
- `routers.www.entrypoints=websecure` attaches the router to port 443 (port 80 is redirected anyway).
- `routers.www.tls.certresolver=le` requests a certificate for the name in the rule.
- `services.www.loadbalancer.server.port=80` tells Traefik which container port to send traffic to.

Recreate the website stack:

```bash
cd /opt/stacks/website
docker compose up -d
```

Remove the temporary Proxmox firewall rule for TCP 8080 you added in Chapter 26.

### 27.9.1 The sample application

HT Lab's `app.example.com` route represents "your application". Until you have one, use Traefik's tiny `whoami` test image, which simply echoes back the request it received — useful for checking headers and client addresses. Create `/opt/stacks/app/compose.yaml`:

```yaml
services:
  whoami:
    image: traefik/whoami:latest
    container_name: app
    restart: unless-stopped
    networks:
      - proxy
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.app.rule=Host(`app.example.com`)"
      - "traefik.http.routers.app.entrypoints=websecure"
      - "traefik.http.routers.app.tls.certresolver=le"
      - "traefik.http.services.app.loadbalancer.server.port=80"

networks:
  proxy:
    external: true
```

Start it with `docker compose up -d` in `/opt/stacks/app`. (In Chapter 28 the application's database will live on ct-db01; pin this image to a specific tag when you replace it with a real application.)

### 27.9.2 The status route

The status page itself arrives in Chapter 29, but its route shows how middlewares attach. Its labels will include:

```yaml
      - "traefik.http.routers.status.rule=Host(`status.example.com`)"
      - "traefik.http.routers.status.entrypoints=websecure"
      - "traefik.http.routers.status.tls.certresolver=le"
      - "traefik.http.routers.status.middlewares=lan-vpn-only@file"
```

The suffix `@file` tells Traefik that `lan-vpn-only` is defined by the file provider rather than by Docker labels.

## 27.10 Internal access and split DNS

Inside the lab, `www.example.com` resolves to 203.0.113.10. Many routers cannot loop traffic from the LAN back to their own public address, and those that can may disguise the client's address. The clean solution is **split DNS**: on the router's local DNS (Chapter 19, and Section 26.7.2) add overrides so that LAN and VPN clients resolve the public names to Traefik's internal address directly.

| Name | Internal answer | Public answer |
|---|---|---|
| `www.example.com` | 192.168.10.110 | 203.0.113.10 |
| `app.example.com` | 192.168.10.110 | 203.0.113.10 |
| `status.example.com` | 192.168.10.110 | 203.0.113.10 |

Table 27.2 — Split DNS for HT Lab

Make sure your WireGuard clients use 192.168.10.1 as their DNS server (Chapter 23) so they receive the internal answers too. Now LAN and VPN users reach Traefik directly with their real addresses, which the `lan-vpn-only` allow list recognises.

## 27.11 Opening the front door

Now — and only now — forward ports 80 and 443 on the router to vm-docker01.

::: warning
**Exposing services to the internet.** Port forwarding makes vm-docker01's ports 80 and 443 reachable by anyone. *Check first:* run `docker ps --format '{{.Names}} {{.Ports}}'` on vm-docker01 and confirm that only `traefik` publishes ports; confirm Traefik's `exposedByDefault: false`; confirm the Proxmox firewall on VM 110 allows nothing else from outside the LAN. **Never forward port 8006, 22, 445 or 5432.** *Recover:* delete the port-forwarding rules on the router to close access immediately.
:::

Create two rules in your router's port-forwarding (sometimes "virtual server" or "NAT") page:

| External port | Protocol | Internal IP | Internal port |
|---|---|---|---|
| 80 | TCP | 192.168.10.110 | 80 |
| 443 | TCP | 192.168.10.110 | 443 |

Table 27.3 — Router port forwarding for Traefik

::: {.screenshot id="fig-27-03"}
**Figure 27.3 —** Router port-forwarding rules sending TCP 80 and 443 to 192.168.10.110.
*Capture:* Router port-forwarding page with exactly two rules (80, 443 → 192.168.10.110). Generic router; hide model and real public IP. Confirm no 8006 rule exists.
:::

Port 80 must be open for HTTP-01 validation and for the redirect, even though all real traffic ends up on 443.

## 27.12 Obtaining certificates — staging first

With the staging CA configured, restart Traefik so it begins requesting certificates:

```bash
cd /opt/stacks/traefik
docker compose restart traefik
docker compose logs -f traefik
```

Within a minute or so you should see no ACME errors. Browse to `https://www.example.com` from a device *outside* your network (a phone on mobile data is ideal). The browser warns that the certificate is not trusted — this is expected: staging certificates are signed by a test CA. Inspect the certificate and confirm the issuer mentions "STAGING".

::: {.screenshot id="fig-27-04"}
**Figure 27.4 —** Browser certificate viewer showing a Let's Encrypt staging certificate for www.example.com.
*Capture:* Browser certificate details for https://www.example.com while caServer points to staging; issuer shows a staging/test CA name. Use documentation domain in caption.
:::

If you see errors, fix them now (Section 27.17) while you are on staging.

### 27.12.1 Switching to production

When the staging certificates issue cleanly for every name:

1. Remove (or comment out) the `caServer:` line in `traefik.yml`.
2. Clear the staging certificates from `acme.json`.
3. Restart Traefik.

::: warning
**Deleting `acme.json` discards all stored certificates and the ACME account key.** *Check first:* make sure you are discarding staging certificates only — `grep -c staging letsencrypt/acme.json` should be non-zero — and keep a copy: `cp letsencrypt/acme.json letsencrypt/acme.json.staging`. *Recover:* Traefik simply requests new certificates on start-up; restore the copy if you need to roll back.
:::

```bash
cd /opt/stacks/traefik
cp letsencrypt/acme.json letsencrypt/acme.json.staging
: > letsencrypt/acme.json
chmod 600 letsencrypt/acme.json
docker compose restart traefik
```

Browse to `https://www.example.com` again; the padlock should now appear with a Let's Encrypt certificate. Test the redirect with `curl -I http://www.example.com` — you should see a `301` or `308` status and a `Location: https://...` header.

::: {.screenshot id="fig-27-05"}
**Figure 27.5 —** The HT Lab website at https://www.example.com with a trusted padlock.
*Capture:* Browser on mobile data or external network; padlock dialog open showing "Connection is secure".
:::

Once all routes work over HTTPS, uncomment `stsSeconds` in `middlewares.yml` to enable HSTS. Traefik reloads the file automatically.

## 27.13 DNS-01 challenge (alternative)

If port 80 cannot be opened — or you want a wildcard certificate, or certificates for internal-only names — use the DNS-01 challenge. Traefik supports many DNS providers through the lego ACME library; each provider has its own provider code and environment variables, listed in Traefik's documentation. A generic configuration looks like this in `traefik.yml`:

```yaml
certificatesResolvers:
  le-dns:
    acme:
      email: alerts@example.com
      storage: /letsencrypt/acme.json
      caServer: https://acme-staging-v02.api.letsencrypt.org/directory
      dnsChallenge:
        provider: <DNS_PROVIDER_CODE>
```

The provider's API token is supplied as an environment variable in `compose.yaml`, read from the stack's `.env` file:

```yaml
    environment:
      TZ: Europe/London
      <PROVIDER_TOKEN_VARIABLE>: ${DNS_API_TOKEN}
```

Replace the placeholders with the values your provider's documentation gives, use `le-dns` instead of `le` in your router labels, and create an API token restricted to editing DNS records for your domain only. The token can change your DNS — treat it like a password: `chmod 600 .env`, never commit it, and rotate it if it might have leaked.

## 27.14 Renewal

Let's Encrypt certificates have short lifetimes, and the CA has announced plans to shorten them further. Traefik checks its stored certificates regularly and renews each well before expiry, with no action from you. Your responsibilities are to:

- keep port 80 reachable (HTTP-01) or the DNS token valid (DNS-01);
- keep `acme.json` backed up with the rest of `/opt/stacks`;
- monitor expiry independently — Uptime Kuma (Chapter 29) can warn when a certificate is close to expiring;
- use a real, monitored email address in the resolver configuration (`alerts@example.com` in the book).

You can check the current certificate's dates from any Linux machine:

```bash
echo | openssl s_client -connect www.example.com:443 \
  -servername www.example.com 2>/dev/null | \
  openssl x509 -noout -issuer -dates
```

## 27.15 Termination, passthrough and backends

HT Lab uses **TLS termination**: Traefik decrypts HTTPS, inspects the request, applies middlewares and forwards plain HTTP to the backend over the internal `proxy` network. This is what makes host-based routing, headers and allow lists possible, and it keeps certificates in one place.

**TLS passthrough** is the alternative: Traefik does not decrypt, but routes the encrypted stream using only the server name the client sends during the TLS handshake (Server Name Indication, SNI) — a TCP router with ``HostSNI(`name`)`` and `tls.passthrough=true`. The backend holds its own certificate. Passthrough is useful when a backend must see the client's TLS connection directly, but Traefik can then apply no HTTP middlewares.

Backends need not be Docker containers. The file provider can route to any address — for example a web application in another VM:

```yaml
http:
  routers:
    legacy:
      rule: "Host(`legacy.example.com`)"
      entryPoints: [websecure]
      service: legacy
      tls:
        certResolver: le
  services:
    legacy:
      loadBalancer:
        servers:
          - url: "http://192.168.10.100:8080"
```

::: warning
**Never route Proxmox VE (port 8006) or Proxmox Backup Server (port 8007) through Traefik.** It may look convenient to publish `pve.example.com`, but it places the hypervisor's login page on the internet, where it will be probed constantly. Administration of pve01 and pbs01 happens only from the LAN or over WireGuard (Chapter 23). *Check:* `grep -rn "8006\|8007" /opt/stacks` should find nothing. *Recover:* delete any such router and confirm no router rule forwards these ports.
:::

## 27.16 Alternative: Nginx Proxy Manager

**Nginx Proxy Manager** (NPM) is a popular reverse proxy that wraps nginx in a web interface. You add "proxy hosts" by filling in forms, and it obtains Let's Encrypt certificates with a click. It is approachable for beginners who prefer clicking to configuration files.

| Aspect | Traefik | Nginx Proxy Manager |
|---|---|---|
| Configuration | Files and container labels | Web forms |
| Discovery | Automatic from Docker labels | Manual per host |
| Version control | Easy (text files) | Harder (stored in its database) |
| Admin interface | Optional dashboard | Required; must be protected |

Table 27.4 — Traefik compared with Nginx Proxy Manager

HT Lab uses Traefik because its configuration lives in text files alongside each stack, which fits the documentation and backup approach in this book. If you choose NPM, apply the same principles: never expose its admin port publicly, use staging while testing, and never proxy port 8006.

## 27.17 Common mistakes and troubleshooting

Common mistakes:

- Forgetting `traefik.enable=true`, so the container is ignored.
- Using straight quotes instead of backticks in ``Host(`...`)`` rules.
- Leaving a backend outside the `proxy` network, giving "Bad Gateway".
- Testing repeatedly against production Let's Encrypt and hitting rate limits.
- Enabling HSTS before HTTPS works.
- Publishing backend ports as well as routing them through Traefik, creating a second, unprotected path.

| Symptom | Likely cause | Fix |
|---|---|---|
| 404 page not found from Traefik | No router matches the host name | Check label rule spelling; `docker compose logs traefik` |
| 502 Bad Gateway | Backend not on `proxy` network or wrong port | Add network; check `loadbalancer.server.port` |
| Browser warns certificate invalid | Still on staging, or ACME failed and Traefik serves its default certificate | Check logs for ACME errors; switch to production |
| ACME "connection refused"/timeout | Port 80 not forwarded or blocked | Check router and Proxmox firewall rules |
| ACME "rate limited" | Too many attempts on production | Wait; return to staging |
| `acme.json` permissions error | File mode not 600 | `chmod 600 letsencrypt/acme.json` |
| status.example.com returns 403 from LAN | Hairpin NAT or no split DNS | Add internal DNS overrides; check client IP in `whoami` |

Table 27.5 — Traefik troubleshooting

The `whoami` application is your best diagnostic friend: browse to `https://app.example.com` and it shows the headers Traefik passed, including `X-Forwarded-For` (the visitor's address) and `X-Real-Ip`.

## 27.18 Security and safety considerations

- **Minimal exposure.** Only Traefik publishes ports; only 80 and 443 are forwarded; 8006, 8007, 22, 445 and 5432 are never forwarded.
- **Opt-in routing** with `exposedByDefault: false`.
- **Protect secrets** — `acme.json` (private keys) and any DNS API token — with `chmod 600`, backups and no Git commits.
- **Restrict admin-type services** such as the status page with `ipAllowList`, and add authentication where the application provides it.
- **Keep Traefik updated**, since it is the component most exposed to the internet.
- **Watch the access log** (`logs/access.log`) for unexpected traffic; Chapter 37 covers log monitoring.

## 27.19 Practical exercise — HT Lab's front door

1. Create the `proxy` network and the Traefik stack with `traefik.yml`, `dynamic/middlewares.yml` and `compose.yaml`, using the staging CA.
2. Convert the website stack to use Traefik labels and remove its published port.
3. Deploy the `whoami` sample application at `app.example.com`.
4. Add split-DNS overrides on the router for the three public names.
5. Forward TCP 80 and 443 on the router to 192.168.10.110. Confirm there is no rule for 8006.
6. From a phone on mobile data, confirm staging certificates for `www` and `app`.
7. Switch to production, clear `acme.json` safely, and confirm trusted certificates.
8. Confirm `http://www.example.com` redirects to HTTPS.
9. Enable HSTS.
10. Check certificate dates with `openssl`.

## 27.20 Verification checklist

- [ ] Only the `traefik` container publishes ports on vm-docker01.
- [ ] `exposedByDefault` is `false`; each routed container has `traefik.enable=true`.
- [ ] `www.example.com` and `app.example.com` serve trusted Let's Encrypt certificates.
- [ ] HTTP requests redirect to HTTPS.
- [ ] `acme.json` has mode 600 and is included in backups.
- [ ] The `lan-vpn-only` middleware exists and is ready for `status.example.com`.
- [ ] Split DNS returns 192.168.10.110 for the public names inside the lab.
- [ ] The router forwards only TCP 80 and 443 to 192.168.10.110; port 8006 is not forwarded or routed.

## 27.21 Chapter summary

You deployed Traefik v3 as HT Lab's single entry point. Traefik listens on ports 80 and 443, redirects HTTP to HTTPS, obtains certificates from Let's Encrypt using the HTTP-01 challenge (with DNS-01 as an alternative), and routes requests to the website and sample application according to Docker labels. You defined shared middlewares for security headers and an `ipAllowList` for trusted networks, learned to test with the staging CA before switching to production, and set up split DNS so that internal users reach Traefik directly. You also met TLS termination versus passthrough, the risks of the Docker socket and Nginx Proxy Manager as an alternative. Most importantly, you opened only the two ports that must be public — and kept Proxmox's port 8006 firmly private. In Chapter 28 you build the database that HT Lab's applications will use.

## 27.22 Review questions

1. What is a reverse proxy, and why does HT Lab need one?
2. Explain the difference between the HTTP-01 and DNS-01 challenges, and give one situation where DNS-01 is required.
3. Why should you use the Let's Encrypt staging environment while testing?
4. What is the difference between Traefik's static and dynamic configuration?
5. What does `exposedByDefault: false` prevent?
6. Write the Docker label that routes `www.example.com` to a router called `www`.
7. What is the `ipAllowList` middleware, and which networks does HT Lab allow for the status page?
8. Why does mounting the Docker socket read-only not make Traefik safe, and what is one mitigation?
9. Explain TLS termination and TLS passthrough.
10. Why must port 8006 never be routed through Traefik or forwarded from the router?
