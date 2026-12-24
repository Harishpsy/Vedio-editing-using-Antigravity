const state = {
  user: null,
  engine: null,
  jobs: [],
  job: null,
  error: "",
  notice: "",
  imageBase64: null,
  imageExt: "png",
  logoBase64: null,
  logoExt: "png",
  referenceVideoBase64: null,
  referenceVideoExt: "mp4",
  referenceVideoName: "",
  voiceSampleBase64: null,
  voiceSampleExt: "wav",
  voiceSampleName: "",
  mode: "storyboard",
  voices: [],
  videoTypes: [],
  videoType: "current_affairs",
  language: "en",
  gender: "female",
  voiceId: "en-neerja",
  tourOpen: false,
  tourStep: 0,
  tourAutoChecked: false,
  admin: null,
  layout: null,
  layoutJobId: null,
  layoutBusy: false,
};

const TOUR_STEPS = [
  {
    path: "/app",
    target: "[data-tour='overview']",
    title: "Welcome to BriefReel",
    body: "This is your studio home. You can see credits, recent jobs, and start a new video from here.",
  },
  {
    path: "/app",
    target: "[data-tour='nav']",
    title: "Studio menu",
    body: "Use Overview, Studio, Library, Brand kit, Billing, and Guide from this menu. Replay this tour anytime from Guide.",
  },
  {
    path: "/app/studio",
    target: "[data-tour='video-type']",
    title: "1. Choose a video type",
    body: "Pick the format first: current affairs, explainer, promo, how-to, event recap, or any topic. The storyboard changes with this choice.",
  },
  {
    path: "/app/studio",
    target: "[data-tour='brief']",
    title: "2. Paste the brief",
    body: "Add the topic, facts, script, offer, or steps. You can also upload a source image. Keep names, dates, and numbers exact.",
  },
  {
    path: "/app/studio",
    target: "[data-tour='voice']",
    title: "3. Pick language and voice",
    body: "Choose English or Tamil, then Female or Male. Each pair has two voices. Preview the selected voice before you generate.",
  },
  {
    path: "/app/studio",
    target: "[data-tour='output']",
    title: "4. Choose the output",
    body: "Storyboard is free and lets you review scenes. Preview is a silent cut. Full production adds the selected voice and uses 1 credit.",
  },
  {
    path: "/app/studio",
    target: "[data-tour='generate']",
    title: "5. Generate",
    body: "Click Generate to create the storyboard. You will land on the job page to review scenes, then render preview or full production.",
  },
  {
    path: "/app/brand",
    target: "[data-tour='brand']",
    title: "6. Set your brand",
    body: "Save your logo, follow title, CTA, accent color, and default voice. Every new video uses this brand kit.",
  },
  {
    path: "/app/library",
    target: "[data-tour='library']",
    title: "7. Review and download",
    body: "Open a job from Library, check the storyboard, render the MP4, approve it, then download the video and subtitles.",
  },
];

const $ = (sel, root = document) => root.querySelector(sel);

