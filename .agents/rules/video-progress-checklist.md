---
trigger: always_on
---

# Live Video Progress Checklist Standard

Whenever generating or rendering a video in this workspace:

1. **Create & Maintain a Live Visual Progress Artifact (`video_progress.md`)**
   - At the start of any video generation workflow, create a user-facing artifact `video_progress.md` in the conversation artifact directory (`<appDataDir>/brain/<conversation-id>/video_progress.md`) with `UserFacing: true`.
   - Include:
     - **Overall Progress %** and current active step.
     - A **`flowchart LR` Mermaid diagram** showing every pipeline stage (`Assets` -> `Audio/Voiceover` -> `Mix & Sync` -> `Video Render` -> `Mux & QA/Delivery`).
     - A **stage-by-stage Markdown checklist** (`[x]`, `[/]`, `[ ]`) with item/frame counts and approximate remaining time.
2. **Update at Every Stage Transition**
   - Update `video_progress.md` whenever a major stage starts, reports intermediate progress (e.g., audio segments or Remotion frames), or finishes, ending at `100%` when the final MP4 is verified and delivered.
3. **Never Make the User Ask for Time Taken**
   - Always proactively display the current progress link and stage status whenever launching or checking long-running audio synthesis or Remotion renders.
