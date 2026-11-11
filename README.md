# PulseGrid — Real-Time Community, Voice & Messaging Platform

PulseGrid is a full-scale, high-performance community communication platform designed for gaming squads, developer guilds, study lounges, organizations, and public spaces. Built with React 19, TypeScript, Tailwind CSS, WebSockets, WebRTC, and Web Audio API.

---

## 🌟 Key Architecture & Implemented Capabilities

### 1. Real-Time Text Messaging & Rich Interaction
- **Persistent Message Stream**: Instant sending, editing, deletion, and pinned messages.
- **Rich Markdown Engine**: Safe parser supporting **bold**, *italic*, `inline code`, multiline syntax-highlighted code blocks, and sanitized links.
- **Interactive Reactions**: Categorized emoji picker (Smileys, Gestures, Symbols, Gaming), reaction badges with live counters, and user tooltips.
- **Threaded Replies**: Quote reply banner with jump-to-message navigation.
- **Mentions & Indicators**: Autocomplete `@username`, `@everyone`, and `#channel` mentions with visual indicators and live typing indicators.

### 2. Public & Private Communities (Servers)
- **Multi-Community Architecture**: Left rail with quick switching, notification badges, and active server indicators.
- **Channel Categories**: Collapsible categories (`INFORMATION`, `TEXT CHANNELS`, `VOICE & VIDEO`, `STAFF SECURE`).
- **Channel Types**:
  - `#` Text channels
  - `📢` Announcement channels
  - `🔊` Low-latency Voice rooms
  - `📹` High-bandwidth Video studios
  - `💬` Forum channels with threaded discussions, tag filters, and reply counts
  - `🖼️` Media galleries for setups, clips, and artwork
  - `🔒` Private channels restricted to authorized roles

### 3. Voice Channels & Video Calls (WebRTC & Web Audio API)
- **Real WebRTC Audio & Video Stage**: Local media stream acquisition via `navigator.mediaDevices.getUserMedia` and `navigator.mediaDevices.getDisplayMedia`.
- **Live Speaking Detection**: Real-time microphone audio volume measurement using Web Audio API `AudioContext` and `AnalyserNode` with visual speaker halo animation.
- **Video Grid**: Responsive multi-tile grid with focus presentation mode.
- **Screen Sharing**: Broadcasts desktop or application windows directly to connected peers.
- **Hardware Device Selector**: Enumerate and select physical microphones, speakers, and cameras with integrated mic test meter.
- **Floating Call Control Dock**: Mute, Deafen, Camera, Screen Share, Audio Settings, and Disconnect.

### 4. Direct Messages & Group Conversations
- **1:1 Direct Messages**: Private instant messaging between individual members.
- **Group DMs**: Multi-participant direct message rooms with customizable group names.
- **Quick Profile Jump**: Start direct messages or calls directly from user profiles.

### 5. Roles & Granular Permissions (ABAC)
- **Role Hierarchy**: Server Founder, Administrator, Moderator, Core Contributor, and Member roles with hoisted display colors and badges (Crowns, Shields).
- **Granular Permissions**:
  - `manageCommunity` (Administrator bypass)
  - `manageChannels`
  - `manageRoles`
  - `manageMessages`
  - `kickMembers`, `banMembers`, `timeoutMembers`
  - `viewAuditLogs`
  - `sendMessages`, `attachFiles`, `addReactions`, `mentionRoles`
  - `connectVoice`, `speakVoice`, `shareScreen`, `manageVoice`

### 6. Moderation & Community Safety
- **Audit Logs**: Tamper-proof event stream logging actor, target, timestamp, reason, and action details (`MEMBER_KICK`, `MEMBER_BAN`, `ROLE_CREATE`, etc.).
- **Kick & Ban Management**: Kick members, permanently ban with reason tracking, and revoke bans.
- **Temporary Timeouts**: Time out members with customizable duration.
- **User Reporting**: Community reporting queue for inappropriate content or spam.

### 7. File & Media Sharing
- **Multi-Format Support**: Images with lightbox preview, audio clips with embedded player, video clips, and documents.
- **Safety Checks**: Client-side MIME validation and 15MB file size boundary.
- **Drag & Drop**: Direct drag-and-drop file upload into the chat input field.

### 8. Genuine Device Contact Discovery & Zero Fake Contacts
- **Zero Fabricated Contacts**: No fictional contacts (such as John, Sam, Alice, Bob, Sarah, or dummy users) exist in the application. Direct conversations initially start completely empty (`No conversations yet`).
- **Native Android Contact Picker API**: Integrated via `navigator.contacts.select(['name', 'tel', 'email'], { multiple: true })` on supported Android browsers.
- **Privacy-Preserving Matching**: Client-side E.164 phone normalization (+91 India, +1 US, +44 UK, and global prefixes) with keyed cryptographic hashing. Raw address books are never uploaded or stored on any server.
- **Explicit Consent**: Two-stage first-use permission dialog (*"Find people you already know who use this application. Your contacts are accessed only with your permission."*) with instant revocation and cache wipe controls.
- **Real User Discovery & Invites**: Matched registered users display only authentic profiles with direct 1:1 chat actions. Non-registered contacts are never shown as fake accounts and can be invited via the native Android Share Sheet or SMS.
- **vCard (.vcf) Import & Direct Lookup**: Local in-memory vCard parser and direct phone/email search fallback for desktop browsers and iOS.

### 9. Community Discovery & Invite Links
- **Public Directory**: Browse public servers with tag filters (Gaming, Tech, Science, AI, Esports).
- **Custom Invite Links**: Shareable invite codes with configurable expiration and usage limits.
- **Direct Join**: Join any space instantly using an invite code.

---

## 🧪 Automated Testing

PulseGrid includes decoupled unit tests written with Node's native test runner (`node:test` and `node:assert/strict`).

Run the test suite:
```bash
node --test src/utils/pureLogic.test.ts
```

Tests cover:
- Role & Permission evaluation (owner bypass, admin power, role aggregation, private channel overrides)
- Mention extraction (`@user`, `@role`, `#channel`)
- Markdown parsing and HTML/XSS sanitization
- Emoji reaction toggle immutability and idempotency
- Invite code expiration and usage validation
- Relative timestamp formatting

---

## 📥 How to Download & Install

### Option A: Install as a Desktop or Mobile App (PWA)
PulseGrid is fully configured as a Progressive Web App (PWA) with a Service Worker, Web App Manifest, and offline caching:
- **Windows / Mac / Linux (Chrome, Edge, Brave)**: Click the **Install App** button in PulseGrid's top navigation bar or the install icon in your browser's address bar. PulseGrid opens in its own borderless native desktop window with dock/taskbar pinning.
- **iPhone & iPad (Safari)**: Tap the **Share** button at the bottom of Safari, scroll down, and select **Add to Home Screen**.
- **Android (Chrome)**: Tap the three-dot menu (**⋮**) in Chrome and select **Install App** or **Add to Home screen**.

### Option B: Export the Full Source Code
1. In the Google AI Studio top bar, click the **Export to GitHub** or **Download ZIP** button.
2. Unpack the ZIP archive onto your computer.
3. Open a terminal in the project directory.
4. Run:
   ```bash
   npm install
   npm run dev
   ```
5. Navigate to `http://localhost:3000` in your browser.