async function api(path, options = {}) {
  const res = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function route() {
  return location.pathname.replace(/\/+$/, "") || "/";
}

function go(path) {
  history.pushState({}, "", path);
  render();
}

function statusPill(status) {
  const cls = status === "approved" || status === "review" ? "ok" : status === "error" || status === "stopped" ? "bad" : "";
  return `<span class="pill ${cls}">${status}</span>`;
}

function canStop(job) {
  return Boolean(job && ["queued", "running"].includes(job.status));
}

function stopButton(job) {
  return canStop(job) ? `<button class="btn btn-stop" data-stop="${job.id}">Stop</button>` : "";
}

function filteredVoices() {
  return (state.voices || []).filter((voice) => voice.language === state.language && voice.gender === state.gender);
}

function voiceLabel(voiceId) {
  if (voiceId === "clone") return "Cloned voice sample";
  const voice = (state.voices || []).find((item) => item.id === voiceId);
  return voice ? `${voice.name} · ${voice.languageLabel} ${voice.gender}` : "Default voice";
}

function selectedVoiceLabel() {
  return voiceLabel(state.voiceId);
}

function videoTypeLabel(typeId) {
  const item = (state.videoTypes || []).find((entry) => entry.id === typeId);
  return item ? item.name : "Current affairs";
}

function creditsLabel() {
  if (!state.user?.org) return "0";
  return state.user.org.unlimited ? "Unlimited" : String(state.user.org.credits);
}

function selectedVideoType() {
  return (state.videoTypes || []).find((entry) => entry.id === state.videoType) || {
    id: "current_affairs",
    name: "Current affairs",
    introTitle: "CURRENT AFFAIRS",
    introSubtitle: "EXPLAINED",
  };
}

function syncVoiceSelection() {
  const matches = filteredVoices();
  if (!matches.some((voice) => voice.id === state.voiceId) && matches[0]) {
    state.voiceId = matches[0].id;
  }
}

function navPublic() {
  return `
    <header class="nav"><div class="wrap nav-inner">
      <a class="logo" href="/" data-link><span class="logo-mark">B</span> BriefReel</a>
      <div class="nav-links">
        <a href="/#how" data-link>How it works</a>
        <a href="/guide" data-link>How to use</a>
        <a href="/pricing" data-link>Pricing</a>
        <a href="/login" data-link>Sign in</a>
        <a class="btn btn-gold" href="/signup" data-link>Start free</a>
      </div>
    </div></header>
  `;
}

function landing() {
  return `
    ${navPublic()}
    <main class="wrap">
      <section class="hero">
        <div>
          <div class="kicker">Short-form video studio</div>
          <h1 class="serif">Paste a brief. Publish a branded video.</h1>
          <p>BriefReel turns a note, script, or image into a 9:16 video with your logo, voiceover, and a review step before it goes out. Current affairs is one format. Explainers, promos, tutorials, recaps, and other topics work too.</p>
          <div class="hero-actions">
            <a class="btn btn-gold" href="/signup" data-link>Create your studio</a>
            <a class="btn btn-ghost" href="/guide" data-link>How to use</a>
            <a class="btn btn-ghost" href="/login" data-link>Open demo studio</a>
          </div>
        </div>
        <div class="phone">
          <video src="/media/showcase.mp4" controls playsinline poster=""></video>
        </div>
      </section>

      <section class="section" id="how">
        <h2 class="serif">From brief to a finished short video</h2>
        <p class="lead">Built for studios, institutes, and brands that need daily videos without a full edit bay.</p>
        <div class="grid-3" style="margin-top:22px">
          <article class="card"><h3>1. Drop the brief</h3><p>Paste bullet points, a script, or upload a source image. BriefReel keeps names, dates, and figures intact.</p></article>
          <article class="card"><h3>2. Brand the cut</h3><p>Your logo, follow CTA, and voice style sit on a cinematic 1080×1920 template.</p></article>
          <article class="card"><h3>3. Review and ship</h3><p>Watch the storyboard or MP4, approve it, then download the video and subtitles for Reels and Shorts.</p></article>
        </div>
      </section>

      <section class="section">
        <h2 class="serif">What the studio includes</h2>
        <div class="grid-3" style="margin-top:22px">
          <article class="card"><h3>Storyboard mode</h3><p>Generate a scene-by-scene script before spending a render credit.</p></article>
          <article class="card"><h3>Preview renders</h3><p>Check framing, branding, and pacing with a timed silent cut.</p></article>
          <article class="card"><h3>Full production</h3><p>Fetch photos, synthesize voiceover, burn progressive subtitles, and mux the final MP4.</p></article>
        </div>
      </section>
    </main>
    <footer class="footer"><div class="wrap">BriefReel · Branded short-form videos for studios and brands</div></footer>
  `;
}

function pricing() {
  return `
    ${navPublic()}
    <main class="wrap section">
      <h1 class="serif">Simple studio plans</h1>
      <p class="lead">Storyboards are free. Preview and full renders use one credit each. Demo upgrades add credits instantly on this local product.</p>
      <div class="grid-3" style="margin-top:24px">
        <article class="card"><h3>Starter</h3><div class="price">₹0 <span>/ month</span></div><p>8 credits, 1 brand kit, storyboard + preview.</p><a class="btn btn-ghost" href="/signup" data-link>Start free</a></article>
        <article class="card"><h3>Studio</h3><div class="price">₹2,999 <span>/ month</span></div><p>40 credits for a weekly video desk.</p><a class="btn btn-gold" href="/signup" data-link>Choose Studio</a></article>
        <article class="card"><h3>Institute</h3><div class="price">₹7,999 <span>/ month</span></div><p>150 credits for teams publishing many video formats.</p><a class="btn btn-ghost" href="/signup" data-link>Choose Institute</a></article>
      </div>
    </main>
  `;
}

function authForm(kind) {
  const signup = kind === "signup";
  return `
    ${navPublic()}
    <main class="auth-shell">
      <form class="card auth-card" id="authForm">
        <h1 class="serif">${signup ? "Create your studio" : "Sign in"}</h1>
        <p class="muted">${signup ? "Set up BriefReel for your studio." : "Sign in to your BriefReel studio."}</p>
        ${signup ? `<label>Your name</label><input name="name" placeholder="Producer name" />
        <label>Studio / brand</label><input name="orgName" required placeholder="Apex Studio" />` : ""}
        <label>Email</label><input name="email" type="email" required placeholder="you@studio.in" value="" />
        <label>Password</label><input name="password" type="password" required minlength="6" value="" />
        ${state.error ? `<div class="error">${state.error}</div>` : ""}
        <button class="btn btn-gold" style="width:100%;margin-top:18px" type="submit">${signup ? "Create studio" : "Enter studio"}</button>
        <p class="muted" style="margin-top:14px">${signup ? `Already have an account? <a href="/login" data-link>Sign in</a>` : `New here? <a href="/signup" data-link>Create a studio</a>`}</p>
      </form>
    </main>
  `;
}

function appShell(content) {
  const path = route();
  const item = (href, label) => `<a href="${href}" data-link class="${path === href ? "active" : ""}">${label}</a>`;
  return `
    <div class="app-layout">
      <aside class="side">
        <a class="logo" href="/app" data-link><span class="logo-mark">B</span> BriefReel</a>
        <nav data-tour="nav">
          ${item("/app", "Overview")}
          ${item("/app/studio", "Studio")}
          ${item("/app/match", "Match reference")}
          ${item("/app/library", "Library")}
          ${item("/app/brand", "Brand kit")}
          ${item("/app/billing", "Billing")}
          ${item("/app/guide", "Guide")}
          ${state.user.role === "admin" ? item("/app/admin", "Admin") : ""}
        </nav>
        <button class="btn btn-ghost" id="startTourBtn" style="width:100%;margin-top:16px">Start tour</button>
        <button class="linkish" id="logoutBtn" style="margin-top:24px">Sign out</button>
      </aside>
      <section class="main">${content}</section>
    </div>
  `;
}

function overview() {
  const jobs = state.jobs.slice(0, 6);
  const engine = state.engine || {};
  return appShell(`
    <div class="topbar" data-tour="overview">
      <div>
        <div class="kicker">${state.user.org.name}</div>
        <h1 class="serif" style="margin:6px 0 0">Studio overview</h1>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-ghost" id="startTourBtnTop">Start tour</button>
        <a class="btn btn-gold" href="/app/studio" data-link>New video</a>
      </div>
    </div>
    <div class="stats">
      <article class="card stat"><span class="muted">Plan</span><strong>${state.user.org.planName}</strong></article>
      <article class="card stat"><span class="muted">Credits</span><strong>${creditsLabel()}</strong></article>
      <article class="card stat"><span class="muted">Jobs</span><strong>${state.jobs.length}</strong></article>
    </div>
    <article class="card" style="margin-bottom:18px">
      <h3>Production engine</h3>
      <p>Gemini spec writer: ${engine.geminiReady ? "ready" : "fallback storyboard mode"} · Remotion: ${engine.remotionReady ? "ready" : "missing"} · Voice: ${engine.ttsReady ? "profile found" : "missing"}</p>
    </article>
    <article class="card">
      <h3>Recent jobs</h3>
      ${jobs.length ? `<table class="table"><thead><tr><th>Title</th><th>Type</th><th>Mode</th><th>Status</th><th></th></tr></thead><tbody>
        ${jobs.map((job) => `<tr><td><a href="/app/jobs/${job.id}" data-link>${job.title}</a></td><td>${job.module === "match" ? "Match reference" : videoTypeLabel(job.videoType)}</td><td>${job.mode}</td><td>${statusPill(job.status)}</td><td>${stopButton(job)}</td></tr>`).join("")}
      </tbody></table>` : `<p class="muted">No jobs yet. Open the studio and paste a brief.</p>`}
    </article>
  `);
}

function matchPage() {
  return appShell(`
    <div class="topbar"><div><div class="kicker">Match reference</div><h1 class="serif" style="margin:6px 0 0">Make a video like your sample</h1></div></div>
    <div class="grid-2">
      <form class="card" id="matchForm">
        <p class="muted">Write a prompt, then optionally upload a reference video, a voice sample, or both. The output follows the sample video’s look and the uploaded voice.</p>
        <label>Prompt</label>
        <textarea name="topic" placeholder="Write the topic, facts, or script for the new video…"></textarea>
        <label>Reference video (optional)</label>
        <div class="drop" id="refDrop">Drop MP4, WEBM, or MOV, or click to browse</div>
        <input id="refInput" type="file" accept="video/mp4,video/webm,video/quicktime,video/x-matroska" hidden />
        ${state.referenceVideoName ? `<p class="muted">Selected: ${state.referenceVideoName}</p>` : `<p class="muted">If you upload a reference video, the new output follows that video’s format, pace, and colour.</p>`}
        ${state.referenceVideoBase64 ? `<video class="preview-video" src="${state.referenceVideoBase64}" controls playsinline></video>` : ""}
        <label>Voice sample (optional)</label>
        <div class="drop" id="voiceDrop">Drop WAV, MP3, M4A, or WEBM speech, or click to browse</div>
        <input id="voiceSampleInput" type="file" accept="audio/*,video/webm" hidden />
        ${state.voiceSampleName ? `<p class="muted">Selected: ${state.voiceSampleName}</p>` : `<p class="muted">If you skip this, BriefReel clones speech from the reference video when it has a clear voice track.</p>`}
        ${state.voiceSampleBase64 ? `<audio class="voice-preview" src="${state.voiceSampleBase64}" controls></audio>` : ""}
        <label>Words spoken in the voice sample (optional)</label>
        <input name="voiceTranscript" placeholder="Type the sample sentence if you know it" />
        <label>Fallback studio voice</label>
        <div class="voice-filters">
          <div class="chip ${state.language === "en" ? "active" : ""}" data-language="en">English</div>
          <div class="chip ${state.language === "ta" ? "active" : ""}" data-language="ta">Tamil</div>
          <div class="chip ${state.gender === "female" ? "active" : ""}" data-gender="female">Female</div>
          <div class="chip ${state.gender === "male" ? "active" : ""}" data-gender="male">Male</div>
        </div>
        <div class="voice-grid">
          ${filteredVoices().map((voice) => `
            <div class="voice-card ${state.voiceId === voice.id ? "active" : ""}" data-voice="${voice.id}">
              <strong>${voice.name}</strong>
              <div class="muted">${voice.languageLabel} · ${voice.gender} · ${voice.accent}</div>
            </div>`).join("")}
        </div>
        <label>Output</label>
        <div class="modes">
          <div class="mode ${state.mode === "storyboard" ? "active" : ""}" data-mode="storyboard"><strong>Storyboard</strong><div class="muted">Free scene plan</div></div>
          <div class="mode ${state.mode === "preview" ? "active" : ""}" data-mode="preview"><strong>Preview</strong><div class="muted">1 credit · silent cut</div></div>
          <div class="mode ${state.mode === "full" ? "active" : ""}" data-mode="full"><strong>Full production</strong><div class="muted">1 credit · cloned voice + mux</div></div>
        </div>
        ${state.error ? `<div class="error">${state.error}</div>` : ""}
        <button class="btn btn-gold" style="margin-top:16px" type="submit">Generate matched video</button>
      </form>
      <article class="card">
        <h3>What this module does</h3>
        <p>Reference video is optional. If you upload one, the new video borrows that sample’s look: vertical or landscape frame, scene pace, dominant colour, and accent.</p>
        <p>Voice sample is also optional. If you upload one, full production narrates in that same voice. Keep the sample to 3–12 seconds of clean speech.</p>
        <p class="muted">Credits left: ${creditsLabel()}.</p>
      </article>
    </div>
  `);
}

function studio() {
  return appShell(`
    <div class="topbar"><div><div class="kicker">Create</div><h1 class="serif" style="margin:6px 0 0">New video</h1></div></div>
    <div class="grid-2">
      <form class="card" id="studioForm">
        <label>Video type</label>
        <div class="type-grid" data-tour="video-type">
          ${(state.videoTypes || []).map((item) => `
            <div class="voice-card ${state.videoType === item.id ? "active" : ""}" data-video-type="${item.id}">
              <strong>${item.name}</strong>
              <div class="muted">${item.blurb}</div>
            </div>`).join("")}
        </div>
        <div data-tour="brief">
        <label>Brief / topic</label>
        <textarea name="topic" placeholder="Paste the topic, facts, script, offer, steps, or story notes…"></textarea>
        <label>Source image</label>
        <div class="drop" id="dropzone">Drop image, click to browse, or paste with Ctrl+V</div>
        <input id="imageInput" type="file" accept="image/png,image/jpeg,image/webp" hidden />
        ${state.imageBase64 ? `<img class="preview-img" src="${state.imageBase64}" alt="Infographic preview" />` : ""}
        <label>Reference video (optional)</label>
        <div class="drop" id="refDrop">Drop MP4, WEBM, or MOV, or click to browse</div>
        <input id="refInput" type="file" accept="video/mp4,video/webm,video/quicktime,video/x-matroska" hidden />
        ${state.referenceVideoName ? `<p class="muted">Selected: ${state.referenceVideoName}</p>` : `<p class="muted">Upload a sample video if you want this Reel to follow that video’s format, pace, and colour.</p>`}
        ${state.referenceVideoBase64 ? `<video class="preview-video" src="${state.referenceVideoBase64}" controls playsinline></video>` : ""}
        <label>Voice sample (optional)</label>
        <div class="drop" id="voiceDrop">Drop WAV, MP3, M4A, or WEBM speech, or click to browse</div>
        <input id="voiceSampleInput" type="file" accept="audio/*,video/webm" hidden />
        ${state.voiceSampleName ? `<p class="muted">Selected: ${state.voiceSampleName}</p>` : `<p class="muted">Upload a voice sample if you want the output narrated in that same voice.</p>`}
        ${state.voiceSampleBase64 ? `<audio class="voice-preview" src="${state.voiceSampleBase64}" controls></audio>` : ""}
        <label>Words spoken in the voice sample (optional)</label>
        <input name="voiceTranscript" placeholder="Type the sample sentence if you know it" />
        </div>
        <div data-tour="voice">
        <label>Voice language</label>
        <div class="voice-filters">
          <div class="chip ${state.language === "en" ? "active" : ""}" data-language="en">English</div>
          <div class="chip ${state.language === "ta" ? "active" : ""}" data-language="ta">Tamil</div>
          <div class="chip ${state.gender === "female" ? "active" : ""}" data-gender="female">Female</div>
          <div class="chip ${state.gender === "male" ? "active" : ""}" data-gender="male">Male</div>
        </div>
        <label>Choose a voice</label>
        <div class="voice-grid">
          ${filteredVoices().map((voice) => `
            <div class="voice-card ${state.voiceId === voice.id ? "active" : ""}" data-voice="${voice.id}">
              <strong>${voice.name}</strong>
              <div class="muted">${voice.languageLabel} · ${voice.gender} · ${voice.accent}</div>
            </div>`).join("")}
        </div>
        <button class="btn btn-dark" type="button" id="previewVoiceBtn" style="margin-top:12px">Preview selected voice</button>
        <audio id="voicePreview" class="voice-preview" controls></audio>
        </div>
        <label>Output</label>
        <div class="modes" data-tour="output">
          <div class="mode ${state.mode === "storyboard" ? "active" : ""}" data-mode="storyboard"><strong>Storyboard</strong><div class="muted">Free scene plan</div></div>
          <div class="mode ${state.mode === "preview" ? "active" : ""}" data-mode="preview"><strong>Preview</strong><div class="muted">1 credit · silent cut</div></div>
          <div class="mode ${state.mode === "full" ? "active" : ""}" data-mode="full"><strong>Full production</strong><div class="muted">1 credit · voice + mux</div></div>
        </div>
        ${state.error ? `<div class="error">${state.error}</div>` : ""}
        <button class="btn btn-gold" style="margin-top:16px" type="submit" data-tour="generate">Generate</button>
      </form>
      <article class="card">
        <h3>Brand on this Reel</h3>
        <div class="brand-preview">
          ${state.user.brand.logoDark ? `<img class="mark" src="/${state.user.brand.logoDark}" alt="Brand logo" />` : `<div class="wordmark">${state.user.brand.name}</div>`}
          <div style="margin-top:180px">
            <div class="kicker">${selectedVideoType().introTitle}</div>
            <h2 class="serif">${selectedVideoType().introSubtitle}</h2>
            <p class="muted">${state.user.brand.followTitle}</p>
          </div>
        </div>
        <p class="muted" style="margin-top:14px">Voice: ${selectedVoiceLabel()}. Edit logo and CTA in Brand kit. Credits left: ${creditsLabel()}.</p>
      </article>
    </div>
  `);
}

function guideContent(inApp) {
  const start = inApp
    ? `<button class="btn btn-gold" id="startTourBtnGuide">Start guided tour</button>`
    : `<a class="btn btn-gold" href="/login" data-link>Sign in to start the tour</a>`;
  return `
    <div class="${inApp ? "" : "wrap section"}">
      <div class="kicker">How to use</div>
      <h1 class="serif" style="margin:8px 0 12px">Make a video in 7 steps</h1>
      <p class="lead">BriefReel turns a brief into a branded 9:16 video. Use the guided tour for a walkthrough, or follow these steps.</p>
      <div style="margin:18px 0 24px">${start}</div>
      <div class="guide-steps">
        <article class="card"><h3>1. Open Studio</h3><p>Sign in, then open Studio. Demo login: xena.w@example.org / briefreel.</p></article>
        <article class="card"><h3>2. Choose a video type</h3><p>Pick current affairs, explainer, announcement, promo, documentary, how-to, event recap, or any topic.</p></article>
        <article class="card"><h3>3. Paste the brief</h3><p>Add the topic, facts, script, or steps. Upload a source image if you have one.</p></article>
        <article class="card"><h3>4. Pick a voice</h3><p>Choose English or Tamil, Female or Male, then one of the two voices. Preview it before generating.</p></article>
        <article class="card"><h3>5. Generate a storyboard</h3><p>Storyboard is free. Review the scenes, then render a preview or full production. Each render uses 1 credit.</p></article>
        <article class="card"><h3>6. Brand the video</h3><p>In Brand kit, save your logo, follow title, CTA, accent color, and default voice.</p></article>
        <article class="card"><h3>7. Approve and download</h3><p>Watch the MP4, approve it, then download the video and subtitle file from the job page or Library.</p></article>
      </div>
    </div>
  `;
}

function guidePublic() {
  return `${navPublic()}<main>${guideContent(false)}</main>`;
}

function guidePage() {
  return appShell(guideContent(true));
}

function library() {
  return appShell(`
    <div class="topbar"><div><div class="kicker">Library</div><h1 class="serif" style="margin:6px 0 0">Your Reels</h1></div></div>
    <article class="card" data-tour="library">
      ${state.jobs.length ? `<table class="table"><thead><tr><th>Title</th><th>Type</th><th>Mode</th><th>Status</th><th></th></tr></thead><tbody>
        ${state.jobs.map((job) => `<tr>
          <td>${job.title}</td><td>${videoTypeLabel(job.videoType)}</td><td>${job.mode}</td><td>${statusPill(job.status)}</td>
          <td style="display:flex;gap:8px;align-items:center;justify-content:flex-end">${stopButton(job)}<a href="/app/jobs/${job.id}" data-link>Open</a></td>
        </tr>`).join("")}
      </tbody></table>` : `<p class="muted">Nothing in the library yet.</p>`}
    </article>
  `);
}

function brandPage() {
  const brand = state.user.brand;
  return appShell(`
    <div class="topbar"><div><div class="kicker">Identity</div><h1 class="serif" style="margin:6px 0 0">Brand kit</h1></div></div>
    <div class="grid-2">
      <form class="card" id="brandForm" data-tour="brand">
        <label>Brand name</label><input name="name" value="${brand.name || ""}" />
        <label>Follow title</label><input name="followTitle" value="${brand.followTitle || ""}" />
        <label>CTA line</label><input name="ctaText" value="${brand.ctaText || ""}" />
        <label>Button text</label><input name="ctaButton" value="${brand.ctaButton || ""}" />
        <label>Accent</label><input name="accent" value="${brand.accent || "#E8A317"}" />
        <label>Default voice</label>
        <select name="voiceId">
          ${(state.voices || []).map((voice) => `<option value="${voice.id}" ${((brand.voiceId || state.voiceId) === voice.id) ? "selected" : ""}>${voice.languageLabel} · ${voice.gender} · ${voice.name}</option>`).join("")}
        </select>
        <label>Logo</label>
        <div class="drop" id="logoDrop">Upload PNG, JPG, WEBP, or SVG</div>
        <input id="logoInput" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden />
        ${state.notice ? `<p class="muted">${state.notice}</p>` : ""}
        ${state.error ? `<div class="error">${state.error}</div>` : ""}
        <button class="btn btn-gold" style="margin-top:16px" type="submit">Save brand kit</button>
      </form>
      <article class="card">
        <h3>On-video preview</h3>
        <div class="brand-preview">
          ${brand.logoDark ? `<img class="mark" src="/${brand.logoDark}" alt="Brand logo" />` : `<div class="wordmark">${brand.name}</div>`}
          <div style="margin-top:210px;text-align:center">
            <strong>${brand.followTitle}</strong>
            <p class="muted">${brand.ctaText}</p>
          </div>
        </div>
      </article>
    </div>
  `);
}

function adminPage() {
  const data = state.admin || { accounts: [], jobs: [], stats: { users: 0, jobs: 0, running: 0 } };
  return appShell(`
    <div class="topbar"><div><div class="kicker">Owner</div><h1 class="serif" style="margin:6px 0 0">Admin panel</h1></div></div>
    <div class="stats">
      <article class="card stat"><span class="muted">Users</span><strong>${data.stats.users}</strong></article>
      <article class="card stat"><span class="muted">Jobs</span><strong>${data.stats.jobs}</strong></article>
      <article class="card stat"><span class="muted">Running</span><strong>${data.stats.running}</strong></article>
    </div>
    <article class="card" style="margin-bottom:18px">
      <h3>Accounts</h3>
      <table class="table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Plan</th><th>Credits</th></tr></thead><tbody>
        ${data.accounts.map((account) => `<tr>
          <td>${account.name}</td><td>${account.email}</td><td>${account.role || "producer"}</td><td>${account.plan || "-"}</td>
          <td>${account.unlimited ? "Unlimited" : (account.credits ?? "-")}</td>
        </tr>`).join("")}
      </tbody></table>
    </article>
    <article class="card">
      <h3>All jobs</h3>
      ${data.jobs.length ? `<table class="table"><thead><tr><th>Title</th><th>Type</th><th>Mode</th><th>Status</th><th></th></tr></thead><tbody>
        ${data.jobs.map((job) => `<tr>
          <td>${job.title}</td><td>${videoTypeLabel(job.videoType)}</td><td>${job.mode}</td><td>${statusPill(job.status)}</td>
          <td style="display:flex;gap:8px;align-items:center">${stopButton(job)}<a href="/app/jobs/${job.id}" data-link>Open</a></td>
        </tr>`).join("")}
      </tbody></table>` : `<p class="muted">No jobs yet.</p>`}
    </article>
  `);
}

function billing() {
  return appShell(`
    <div class="topbar"><div><div class="kicker">Plan</div><h1 class="serif" style="margin:6px 0 0">Billing</h1></div></div>
    <article class="card" style="margin-bottom:18px">
      <h3>${state.user.org.planName}</h3>
      <p>${creditsLabel()} credits remaining. This local product uses demo upgrades: choosing a plan adds that plan’s credits immediately.</p>
    </article>
    <div class="grid-3">
      ${["starter", "studio", "institute"].map((plan) => `
        <article class="card">
          <h3>${plan[0].toUpperCase() + plan.slice(1)}</h3>
          <button class="btn ${state.user.org.plan === plan ? "btn-dark" : "btn-gold"}" data-plan="${plan}">
            ${state.user.org.plan === plan ? "Current plan" : "Switch plan"}
          </button>
        </article>`).join("")}
    </div>
  `);
}

function defaultLayout() {
  return { scale: 1, x: 0, y: 0 };
}

function currentLayout() {
  if (!state.job) return defaultLayout();
  if (state.layoutJobId !== state.job.id || !state.layout) {
    state.layoutJobId = state.job.id;
    state.layout = { ...defaultLayout(), ...(state.job.layout || {}) };
  }
  return state.layout;
}

function layoutTransform(layout) {
  return `translate(${layout.x}%, ${layout.y}%) scale(${layout.scale})`;
}

function applyLayoutPreview() {
  const video = $("#layoutVideo");
  const layout = currentLayout();
  if (video) video.style.transform = layoutTransform(layout);
  const sizeVal = $("#layoutSizeVal");
  const xVal = $("#layoutXVal");
  const yVal = $("#layoutYVal");
  if (sizeVal) sizeVal.textContent = `${Math.round(layout.scale * 100)}%`;
  if (xVal) xVal.textContent = `${layout.x.toFixed(1)}%`;
  if (yVal) yVal.textContent = `${layout.y.toFixed(1)}%`;
  const sizeInput = $("#layoutSize");
  const xInput = $("#layoutX");
  const yInput = $("#layoutY");
  if (sizeInput) sizeInput.value = String(Math.round(layout.scale * 100));
  if (xInput) xInput.value = String(layout.x);
  if (yInput) yInput.value = String(layout.y);
}

function jobPage() {
  const job = state.job;
  if (!job) return appShell(`<p>Loading job…</p>`);
  const scenes = job.spec?.scenes || [];
  const layout = job.videoUrl ? currentLayout() : defaultLayout();
  const sourceUrl = job.sourceVideoUrl || job.videoUrl;
  const cacheKey = job.updatedAt || Date.now();
  return appShell(`
    <div class="topbar">
      <div><div class="kicker">${job.module === "match" ? "Match reference" : videoTypeLabel(job.videoType)} · ${job.mode}${job.stage && job.stage !== job.mode ? " · " + job.stage : ""} · ${voiceLabel(job.voiceId)}</div><h1 class="serif" style="margin:6px 0 0">${job.title}</h1></div>
      <div style="display:flex;gap:8px;align-items:center">${statusPill(job.status)}${stopButton(job)}</div>
    </div>
    ${job.error ? `<div class="error">${job.error}</div>` : ""}
    <div class="job-layout">
      <article class="card">
        <h3>Storyboard</h3>
        ${scenes.length ? scenes.map((scene) => `
          <div class="scene"><div class="muted">${scene.template}</div><div><strong>${scene.title || scene.tag || scene.id}</strong><div class="muted">${scene.voiceover || scene.subtitle || ""}</div></div></div>
        `).join("") : `<p class="muted">Scenes will appear here as soon as the spec is ready.</p>`}
      </article>
      <div>
        <article class="card" style="margin-bottom:18px">
          <h3>Output</h3>
          ${job.videoUrl ? `<div class="layout-stage" id="layoutStage">
              <video id="layoutVideo" src="${sourceUrl}?t=${cacheKey}" controls playsinline style="transform:${layoutTransform(layout)}"></video>
              <div class="layout-handle" id="layoutHandle">Drag to move</div>
            </div>
            <div class="layout-editor">
              <p class="muted">Adjust size and position on the finished video. Apply writes a new MP4 without rendering the scenes again.</p>
              <label for="layoutSize">Size <span id="layoutSizeVal">${Math.round(layout.scale * 100)}%</span></label>
              <input id="layoutSize" type="range" min="40" max="180" step="1" value="${Math.round(layout.scale * 100)}">
              <label for="layoutX">Horizontal position <span id="layoutXVal">${Number(layout.x).toFixed(1)}%</span></label>
              <input id="layoutX" type="range" min="-45" max="45" step="0.5" value="${layout.x}">
              <label for="layoutY">Vertical position <span id="layoutYVal">${Number(layout.y).toFixed(1)}%</span></label>
              <input id="layoutY" type="range" min="-45" max="45" step="0.5" value="${layout.y}">
              <div class="layout-values"><span>Live preview</span><span>No extra credits</span></div>
            </div>
            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
              <button class="btn btn-gold" id="applyLayoutBtn" ${state.layoutBusy ? "disabled" : ""}>${state.layoutBusy ? "Applying…" : "Apply size & position"}</button>
              <button class="btn btn-ghost" id="resetLayoutBtn">Reset</button>
              <a class="btn btn-ghost" href="${job.videoUrl}" download>Download MP4</a>
              ${job.srtUrl ? `<a class="btn btn-ghost" href="${job.srtUrl}" download>Download SRT</a>` : ""}
              ${job.status !== "approved" ? `<button class="btn btn-dark" id="approveBtn">Approve</button>` : ""}
            </div>` : `<p class="muted">${job.status === "running" || job.status === "queued" ? "Production is in progress. You can stop this video at any time." : job.status === "stopped" ? "This video was stopped. Render again when the storyboard looks right." : "No MP4 yet. Render this storyboard when the scenes look right."}</p>
            ${canStop(job) ? `<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${stopButton(job)}</div>` : ""}
            ${job.spec && !["queued", "running"].includes(job.status) ? `<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
              <button class="btn btn-gold" data-render="preview">Render preview</button>
              <button class="btn btn-dark" data-render="full">Full production</button>
              <div class="muted" style="width:100%">Uses ${voiceLabel(job.voiceId)}</div>
            </div>` : ""}`}
        </article>
        <article class="card"><h3>Engine log</h3><div class="log">${job.logs || "Waiting for the worker…"}</div></article>
      </div>
    </div>
  `);
}

async function refreshMe() {
  const data = await api("/api/me");
  state.user = data.user;
  state.engine = data.engine;
  if (!state.voices.length) {
    const voices = await api("/api/voices");
    state.voices = voices.voices || [];
  }
  if (!state.videoTypes.length) {
    const types = await api("/api/video-types");
    state.videoTypes = types.videoTypes || [];
  }
  if (state.user?.brand?.voiceId && !state._voiceHydrated) {
    const brandVoice = state.voices.find((voice) => voice.id === state.user.brand.voiceId);
    if (brandVoice) {
      state.voiceId = brandVoice.id;
      state.language = brandVoice.language;
      state.gender = brandVoice.gender;
    }
    state._voiceHydrated = true;
  }
}

async function refreshJobs() {
  if (!state.user) return;
  const data = await api("/api/jobs");
  state.jobs = data.jobs || [];
}

function bindCommon() {
  document.querySelectorAll("[data-link]").forEach((el) => {
    el.addEventListener("click", (event) => {
      const href = el.getAttribute("href");
      if (!href || href.startsWith("/#")) return;
      event.preventDefault();
      go(href);
    });
  });
  const logoutBtn = $("#logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      await api("/api/auth/logout", { method: "POST", body: "{}" });
      state.user = null;
      state.tourOpen = false;
      go("/");
    });
  }
  ["startTourBtn", "startTourBtnTop", "startTourBtnGuide"].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener("click", () => startTour());
  });
}

