# Crazy Chat

**Crazy Chat** is a modern, real-time messaging, WebRTC video calling, and AI-powered Progressive Web App (PWA) designed for fast, responsive communication across devices.

* **Live App:** <https://crazy-chat.pages.dev>

* **Info & Updates:** <https://infocrazychat.pages.dev>

* **Repository:** [github.com/dibyakahar40-ship-it/crazy-chat](https://github.com/dibyakahar40-ship-it/crazy-chat)

## Features

* **Real-Time Messaging:** Instant 1-on-1 and group messaging powered by Firebase Realtime Database.

* **WebRTC Voice & Video Calling:** Low-latency peer-to-peer audio and video calls with TURN relay fallback via Metered.ca.

* **CrazyChatAI Assistant:** Integrated AI assistant served securely through a Cloudflare Worker for smart replies, summarization, and image generation.

* **Progressive Web App (PWA):** Installable on mobile and desktop with a responsive dark/glassmorphism interface.

* **Edge-First Architecture:** Fast global delivery via Cloudflare Pages and serverless API proxying with Cloudflare Workers.

## Architecture Overview

```
+-------------------------------------------------------------------+
|                        User Browser / PWA                         |
|           (HTML / CSS / JavaScript hosted on CF Pages)            |
+----------------+------------------------+-------------------------+
                 |                        |
                 v                        v
+--------------------------------+  +-------------------------------+
|  Firebase Realtime Database    |  |   Cloudflare Worker Proxy     |
|  (Auth, Chat Sync & Signaling) |  |  (CrazyChatAI & API Security) |
+----------------+---------------+  +---------------+---------------+
                 |                                  |
                 v                                  v
+--------------------------------+  +-------------------------------+
|     WebRTC + Metered.ca        |  |     AI Model Providers        |
|   (Audio / Video / TURN)       |  |  (Protected via Env Secrets)  |
+--------------------------------+  +-------------------------------+

```

## Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (PWA)

* **Hosting & Edge:** Cloudflare Pages & Cloudflare Workers

* **Database & Signaling:** Firebase Realtime Database & Authentication

* **Real-Time Media:** WebRTC with Metered.ca STUN/TURN servers

* **AI Integration:** CrazyChatAI via serverless Cloudflare Worker

## Getting Started (Local Development)

1. **Clone the repository**

   ```
   git clone https://github.com/dibyakahar40-ship-it/crazy-chat.git
   cd crazy-chat
   
   ```

2. **Configure environment variables**

   * Set up a **Firebase** project with Realtime Database and Authentication enabled.

   * Configure your **Metered.ca** TURN credentials for WebRTC calls (set `METERED_DOMAIN` and `METERED_API_KEY` as encrypted secrets in Cloudflare Pages for `functions/api/turn-credentials.js`).

   * Deploy your **Cloudflare Worker** and store all AI API keys strictly as **Worker environment secrets** (never commit keys to the frontend).

3. **Run locally**
   Serve the project using any static server (for example, Live Server in VS Code or `npx serve .`).

## Security Best Practices

* Keep all AI and third-party API keys inside **Cloudflare Worker Secrets**.

* Enforce strict **Firebase Security Rules** so users can only read and write authorized chat threads.

* Implement rate limiting on serverless endpoints to protect API quotas.

## Roadmap

* \[ \] Client-side End-to-End Encryption (E2EE) using the Web Crypto API (`AES-GCM`)

* \[x\] One-click **Guest / Demo Mode** for quick testing and judging

* \[x\] Live in-chat message translation powered by CrazyChatAI

* \[x\] Connection-quality diagnostics using `RTCPeerConnection.getStats()`

* \[ \] Offline message queueing with Service Workers and IndexedDB

## Author

Built and maintained by **Dibya Kahar** ([@dibyakahar40-ship-it](https://github.com/dibyakahar40-ship-it)).