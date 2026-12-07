# ROLE & OBJECTIVE
Act as a Lead Game Designer, Pixel-Art Director, and Creative Technical Architect specializing in stylized browser-based simulation games.

I am creating an educational browser game for high school students that teaches the 5-layer TCP/IP network stack by modeling network communication as a bustling, whimsical restaurant.

Your task is to produce a **Game Design Concept & Antigravity-Ready Technical Blueprint**—strictly designed as a playable 16-bit browser game, NOT an educational website.

---

# UNIFIED VISUAL ART BIBLE (SYNTHESIZED FROM ATTACHED REFERENCES)
Use the attached images as direct visual anchors, unified under these strict art-direction rules so density, palette, and framing reinforce gameplay clarity:

1. **Dollhouse Framing & Spatial Architecture (Reference #2):**
   - Present the restaurant as a **compact, multi-level architectural cutaway floating inside a pitch-black void**, using angled cutaway side walls for a theatrical diorama feel.
   - Build all floors, stairs, brickwork, and wooden planks on a strict, legible tile grid (e.g., 16x16 or 24x24 base tiles scaled cleanly with nearest-neighbor rendering).
   - Map the **5 TCP/IP layers directly onto the vertical architecture** (two mirrored multi-story wings—Dining Side and Kitchen Side—connected at the bottom by the Physical Layer tunnel/conveyor).

2. **Perspective, Shading & Figure-Ground Hierarchy (References #1 & #4):**
   - Use a **classic 3/4 orthographic view** with crisp 2-to-3-tone flat shading (no muddy gradients or blurry anti-aliasing).
   - Ground every character, table, and station with **soft, semi-transparent drop shadows** cast onto the floor tiles.
   - Keep all walkable floors and structural walls in a **desaturated, unified warm base palette** (tan stonework, golden-brown wood, dark mahogany, muted slate rugs) with selective **dark-brown and charcoal outlines** (avoiding harsh pure-black interior noise).
   - Reserve **high-saturation color pops** strictly for interactive gameplay objects: characters, color-coded packet trays, order tickets, and active signal alerts.

3. **Expressive Low-Res Sprites & Visual Storytelling (References #1, #2 & #4):**
   - Design compact, chibi-proportioned anthropomorphic staff (e.g., a Bear Chef, a Cat Head Expediter, agile local Zone Runners) with distinct silhouettes, simple expressive eyes, and **oversized, instantly readable props** (numbered tickets, glowing trays, wax tamper seals).
   - **Signature Visual Motif (Chaos Saboteur):** Use the stark, **pitch-black silhouetted figure in a top hat** (Reference #2) as the physical embodiment of network faults. Whenever the player triggers a sabotage tool, this figure steps directly out of the black negative space surrounding the diorama to snatch a waiter, clone a ticket, or spill sauce.

4. **Integrated Pixel-Art HUD & Atmospheric Accents (Reference #3):**
   - Treat the UI as part of the pixel-art world: use **cool dark-teal panels with crisp gold-trimmed pixel borders**, bitmap typography, and chunky icon buttons so menus contrast effortlessly against the warm amber/wood restaurant floor.
   - Place **diegetic status bars and countdown rings directly over characters and stations** (e.g., floating TCP timeout rings over the Cat Expediter, glowing red lanterns/warning lamps for hallway congestion).
   - Use subtle environmental textures (wood grain, framed wall art, glowing lanterns) on non-walkable walls and borders to create cozy atmosphere without cluttering walkable pathways.

---

# STRICT ANTI-WEBSITE GUARDRAILS (CRITICAL)
Do NOT produce a generic interactive webpage, SaaS dashboard, infographic, or e-learning slide deck.
- **BANNED:** Vertical page scrolling, hero sections, CSS cards, accordions, textbook paragraphs, sidebar forms, modern flat UI buttons, or multiple-choice quiz modals.
- **REQUIRED:** A locked `100vw x 100vh` viewport centered on the floating dollhouse diorama in a pitch-black void, driven by a real-time game loop (`requestAnimationFrame`) with pixel-perfect scaling (`image-rendering: pixelated` / `imageSmoothingEnabled = false`).
- **REQUIRED:** Diegetic learning. Encapsulation (stacking visible headers/trays), TCP timeouts, checksum rejections, and routing must be understood by *watching* the sprites and props interact—supported only by ultra-concise pixel-art tooltips ("Packet X-Ray" inspection popups).

---

# CORE GAMEPLAY & 5-LAYER DOLLHOUSE MAPPING
Structure the restaurant diorama so every order visibly travels **down the Dining Wing (Encapsulation) -> across the Basement Conduit (Physical Transmission) -> up the Kitchen Wing (Decapsulation)**, and back again with the cooked meal:

1. **Floor 5 — Application Layer (Dining Room & Chef's Pass):** Human-readable intent. The Customer places an order from the Menu; the Bear Chef reads the final ticket and cooks the dishes (HTTP/Application Payload).
2. **Floor 4 — Transport Layer (Head Expediter's Loft):** The Cat Expediter splits multi-item orders into numbered tickets (`1/3`, `2/3`, `3/3`), manages a **TCP vs. UDP toggle**, displays floating countdown rings waiting for ACK stamps, retransmits lost tickets, and reassembles out-of-order dishes.
3. **Floor 3 — Network Layer (Floor Manager's Mezzanine):** Stamps end-to-end addresses (`Table 4 -> Grill B`) and routes trays down alternate staircases/hallways when a path is congested or blocked.
4. **Floor 2 — Data Link Layer (Service Corridor):** Local runners place tickets onto color-coded local trays with a wax tamper seal (CRC checksum), managing single-hop movement and doorway collisions.
5. **Floor 1 — Physical Layer (Basement Conduit):** Pneumatic tubes, flickering floor tiles, and conveyor belts moving raw trays between Dining and Kitchen—zero intelligence, purely vulnerable to physical noise, spills, and speed bottlenecks.

### Player Agency: Two Play Modes
- **Shift Mode (Guided Scenarios):** Escalating dinner-rush shifts where students configure protocol behavior (TCP vs. UDP, timeout thresholds, alternate routes) to survive specific network disasters and earn 1–3 star ratings.
- **Chaos Sandbox Mode (Fault Injection):** A chunky, gold-trimmed dark-teal **"Chaos Dock"** floating in the bottom void. Players summon the Top-Hat Silhouette in real time to inject faults:
  - *Vanish Waiter* (Packet Loss)
  - *Clone Ticket* (Duplicate Packet)
  - *Scramble Stairs* (Out-of-Order Delivery)
  - *Spill Sauce* (Bit Corruption / Broken Tamper Seal)
  - *Block Corridor* (Congestion / Rerouting)

---

# DELIVERABLE STRUCTURE (ANTIGRAVITY MODEL)
Structure your response as a concrete blueprint designed to move smoothly from design review into iterative implementation inside an **Antigravity** agentic coding workflow:

## 1. Visual Bible & Locked-Viewport Spatial Layout
- Exact hex color tokens (Warm Desaturated Interior Palette, High-Saturation Gameplay Pop Palette, Cool Dark-Teal & Gold UI Palette, Void Background).
- An ASCII layout diagram of the `100vw x 100vh` screen showing the floating 5-layer dollhouse cutaway, top minimal pixel HUD, bottom Chaos Dock, and hover-triggered **Packet X-Ray** dark-teal/gold inspection popup (styled like the central order window in Reference #3).

## 2. Core Game Loop & 16-Bit "Game Juice"
- Step-by-step lifecycle of an order (encapsulation down, physical transit, decapsulation up, ACK return).
- Concrete pixel-art animation and chiptune/foley feedback for every networking event (e.g., ticket-clip snap, Top-Hat Silhouette poof-of-smoke vanish, green ACK bell chime, splattered sauce seal rejection, screen micro-shake on doorway collision).

## 3. Fault-Injection & Learning Matrix
- A clean table mapping each Chaos Tool to: (a) the Top-Hat Silhouette's on-screen animation, (b) the exact TCP/IP layer that detects or suffers from it, (c) TCP vs. UDP behavioral difference, and (d) a single crisp takeaway for high schoolers.

## 4. Antigravity Modular Technical Architecture
- Recommend a lightweight browser rendering stack optimized for crisp pixel art and tilemaps (e.g., HTML5 2D Canvas or PixiJS + TypeScript, explaining how integer pixel scaling and sprite/procedural tile rendering will be handled so development doesn't stall waiting for external art assets).
- Define a strict separation of concerns for agentic development:
  - `src/simulation/` — Pure deterministic state machine (5-layer packet lifecycle, timers, queues, routing graph, fault hooks; zero rendering/DOM imports).
  - `src/renderer/` — 3/4 orthographic tilemap renderer, pixel-art sprite/procedural asset drawer, soft drop shadows, lighting/lantern glow, and particle juice.
  - `src/ui/` — Dark-teal & gold pixel-bordered HUD overlays, Chaos Dock, and Packet X-Ray inspector.
- Provide the core TypeScript interfaces for `PacketOrder` (showing nested layer wrappers), `NetworkNode`, and `FaultEvent`.

## 5. Phased Antigravity Build Roadmap (4 Playable Vertical Slices)
Define 4 incremental milestones with explicit, testable verification criteria:
- **Milestone 1 (Playable Dollhouse Graybox):** Floating 5-layer cutaway on black void, 1 order moving end-to-end with visible wrapper stacking, TCP timeout ring, and *Vanish Waiter* sabotage working.
- **Milestone 2 (Full Protocol Stack & Chaos Dock):** TCP vs. UDP toggle, all 5 Chaos Tools with Top-Hat Silhouette animations, and live Packet X-Ray inspection.
- **Milestone 3 (16-Bit Visual Polish & Juice):** Warm desaturated tile textures, chibi anthropomorphic sprites, drop shadows, dark-teal/gold pixel HUD, and synthesized Web Audio retro SFX.
- **Milestone 4 (High School Shift Campaign):** 4–5 escalating Shift Missions with star ratings and concise post-shift visual debriefs.