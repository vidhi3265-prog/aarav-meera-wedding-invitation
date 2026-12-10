# Compact Corner Ceremony Date & Time Strip

This update slims the ceremony detail card down to a **compact royal corner strip** showing only the **ceremony name, date, and time**, keeping the central 3D couple and Mandap animations completely clear.

## User Review & Critical Decisions

> [!IMPORTANT] All layout and content choices have been confirmed by the user.

- **Confirmed Decision 1 — Compact Corner Strip**: Shrink the top-left ceremony card into a slim, minimal strip tucked cleanly into the corner while retaining each ritual's royal silk-and-gold theme.
- **Confirmed Decision 2 — Focused Details Only**: Display only the **ceremony name, date, and time** (removing the couple header line, venue address line, and attire text so the card occupies minimal screen space).

---

## 1. Overview & Core Concept

- **What It Does**: Replaces the multi-line corner info box with a sleek, compact corner strip that anchors cleanly in the top-left corner and adapts its royal silk palette to the active ritual.
- **Target Audience / Persona**: Wedding guests watching the 3D ceremonies across desktop and mobile screens.
- **Key Value**: Frees maximum viewport space around the 3D couple, Mandap, and stage animations while keeping each ceremony's schedule immediately readable.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. When each ritual (**Mehendi, Haldi, Sangeet & Garba, Varmala, Vivah & Saat Phere**) plays, a compact top-left strip (`max-w-fit`, slim padding) shows two tight lines:
     - **Ceremony Title** (e.g., `01. Mehendi Ceremony`)
     - **Date · Time** with calendar/clock icons and tabular numerals (`18 December 2026 · 3:30 PM`)
  2. Also keep the 6-second **Namaste Welcome** top banner compact and slim so the couple greeting remains wide open.
- **Visual Identity & Theme**:
  - Preserves the double-bordered royal silk gradients (`STAGE_UI_THEMES`) matching each function (Emerald for Mehendi, Saffron for Haldi, Magenta Plum for Sangeet, Ruby Rose for Varmala, Vermilion Gold for Vivah).
  - Uses crisp `Cormorant Garamond` (`text-lg sm:text-xl`) for the title and `Plus Jakarta Sans` (`text-[11px] tabular-nums`) for date and time, with zero pill enclosures and zero `backdrop-filter`.
- **Interactive Feedback & Motion**:
  - Smooth color transitions when stepping between rituals via **Previous** and **Next**.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Trim Secondary Lines to Maximize 3D Visibility**:
  - *Chosen Approach*: Keep venue, attire, and couple header details inside the final Invitation Card & RSVP while limiting the live 3D overlay strip strictly to **ceremony name, date, and time**.
  - *Why*: Eliminates vertical bulk in the corner so the couple, lotus chairs, diwan, and Mandap are never obscured on smaller or laptop viewports.
  - *Alternatives Considered*: Collapsing the card entirely (would hide celebration dates and times during the 3D scenes).

---

## 4. Technical Architecture & Data Strategy

- **Architecture & Component Diagram**:
```text
┌────────────────────────────────────────────────────────────────┐
│  [ Compact Royal Corner Strip: Ceremony Name + Date · Time ]   │
│                                                                │
│                                                                │
│                   UNOBSTRUCTED 3D VIEWPORT                     │
│        (Couple, Diwan / Lotus Chairs, Mandap, Petals)          │
│                                                                │
│                                                                │
│          [ Previous  |  01 / 05 · Mehendi  |  Next  | ♪ ]      │
└────────────────────────────────────────────────────────────────┘
```

- **State & Component Mapping**:
  - Reads `activeChapter.title`, `activeChapter.date`, and `activeChapter.time` alongside `STAGE_UI_THEMES[stage]` directly in the ceremony overlay strip; no changes required to navigation handlers or 3D scene choreography.