function startTour() {
  state.tourOpen = true;
  state.tourStep = 0;
  paintTour();
}

function endTour(markDone) {
  state.tourOpen = false;
  if (markDone) localStorage.setItem("briefreel_tour_done", "1");
  document.querySelectorAll(".tour-target").forEach((el) => el.classList.remove("tour-target"));
  document.getElementById("tourRoot")?.remove();
}

function paintTour() {
  if (!state.tourOpen || !state.user) {
    document.getElementById("tourRoot")?.remove();
    document.querySelectorAll(".tour-target").forEach((el) => el.classList.remove("tour-target"));
    return;
  }
  const step = TOUR_STEPS[state.tourStep];
  if (!step) {
    endTour(true);
    return;
  }
  if (route() !== step.path) {
    go(step.path);
    return;
  }
  document.querySelectorAll(".tour-target").forEach((el) => el.classList.remove("tour-target"));
  const target = document.querySelector(step.target);
  if (target) {
    target.classList.add("tour-target");
    target.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  let root = document.getElementById("tourRoot");
  if (!root) {
    root = document.createElement("div");
    root.id = "tourRoot";
    document.body.appendChild(root);
  }
  const last = state.tourStep === TOUR_STEPS.length - 1;
  root.innerHTML = `
    <div class="tour-backdrop"></div>
    <div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tourTitle">
      <div class="kicker">Guide tour · ${state.tourStep + 1} / ${TOUR_STEPS.length}</div>
      <h3 id="tourTitle">${step.title}</h3>
      <p>${step.body}</p>
      <div class="tour-actions">
        <button class="btn btn-ghost" id="tourSkip">Skip</button>
        <div style="display:flex;gap:8px">
          <button class="btn btn-dark" id="tourBack" ${state.tourStep === 0 ? "disabled" : ""}>Back</button>
          <button class="btn btn-gold" id="tourNext">${last ? "Finish" : "Next"}</button>
        </div>
      </div>
    </div>
  `;
  $("#tourSkip")?.addEventListener("click", () => endTour(true));
  $("#tourBack")?.addEventListener("click", () => {
    state.tourStep = Math.max(0, state.tourStep - 1);
    paintTour();
  });
  $("#tourNext")?.addEventListener("click", () => {
    if (last) endTour(true);
    else {
      state.tourStep += 1;
      paintTour();
    }
  });
}

function readFile(file, cb) {
  const reader = new FileReader();
  reader.onload = () => cb(reader.result, (file.type.split("/")[1] || "png").replace("jpeg", "jpg").replace("svg+xml", "svg"));
  reader.readAsDataURL(file);
}

function fileExt(file, fallback) {
  const fromName = (file.name.split(".").pop() || "").toLowerCase();
  if (fromName) return fromName === "jpeg" ? "jpg" : fromName;
  return fallback;
}

function bindReferenceUploads() {
  const refDrop = $("#refDrop");
  const refInput = $("#refInput");
  const voiceDrop = $("#voiceDrop");
  const voiceSampleInput = $("#voiceSampleInput");
  if (refDrop && refInput) {
    refDrop.addEventListener("click", () => refInput.click());
    refInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      readFile(file, (b64) => {
        state.referenceVideoBase64 = b64;
        state.referenceVideoExt = fileExt(file, "mp4");
        state.referenceVideoName = file.name;
        render();
      });
    });
  }
  if (voiceDrop && voiceSampleInput) {
    voiceDrop.addEventListener("click", () => voiceSampleInput.click());
    voiceSampleInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      readFile(file, (b64) => {
        state.voiceSampleBase64 = b64;
        state.voiceSampleExt = fileExt(file, "wav");
        state.voiceSampleName = file.name;
        render();
      });
    });
  }
}

function clearReferenceUploads() {
  state.referenceVideoBase64 = null;
  state.referenceVideoName = "";
  state.voiceSampleBase64 = null;
  state.voiceSampleName = "";
}

function bindPage() {
  const authFormEl = $("#authForm");
  if (authFormEl) {
    authFormEl.addEventListener("submit", async (event) => {
      event.preventDefault();
      state.error = "";
      const form = new FormData(authFormEl);
      const payload = Object.fromEntries(form.entries());
      try {
        const path = route() === "/signup" ? "/api/auth/signup" : "/api/auth/login";
        const data = await api(path, { method: "POST", body: JSON.stringify(payload) });
        state.user = data.user;
        go("/app");
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  }

  const matchForm = $("#matchForm");
  if (matchForm) {
    bindReferenceUploads();
    matchForm.querySelectorAll("[data-mode]").forEach((el) => {
      el.addEventListener("click", () => { state.mode = el.dataset.mode; render(); });
    });
    matchForm.querySelectorAll("[data-language]").forEach((el) => {
      el.addEventListener("click", () => { state.language = el.dataset.language; syncVoiceSelection(); render(); });
    });
    matchForm.querySelectorAll("[data-gender]").forEach((el) => {
      el.addEventListener("click", () => { state.gender = el.dataset.gender; syncVoiceSelection(); render(); });
    });
    matchForm.querySelectorAll("[data-voice]").forEach((el) => {
      el.addEventListener("click", () => { state.voiceId = el.dataset.voice; render(); });
    });
    matchForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      state.error = "";
      const form = new FormData(matchForm);
      try {
        const data = await api("/api/jobs", {
          method: "POST",
          body: JSON.stringify({
            module: "match",
            topic: form.get("topic"),
            mode: state.mode,
            voiceId: state.voiceId,
            language: state.language,
            videoType: "current_affairs",
            referenceVideoBase64: state.referenceVideoBase64,
            referenceVideoExt: state.referenceVideoExt,
            voiceSampleBase64: state.voiceSampleBase64,
            voiceSampleExt: state.voiceSampleExt,
            voiceTranscript: form.get("voiceTranscript"),
          }),
        });
        clearReferenceUploads();
        state.user = data.user;
        go(`/app/jobs/${data.job.id}`);
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  }

  const studioForm = $("#studioForm");
  if (studioForm) {
    const dropzone = $("#dropzone");
    const imageInput = $("#imageInput");
    dropzone.addEventListener("click", () => imageInput.click());
    imageInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) readFile(file, (b64, ext) => { state.imageBase64 = b64; state.imageExt = ext; render(); });
    });
    bindReferenceUploads();
    document.querySelectorAll("[data-mode]").forEach((el) => {
      el.addEventListener("click", () => { state.mode = el.dataset.mode; render(); });
    });
    document.querySelectorAll("[data-language]").forEach((el) => {
      el.addEventListener("click", () => { state.language = el.dataset.language; syncVoiceSelection(); render(); });
    });
    document.querySelectorAll("[data-gender]").forEach((el) => {
      el.addEventListener("click", () => { state.gender = el.dataset.gender; syncVoiceSelection(); render(); });
    });
    document.querySelectorAll("[data-voice]").forEach((el) => {
      el.addEventListener("click", () => { state.voiceId = el.dataset.voice; render(); });
    });
    document.querySelectorAll("[data-video-type]").forEach((el) => {
      el.addEventListener("click", () => { state.videoType = el.dataset.videoType; render(); });
    });
    const previewVoiceBtn = $("#previewVoiceBtn");
    if (previewVoiceBtn) {
      previewVoiceBtn.addEventListener("click", () => {
        const player = $("#voicePreview");
        const voice = (state.voices || []).find((item) => item.id === state.voiceId);
        if (player && voice) {
          player.src = voice.sampleUrl;
          player.play().catch(() => {});
        }
      });
    }
    studioForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      state.error = "";
      const form = new FormData(studioForm);
      const topic = form.get("topic");
      try {
        const data = await api("/api/jobs", {
          method: "POST",
          body: JSON.stringify({
            topic,
            mode: state.mode,
            voiceId: state.voiceId,
            language: state.language,
            videoType: state.videoType,
            imageBase64: state.imageBase64,
            imageExt: state.imageExt,
            referenceVideoBase64: state.referenceVideoBase64,
            referenceVideoExt: state.referenceVideoExt,
            voiceSampleBase64: state.voiceSampleBase64,
            voiceSampleExt: state.voiceSampleExt,
            voiceTranscript: form.get("voiceTranscript"),
            module: state.referenceVideoBase64 || state.voiceSampleBase64 ? "match" : "studio",
          }),
        });
        state.imageBase64 = null;
        clearReferenceUploads();
        state.user = data.user;
        go(`/app/jobs/${data.job.id}`);
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  }

  const brandForm = $("#brandForm");
  if (brandForm) {
    const logoDrop = $("#logoDrop");
    const logoInput = $("#logoInput");
    logoDrop.addEventListener("click", () => logoInput.click());
    logoInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) readFile(file, (b64, ext) => { state.logoBase64 = b64; state.logoExt = ext; });
    });
    brandForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      state.error = "";
      const payload = Object.fromEntries(new FormData(brandForm).entries());
      if (state.logoBase64) {
        payload.logoBase64 = state.logoBase64;
        payload.logoExt = state.logoExt;
      }
      try {
        const data = await api("/api/brand", { method: "POST", body: JSON.stringify(payload) });
        state.user = data.user;
        state.logoBase64 = null;
        state.notice = "Brand kit saved.";
        render();
      } catch (err) {
        state.error = err.message;
        render();
      }
    });
  }

  document.querySelectorAll("[data-plan]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const data = await api("/api/billing/upgrade", { method: "POST", body: JSON.stringify({ plan: btn.dataset.plan }) });
      state.user = data.user;
      render();
    });
  });

  const approveBtn = $("#approveBtn");
  if (approveBtn && state.job) {
    approveBtn.addEventListener("click", async () => {
      const data = await api(`/api/jobs/${state.job.id}/approve`, { method: "POST", body: "{}" });
      state.job = data.job;
      render();
    });
  }

  document.querySelectorAll("[data-render]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const data = await api(`/api/jobs/${state.job.id}/render`, {
          method: "POST",
          body: JSON.stringify({ mode: btn.dataset.render, voiceId: state.job.voiceId || state.voiceId }),
        });
        state.job = data.job;
        state.user = data.user;
        state.layout = null;
        state.layoutJobId = null;
        render();
      } catch (err) {
        state.error = err.message;
        alert(err.message);
      }
    });
  });

  bindLayoutEditor();
  bindStopButtons();
}

async function stopJob(jobId) {
  const data = await api(`/api/jobs/${jobId}/stop`, { method: "POST", body: "{}" });
  if (state.job && state.job.id === jobId) state.job = data.job;
  if (data.user) state.user = data.user;
  await refreshJobs();
  render();
}

function bindStopButtons() {
  document.querySelectorAll("[data-stop]").forEach((btn) => {
    btn.addEventListener("click", async (event) => {
      event.preventDefault();
      event.stopPropagation();
      btn.disabled = true;
      btn.textContent = "Stopping…";
      try {
        await stopJob(btn.dataset.stop);
      } catch (err) {
        btn.disabled = false;
        btn.textContent = "Stop";
        alert(err.message);
      }
    });
  });
}

function bindLayoutEditor() {
  const stage = $("#layoutStage");
  const handle = $("#layoutHandle");
  const sizeInput = $("#layoutSize");
  const xInput = $("#layoutX");
  const yInput = $("#layoutY");
  if (!stage || !sizeInput || !xInput || !yInput) return;

  const syncFromInputs = () => {
    state.layout = {
      scale: Number(sizeInput.value) / 100,
      x: Number(xInput.value),
      y: Number(yInput.value),
    };
    state.layoutJobId = state.job.id;
    applyLayoutPreview();
  };
  sizeInput.addEventListener("input", syncFromInputs);
  xInput.addEventListener("input", syncFromInputs);
  yInput.addEventListener("input", syncFromInputs);

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;
  handle.addEventListener("pointerdown", (event) => {
    dragging = true;
    startX = event.clientX;
    startY = event.clientY;
    const layout = currentLayout();
    originX = layout.x;
    originY = layout.y;
    handle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  handle.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const rect = stage.getBoundingClientRect();
    const layout = currentLayout();
    layout.x = Math.max(-45, Math.min(45, originX + ((event.clientX - startX) / rect.width) * 100));
    layout.y = Math.max(-45, Math.min(45, originY + ((event.clientY - startY) / rect.height) * 100));
    applyLayoutPreview();
  });
  handle.addEventListener("pointerup", () => { dragging = false; });
  handle.addEventListener("pointercancel", () => { dragging = false; });

  const resetBtn = $("#resetLayoutBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.layout = defaultLayout();
      state.layoutJobId = state.job.id;
      applyLayoutPreview();
    });
  }

  const applyBtn = $("#applyLayoutBtn");
  if (applyBtn) {
    applyBtn.addEventListener("click", async () => {
      const layout = currentLayout();
      state.layoutBusy = true;
      applyBtn.disabled = true;
      applyBtn.textContent = "Applying…";
      try {
        const data = await api(`/api/jobs/${state.job.id}/layout`, {
          method: "POST",
          body: JSON.stringify(layout),
        });
        state.job = data.job;
        state.layout = { ...defaultLayout(), ...(data.job.layout || layout) };
        state.layoutJobId = data.job.id;
        state.layoutBusy = false;
        render();
      } catch (err) {
        state.layoutBusy = false;
        applyBtn.disabled = false;
        applyBtn.textContent = "Apply size & position";
        alert(err.message);
      }
    });
  }
}

async function render() {
  const path = route();
  const app = $("#app");
  const privateRoute = path.startsWith("/app");
  try {
    if (!state.engine) await refreshMe();
    if (privateRoute) {
      if (!state.user) {
        go("/login");
        return;
      }
      await refreshJobs();
      if (path.startsWith("/app/jobs/")) {
        const id = path.split("/").pop();
        const data = await api(`/api/jobs/${id}`);
        state.job = data.job;
      }
      if (path === "/app/admin") {
        if (state.user.role !== "admin") {
          go("/app");
          return;
        }
        state.admin = await api("/api/admin/overview");
      }
    }
  } catch (err) {
    state.error = err.message;
  }

  if (path === "/") app.innerHTML = landing();
  else if (path === "/pricing") app.innerHTML = pricing();
  else if (path === "/guide") app.innerHTML = guidePublic();
  else if (path === "/login") app.innerHTML = authForm("login");
  else if (path === "/signup") app.innerHTML = authForm("signup");
  else if (path === "/app") app.innerHTML = overview();
  else if (path === "/app/studio") app.innerHTML = studio();
  else if (path === "/app/match") app.innerHTML = matchPage();
  else if (path === "/app/library") app.innerHTML = library();
  else if (path === "/app/brand") app.innerHTML = brandPage();
  else if (path === "/app/billing") app.innerHTML = billing();
  else if (path === "/app/guide") app.innerHTML = guidePage();
  else if (path === "/app/admin") app.innerHTML = adminPage();
  else if (path.startsWith("/app/jobs/")) app.innerHTML = jobPage();
  else app.innerHTML = landing();

  bindCommon();
  bindPage();
  if (state.user && path.startsWith("/app") && !state.tourAutoChecked) {
    state.tourAutoChecked = true;
    if (!localStorage.getItem("briefreel_tour_done")) startTour();
    else paintTour();
  } else {
    paintTour();
  }
}

window.addEventListener("popstate", render);
window.addEventListener("paste", (event) => {
  if (route() !== "/app/studio") return;
  const items = event.clipboardData?.items || [];
  for (const item of items) {
    if (item.type.startsWith("image/")) {
      readFile(item.getAsFile(), (b64, ext) => { state.imageBase64 = b64; state.imageExt = ext; render(); });
      break;
    }
  }
});

setInterval(async () => {
  const path = route();
  const busy = (state.jobs || []).some((job) => ["queued", "running"].includes(job.status))
    || (state.job && ["queued", "running"].includes(state.job.status));
  if (!busy) return;
  if (path.startsWith("/app/jobs/") && state.job && ["queued", "running"].includes(state.job.status)) {
    try {
      const data = await api(`/api/jobs/${state.job.id}`);
      state.job = data.job;
      render();
    } catch (_) {}
    return;
  }
  if (path === "/app" || path === "/app/library" || path === "/app/admin") {
    try {
      await refreshJobs();
      if (path === "/app/admin" && state.user?.role === "admin") {
        state.admin = await api("/api/admin/overview");
      }
      render();
    } catch (_) {}
  }
}, 1500);

render();
