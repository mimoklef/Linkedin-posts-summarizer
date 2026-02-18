// ==UserScript==
// @name         LinkedIn – Summary in 1 click (with Groq A.I)
// @name:fr      LinkedIn – Résumé en 1 clic (avec l'I.A Groq)
// @namespace    mb.linkedin.groq.summary.v3
// @version      1.13
// @description  Summarize LinkedIn posts instantly with Groq AI (free).
// @description:fr Résume les posts LinkedIn instantanément avec l’IA Groq (gratuite).
// @author       Morgan Bouyakhlef - https://github.com/mimoklef
// @license      MIT
// @match        https://www.linkedin.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      api.groq.com
// @downloadURL https://update.greasyfork.org/scripts/566658/LinkedIn%20%E2%80%93%20Summary%20in%201%20click%20%28with%20Groq%20AI%29.user.js
// @updateURL https://update.greasyfork.org/scripts/566658/LinkedIn%20%E2%80%93%20Summary%20in%201%20click%20%28with%20Groq%20AI%29.meta.js
// ==/UserScript==

(() => {
  "use strict";

  // ---------------------------
  // i18n
  // ---------------------------
  const I18N = {
    fr: {
      // UI
      settingsTitle: "Paramètres – Résumé (Groq)",
      close: "Fermer",
      settings: "Paramètres",
      apiKeyCard: "Clé API",
      apiKeyLabel: "Clé Groq (stockée localement)",
      apiKeyTip: "Sans cette clé, le script ne peut pas appeler Groq. Elle reste dans Tampermonkey (sur ton PC).",
      apiKeyPlaceholder: "Colle ta clé ici",
      saveKey: "Enregistrer la clé",
      delKey: "Supprimer la clé",

      generationCard: "Réglages",
      model: "Modèle",
      modelTip: "Quel “cerveau” Groq utiliser. Dans le feed, tu verras M1 / M2 pour faire simple.",
      length: "Longueur",
      lengthTip: "Court = très bref. Moyen = normal. Long = plus détaillé.",
      voice: "Voix",
      voiceTip: "3ème personne: “L’auteur…”. 1ère personne: “Je…”.",
      cache: "Cache",
      cacheTip:
        "Activé : garde les résumés et te permet de les retrouver. Désactivé : rien n’est sauvegardé (mais tu peux quand même switcher résumé/original sur le post).",
      minChars: "Minimum de caractères (IA + bouton)",
      minCharsTip:
        "En dessous de ce seuil, le bouton “Résumer” est grisé/désactivé (pas de résumé). Au-dessus, l’IA est utilisée.",
      language: "Langue",
      languageTip: "Langue de l’interface + langue FORCÉE du résumé (français ou anglais).",
      langFr: "Français",
      langEn: "English",

      on: "Activé",
      off: "Désactivé",
      purgeAll: "Supprimer tous les résumés (cache)",
      purgeConfirm: "Supprimer TOUS les résumés sauvegardés (cache) ? (irréversible)",
      cachePurged: "Cache supprimé (tous les résumés).",

      reset: "Réinitialiser",
      saveAll: "Enregistrer les réglages",
      saved: "Réglages enregistrés.",
      resetDone: "Réglages réinitialisés.",

      // Buttons
      summarize: "Résumer",
      resummarize: "Re-résumer",
      tooShort: "Trop court",
      showSummary: "Afficher le résumé",
      showOriginal: "Afficher l’original",

      // Toasts / errors
      missingKeyToast: "Clé Groq manquante. Va dans ⚙️ Paramètres ou colle-la au prompt.",
      keyPrompt: "Colle ta clé Groq API (console.groq.com/keys).",
      keyMissingError: "Clé API manquante.",
      keySaved: "Clé enregistrée.",
      keyDeleted: "Clé supprimée.",
      networkError: "Erreur réseau vers Groq",
      timeoutError: "Timeout vers Groq",
      emptyResponseError: "Réponse vide (choices[0].message.content introuvable).",
      textNotFound: "Texte introuvable.",
      postTooShortToast: (min) => `Post trop court (min: ${min}).`,
      summaryGenerated: "Résumé généré.",
      summaryShownCache: "Résumé affiché (cache).",

      // Chips
      chipCache: "cache",
      chipCacheTip: "Affiché depuis la sauvegarde",
      chipDiff: "réglages différents",
      chipDiffTip: "Réglages actuels ≠ résumé affiché",
      chipModelTip: "Modèle (abrégé)",
      chipLengthTip: "Longueur",
      chipVoiceTip: "Voix",

      // Labels
      lengthShort: "Court",
      lengthMedium: "Moyen",
      lengthLong: "Long",
      voiceFirst: "1ère personne",
      voiceThird: "3ème personne",

      // Tutorial
      tutorialTitle: "Tutoriel",
      tutorialApiKeyBold: "Clé API :",
      tutorialSummariesBold: "Résumés :",
      tutorialCacheBold: "Cache :",
      tutorialMinBold: "Seuil minimum :",
      tutorialHtml: `
        <h4>Tutoriel</h4>
        <b>Clé API :</b><br>
        Le script nécessite une clé API Groq (gratuite).<br>
        Va sur <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">console.groq.com/keys</a>,
        connecte toi ou crée un compte, puis crée une clé, copie-la puis colle-la dans le champ prévu dans les paramètres.<br><br>

        <b>Résumés :</b><br>
        1) Sur un post, clique sur <b>Résumer</b>.<br>
        2) Le résumé s'affiche à la place du post.<br>
        3) Tu peux revenir au post original avec le bouton <b>Afficher l’original</b>.<br>
        4) Clique à nouveau sur le bouton pour réafficher le résumé.<br><br>
        Si tu cliques sur "Résumer" alors qu’un résumé est déjà affiché, il sera régénéré avec les réglages actuels.<br><br>

        <b>Cache :</b><br>
        Si le cache est activé, les résumés sont enregistrés même si tu actualises la page.<br>
        Tu peux les retrouver via la liste déroulante (s’il y en a plusieurs).<br>
        Si le cache est désactivé, rien n’est sauvegardé, mais tu peux toujours basculer entre le résumé et le post.<br><br>

        <b>Seuil minimum :</b><br>
        Tu peux régler le nombre minimum de caractères. En-dessous, le bouton “Résumer” sera désactivé (post trop court).<br>
      `,
    },

    en: {
      // UI
      settingsTitle: "Settings – Summary (Groq)",
      close: "Close",
      settings: "Settings",
      apiKeyCard: "API Key",
      apiKeyLabel: "Groq key (stored locally)",
      apiKeyTip: "Without this key, the script can't call Groq. It stays in Tampermonkey (on your computer).",
      apiKeyPlaceholder: "Paste your key here",
      saveKey: "Save key",
      delKey: "Delete key",

      generationCard: "Options",
      model: "Model",
      modelTip: "Which Groq “brain” to use. In the feed, you'll see M1 / M2 for simplicity.",
      length: "Length",
      lengthTip: "Short = very brief. Medium = normal. Long = more detailed.",
      voice: "Voice",
      voiceTip: "3rd person: “The author…”. 1st person: “I…”.",
      cache: "Cache",
      cacheTip:
        "On: keeps summaries so you can find them again. Off: nothing is saved (but you can still toggle summary/original on the post).",
      minChars: "Minimum characters (AI + button)",
      minCharsTip:
        "Below this threshold, the “Summarize” button is disabled (no summary). Above it, the AI is used.",
      language: "Language",
      languageTip: "UI language + FORCED summary language (French or English).",
      langFr: "French",
      langEn: "English",

      on: "On",
      off: "Off",
      purgeAll: "Delete all summaries (cache)",
      purgeConfirm: "Delete ALL saved summaries (cache)? (irreversible)",
      cachePurged: "Cache cleared (all summaries).",

      reset: "Reset",
      saveAll: "Save settings",
      saved: "Settings saved.",
      resetDone: "Settings reset.",

      // Buttons
      summarize: "Summarize",
      resummarize: "Re-summarize",
      tooShort: "Too short",
      showSummary: "Show summary",
      showOriginal: "Show original",

      // Toasts / errors
      missingKeyToast: "Missing Groq key. Go to ⚙️ Settings or paste it in the prompt.",
      keyPrompt: "Paste your Groq API key (console.groq.com/keys).",
      keyMissingError: "Missing API key.",
      keySaved: "Key saved.",
      keyDeleted: "Key deleted.",
      networkError: "Network error to Groq",
      timeoutError: "Groq timeout",
      emptyResponseError: "Empty response (choices[0].message.content missing).",
      textNotFound: "Text not found.",
      postTooShortToast: (min) => `Post too short (min: ${min}).`,
      summaryGenerated: "Summary generated.",
      summaryShownCache: "Summary shown (cache).",

      // Chips
      chipCache: "cache",
      chipCacheTip: "Shown from saved cache",
      chipDiff: "different settings",
      chipDiffTip: "Current settings ≠ displayed summary",
      chipModelTip: "Model (short)",
      chipLengthTip: "Length",
      chipVoiceTip: "Voice",

      // Labels
      lengthShort: "Short",
      lengthMedium: "Medium",
      lengthLong: "Long",
      voiceFirst: "1st person",
      voiceThird: "3rd person",

      // Tutorial
      tutorialTitle: "How it works",
      tutorialApiKeyBold: "API key:",
      tutorialSummariesBold: "Summaries:",
      tutorialCacheBold: "Cache:",
      tutorialMinBold: "Minimum threshold:",
      tutorialHtml: `
        <h4>How it works</h4>
        <b>API key:</b><br>
        This script needs a (free) Groq API key.<br>
        Go to <a href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">console.groq.com/keys</a>,
        sign in or create an account, create a key, copy it, then paste it into the settings field.<br><br>

        <b>Summaries:</b><br>
        1) On a post, click <b>Summarize</b>.<br>
        2) The summary replaces the post content.<br>
        3) You can go back to the original with <b>Show original</b>.<br>
        4) Click again to show the summary again.<br><br>
        If you click "Summarize" while a summary is already shown, it will be regenerated with the current settings.<br><br>

        <b>Cache:</b><br>
        If cache is on, summaries are saved even if you refresh the page.<br>
        You can pick them from the dropdown (if there are multiple).<br>
        If cache is off, nothing is saved, but you can still toggle summary/original on the post.<br><br>

        <b>Minimum threshold:</b><br>
        You can set a minimum number of characters. Below it, the “Summarize” button is disabled (post too short).<br>
      `,
    },
  };

  // ---------------------------
  // SETTINGS
  // ---------------------------
  const DEFAULT_SETTINGS = {
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.1-8b-instant",
    availableModels: [
      { id: "llama-3.1-8b-instant", label: "Llama 3.1 8B (instant, fast)" },
      { id: "llama-3.3-70b-versatile", label: "Llama 3.3 70B (versatile, best)" },
    ],
    length: "court", // court | moyen | long
    voice: "troisieme", // troisieme | premiere
    language: "fr", // fr | en 
    cacheEnabled: false,
    minCharsToSummarize: 240,
    timeoutMs: 25000,
  };

  const STORE = {
    key: "mbsum_groq_key",
    settings: "mbsum_groq_settings_v3",
    cachePrefix: "mbsum_groq_cache_v3_post_",
    cacheEpoch: "mbsum_cache_epoch_v3",
  };

  function loadSettings() {
    const raw = GM_getValue(STORE.settings, null);
    if (!raw) return { ...DEFAULT_SETTINGS };
    try {
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        availableModels: DEFAULT_SETTINGS.availableModels,
        language: parsed?.language === "en" ? "en" : "fr",
      };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }
  function saveSettings(s) {
    GM_setValue(STORE.settings, JSON.stringify(s));
  }

  let SETTINGS = loadSettings();

  function t(key, ...args) {
    const lang = SETTINGS.language === "en" ? "en" : "fr";
    const dict = I18N[lang] || I18N.fr;
    const v = dict[key];
    if (typeof v === "function") return v(...args);
    return v != null ? v : (I18N.fr[key] != null ? I18N.fr[key] : key);
  }

  function getApiKey() { return GM_getValue(STORE.key, ""); }
  function setApiKey(k) { GM_setValue(STORE.key, k ? String(k).trim() : ""); }

  // ---------------------------
  // Model short names
  // ---------------------------
  function modelShortName(modelId) {
    const idx = SETTINGS.availableModels.findIndex((m) => m.id === modelId);
    return idx >= 0 ? `M${idx + 1}` : "Mx";
  }

  // ---------------------------
  // CSS
  // ---------------------------
  GM_addStyle(`
  :root{
    --mb-bg: #ffffff;
    --mb-fg: rgba(15, 23, 42, .92);
    --mb-muted: rgba(15, 23, 42, .62);
    --mb-border: rgba(15, 23, 42, .12);
    --mb-soft: rgba(15, 23, 42, .04);

    --mb-accent: 56 189 248;
    --mb-accent2: 99 102 241;
    --mb-danger: 220 38 38;

    --mb-radius: 14px;
    --mb-radius2: 18px;
    --mb-pill: 999px;

    --mb-shadow-1: 0 6px 20px rgba(2, 6, 23, .10);
    --mb-shadow-2: 0 14px 44px rgba(2, 6, 23, .16);
    --mb-inset: inset 0 1px 0 rgba(255,255,255,.75);

    --mb-glass: rgba(255,255,255,.72);
    --mb-backdrop: rgba(2, 6, 23, .55);

    --mb-ring: 0 0 0 4px rgba(var(--mb-accent), .18);
    --mb-ring2: 0 0 0 4px rgba(var(--mb-accent2), .16);
  }

  @media (prefers-reduced-motion: reduce){
    *{ transition: none !important; animation: none !important; scroll-behavior: auto !important; }
  }

  .mbsum-bar{
    display:flex !important;
    align-items:center !important;
    gap:10px !important;
    margin: 10px 0 10px 0 !important;
    padding: 8px 10px !important;
    flex-wrap: wrap !important;

    background:
      linear-gradient(180deg, rgba(255,255,255,.92), rgba(255,255,255,.78));
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .mbsum-btn{
    all: unset;
    box-sizing: border-box;
    display:inline-flex;
    align-items:center;
    gap:8px;
    cursor:pointer;
    user-select:none;

    border: 1px solid rgba(15,23,42,.12);
    border-radius: var(--mb-pill);
    padding: 8px 12px;
    font-size: 12.75px;
    line-height: 1;
    letter-spacing: .2px;

    color: var(--mb-fg);
    background:
      linear-gradient(180deg, rgba(255,255,255,.95), rgba(255,255,255,.86));
    box-shadow:
      0 1px 0 rgba(255,255,255,.9) inset,
      0 8px 24px rgba(2,6,23,.10);

    transition:
      transform .12s ease,
      box-shadow .18s ease,
      border-color .18s ease,
      background .18s ease,
      filter .18s ease,
      opacity .18s ease;
  }

  .mbsum-btn:hover{
    border-color: rgba(15,23,42,.18);
    box-shadow:
      0 1px 0 rgba(255,255,255,.9) inset,
      0 12px 34px rgba(2,6,23,.14);
    filter: saturate(1.02);
    transform: translateY(-1px);
  }

  .mbsum-btn:active{
    transform: translateY(0px) scale(.98);
    box-shadow:
      0 1px 0 rgba(255,255,255,.85) inset,
      0 8px 22px rgba(2,6,23,.12);
  }

  .mbsum-btn:focus-visible{
    outline: none;
    box-shadow:
      var(--mb-ring),
      0 1px 0 rgba(255,255,255,.9) inset,
      0 12px 34px rgba(2,6,23,.14);
    border-color: rgba(var(--mb-accent), .45);
  }

  .mbsum-btn[aria-busy="true"]{
    opacity: .72;
    pointer-events: none;
    filter: grayscale(.2);
  }

  .mbsum-btn:disabled,
  .mbsum-btn[aria-disabled="true"]{
    opacity: .45;
    pointer-events: none;
    cursor: not-allowed;
    filter: grayscale(.55);
    transform: none !important;
  }

  .mbsum-dot{
    width: 9px; height: 9px; border-radius: 999px;
    background: rgba(15,23,42,.28);
    box-shadow:
      0 0 0 3px rgba(15,23,42,.06) inset,
      0 1px 0 rgba(255,255,255,.65);
  }

  .mbsum-btn--on .mbsum-dot{
    background: rgb(var(--mb-accent));
    box-shadow:
      0 0 0 3px rgba(var(--mb-accent), .18) inset,
      0 0 0 1px rgba(255,255,255,.55),
      0 8px 18px rgba(var(--mb-accent), .22);
  }

  .mbsum-select-inline{
    appearance: none;
    padding: 8px 34px 8px 12px;
    border: 1px solid rgba(15,23,42,.12);
    border-radius: var(--mb-pill);
    font-size: 12.75px;
    line-height: 1.2;
    min-height: 34px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.95), rgba(255,255,255,.86));
    color: var(--mb-fg);
    outline: none;
    box-shadow:
      0 1px 0 rgba(255,255,255,.9) inset,
      0 10px 28px rgba(2,6,23,.10);
    max-width: min(620px, 90vw);

    background-image:
      linear-gradient(45deg, transparent 50%, rgba(15,23,42,.55) 50%),
      linear-gradient(135deg, rgba(15,23,42,.55) 50%, transparent 50%);
    background-position:
      calc(100% - 18px) 52%,
      calc(100% - 12px) 52%;
    background-size: 6px 6px, 6px 6px;
    background-repeat: no-repeat;

    transition: box-shadow .18s ease, border-color .18s ease, transform .12s ease;
  }

  .mbsum-select-inline:hover{
    border-color: rgba(15,23,42,.18);
    transform: translateY(-1px);
  }

  .mbsum-select-inline:focus{
    border-color: rgba(var(--mb-accent2), .45);
    box-shadow:
      var(--mb-ring2),
      0 1px 0 rgba(255,255,255,.9) inset,
      0 12px 34px rgba(2,6,23,.14);
  }

  .mbsum-gear{
    all: unset;
    box-sizing: border-box;
    display:inline-flex;
    align-items:center;
    justify-content:center;
    width: 36px; height: 36px;

    border: 1px solid rgba(15,23,42,.12);
    border-radius: 14px;
    background:
      linear-gradient(180deg, rgba(255,255,255,.95), rgba(255,255,255,.86));
    cursor:pointer;

    box-shadow:
      0 1px 0 rgba(255,255,255,.9) inset,
      0 10px 28px rgba(2,6,23,.10);

    color: rgba(15,23,42,.68);
    font-size: 16px;

    transition: transform .12s ease, box-shadow .18s ease, border-color .18s ease, color .18s ease;
  }

  .mbsum-gear:hover{
    transform: translateY(-1px) rotate(-2deg);
    border-color: rgba(15,23,42,.18);
    color: rgba(15,23,42,.88);
    box-shadow:
      0 1px 0 rgba(255,255,255,.9) inset,
      0 14px 40px rgba(2,6,23,.16);
  }

  .mbsum-gear:active{
    transform: translateY(0px) scale(.98);
  }

  .mbsum-gear:focus-visible{
    outline: none;
    box-shadow: var(--mb-ring), 0 14px 40px rgba(2,6,23,.16);
    border-color: rgba(var(--mb-accent), .45);
  }

  .mbsum-chips{
    display:flex;
    align-items:center;
    gap:6px;
    flex-wrap: wrap;
    margin-left: 2px;
  }

  .mbsum-chip{
    font-size: 11.75px;
    line-height: 1;
    padding: 6px 9px;
    border-radius: var(--mb-pill);
    border: 1px solid rgba(15,23,42,.10);
    background: rgba(255,255,255,.70);
    color: rgba(15,23,42,.72);
    user-select:none;
    white-space: nowrap;

    box-shadow: 0 1px 0 rgba(255,255,255,.85) inset;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .mbsum-chip--accent{
    border-color: rgba(var(--mb-accent), .22);
    background: linear-gradient(180deg, rgba(var(--mb-accent), .16), rgba(var(--mb-accent), .10));
    color: rgba(15,23,42,.84);
  }

  .mbsum-chip--warn{
    border-color: rgba(var(--mb-danger), .22);
    background: linear-gradient(180deg, rgba(var(--mb-danger), .12), rgba(var(--mb-danger), .08));
    color: rgba(124,0,22,.92);
  }

  .mbsum-summary-wrap{ margin-top: 0px; }
  .mbsum-original-wrap{ margin-top: 0px; }

  .mbsum-replaced{
    position: relative;
    color: rgba(15,23,42,.92);
  }

  .mbsum-replaced::before{
    content: "";
    position: absolute;
    left: 12px;
    top: 12px;
    bottom: 12px;
    width: 3px;
    border-radius: 99px;
    background: linear-gradient(180deg, rgba(var(--mb-accent), .95), rgba(var(--mb-accent2), .85));
    opacity: .85;
  }

  .mbsum-replaced p{
    margin: 0 0 10px 0;
    padding-left: 10px;
    font-size: 14px;
    line-height: 1.55;
    letter-spacing: .1px;
  }

  .mbsum-replaced p:last-child{ margin-bottom: 0; }
  .mbsum-replaced br{ line-height: 1.65; }

  .mbsum-overlay{
    position: fixed;
    inset: 0;
    background: var(--mb-backdrop);
    z-index: 2147483647;
    display:flex;
    align-items:center;
    justify-content:center;
    padding: 18px;
    overflow:auto;

    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .mbsum-modal{
    width: min(860px, 100%);
    max-height: 90vh;

    border: 1px solid rgba(255,255,255,.18);
    border-radius: 20px;
    overflow:hidden;

    background:
      linear-gradient(180deg, rgba(255,255,255,.92), rgba(255,255,255,.82));
    box-shadow: var(--mb-shadow-2);

    font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
    color: var(--mb-fg);

    display:flex;
    flex-direction:column;

    transform: translateY(4px);
    animation: mbsum-pop .18s ease-out forwards;
  }

  @keyframes mbsum-pop{
    from{ opacity: 0; transform: translateY(10px) scale(.985); }
    to{ opacity: 1; transform: translateY(0px) scale(1); }
  }

  .mbsum-modal * { box-sizing: border-box; }

  .mbsum-mh{
    flex: 0 0 auto;
    display:flex;
    align-items:center;
    justify-content:space-between;
    padding: 14px 16px;
    border-bottom: 1px solid rgba(15,23,42,.10);
    background:
      linear-gradient(180deg, rgba(255,255,255,.96), rgba(255,255,255,.86));
  }

  .mbsum-title{
    font-weight: 750;
    font-size: 14px;
    letter-spacing: .25px;
  }

  .mbsum-close{
    all: unset;
    cursor:pointer;
    padding: 8px 10px;
    border-radius: 12px;
    border: 1px solid rgba(15,23,42,.12);
    color: rgba(15,23,42,.70);
    background: rgba(255,255,255,.70);
    box-shadow: 0 1px 0 rgba(255,255,255,.9) inset;
    transition: transform .12s ease, box-shadow .18s ease, border-color .18s ease;
  }

  .mbsum-close:hover{
    transform: translateY(-1px);
    border-color: rgba(15,23,42,.18);
    box-shadow: 0 10px 24px rgba(2,6,23,.14);
    color: rgba(15,23,42,.90);
  }

  .mbsum-mb{
    flex: 1 1 auto;
    overflow:auto;
    padding: 14px 16px 16px 16px;
    display:grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;

    background:
      radial-gradient(1100px 380px at 10% 0%, rgba(var(--mb-accent), .06), transparent 55%),
      radial-gradient(900px 300px at 100% 0%, rgba(var(--mb-accent2), .06), transparent 60%),
      rgba(255,255,255,.60);
  }

  .mbsum-card{
    border: 1px solid rgba(15,23,42,.10);
    border-radius: 16px;
    padding: 12px;
    background: rgba(255,255,255,.72);
    box-shadow:
      0 1px 0 rgba(255,255,255,.85) inset,
      0 12px 34px rgba(2,6,23,.10);

    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .mbsum-card h4{
    margin: 0 0 10px 0;
    font-size: 13px;
    font-weight: 760;
    letter-spacing: .2px;
    color: rgba(15,23,42,.90);
  }

  .mbsum-row{
    display:flex;
    flex-direction:column;
    gap:6px;
    margin-bottom:10px;
  }

  .mbsum-label{
    font-size: 12px;
    color: rgba(15,23,42,.64);
    display:flex;
    align-items:center;
    gap:8px;
  }

  .mbsum-help{
    display:inline-flex;
    align-items:center;
    justify-content:center;
    width: 18px; height: 18px;
    border-radius: 999px;
    border: 1px solid rgba(15,23,42,.14);
    color: rgba(15,23,42,.62);
    font-size: 11px;
    line-height: 1;
    cursor: help;
    position: relative;
    background: rgba(255,255,255,.72);
    user-select:none;
    box-shadow: 0 1px 0 rgba(255,255,255,.85) inset;
  }

  .mbsum-help[data-tip]:hover::after{
    content: attr(data-tip);
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 130%;
    width: min(320px, 74vw);
    padding: 10px 12px;
    border-radius: 14px;
    border: 1px solid rgba(255,255,255,.18);
    background: rgba(15,23,42,.92);
    color: rgba(255,255,255,.92);
    box-shadow: 0 18px 56px rgba(2,6,23,.28);
    font-size: 12px;
    line-height: 1.35;
    white-space: normal;
    pointer-events: none;
    z-index: 2147483647;
  }

  .mbsum-help[data-tip]:hover::before{
    content: "";
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 116%;
    border: 7px solid transparent;
    border-top-color: rgba(15,23,42,.92);
    z-index: 2147483647;
  }

  .mbsum-input, .mbsum-select{
    width: 100%;
    padding: 10px 12px;
    border: 1px solid rgba(15,23,42,.12);
    border-radius: 14px;
    font-size: 13px;
    line-height: 1.25;
    min-height: 42px;
    background: rgba(255,255,255,.86);
    color: rgba(15,23,42,.92);
    outline: none;

    box-shadow: 0 1px 0 rgba(255,255,255,.9) inset;
    transition: box-shadow .18s ease, border-color .18s ease, transform .12s ease;
  }

  .mbsum-input:focus, .mbsum-select:focus{
    border-color: rgba(var(--mb-accent2), .45);
    box-shadow: var(--mb-ring2), 0 1px 0 rgba(255,255,255,.9) inset;
  }

  .mbsum-actions{
    display:flex;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 8px;
  }

  .mbsum-action{
    all: unset;
    cursor:pointer;
    padding: 10px 12px;
    border-radius: 14px;
    border: 1px solid rgba(15,23,42,.12);
    background: rgba(255,255,255,.80);
    font-size: 13px;
    color: rgba(15,23,42,.92);

    box-shadow: 0 1px 0 rgba(255,255,255,.9) inset, 0 10px 28px rgba(2,6,23,.10);
    transition: transform .12s ease, box-shadow .18s ease, border-color .18s ease, filter .18s ease;
  }

  .mbsum-action:hover{
    transform: translateY(-1px);
    border-color: rgba(15,23,42,.18);
    box-shadow: 0 14px 40px rgba(2,6,23,.16);
    filter: saturate(1.02);
  }

  .mbsum-action:active{
    transform: translateY(0px) scale(.99);
  }

  .mbsum-action:focus-visible{
    outline: none;
    box-shadow: var(--mb-ring), 0 14px 40px rgba(2,6,23,.16);
    border-color: rgba(var(--mb-accent), .45);
  }

  .mbsum-danger{
    border-color: rgba(var(--mb-danger), .25);
    background: linear-gradient(180deg, rgba(var(--mb-danger), .12), rgba(var(--mb-danger), .07));
    color: rgb(var(--mb-danger));
  }

  .mbsum-mf{
    flex: 0 0 auto;
    padding: 12px 16px;
    border-top: 1px solid rgba(15,23,42,.10);
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:12px;
    flex-wrap:wrap;
    background:
      linear-gradient(180deg, rgba(255,255,255,.90), rgba(255,255,255,.78));
  }

  .mbsum-legend{
    font-size: 12px;
    color: rgba(15,23,42,.72);
    background: rgba(255,255,255,.70);
    border: 1px solid rgba(15,23,42,.10);
    border-radius: 16px;
    padding: 12px 12px;
    line-height: 1.45;
    margin-top: 10px;
    box-shadow: 0 1px 0 rgba(255,255,255,.88) inset;
  }

  .mbsum-legend b{ color: rgba(15,23,42,.88); }

  @media (max-width: 720px){
    .mbsum-mb{ grid-template-columns: 1fr; }
    .mbsum-bar{ padding: 10px; }
  }

  .mbsum-mf{
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .mbsum-mf > div:last-child{
    margin-left: auto;
    display: flex;
    gap: 10px;
  }

  /* Toasts */
  .mbsum-toast-host{ position: fixed; bottom: 16px; left: 16px; z-index: 2147483647; display: flex; flex-direction: column; gap: 10px; pointer-events: none; }
  .mbsum-toast{ pointer-events: none; min-width: 240px; max-width: min(520px, calc(100vw - 32px)); padding: 10px 12px; border-radius: 14px; border: 1px solid rgba(0,0,0,.14); background: rgba(255,255,255,.98); color: rgba(0,0,0,.88); box-shadow: 0 12px 40px rgba(0,0,0,.18); font-size: 13px; line-height: 1.35; transform: translateY(8px); opacity: 0; transition: transform .18s ease, opacity .18s ease; }
  .mbsum-toast.mbsum-toast--in{ transform: translateY(0); opacity: 1; }
  .mbsum-toast--error{ border-color: rgba(176,0,32,.25); background: rgba(176,0,32,.08); color: #7c0016; }
  .mbsum-toast--ok{ border-color: rgba(0,140,255,.25); background: rgba(0,140,255,.08); color: rgba(0,0,0,.88); }
  `);

  // ---------------------------
  // Toasts
  // ---------------------------
  function getToastHost() {
    let host = document.querySelector(".mbsum-toast-host");
    if (!host) {
      host = document.createElement("div");
      host.className = "mbsum-toast-host";
      document.body.appendChild(host);
    }
    return host;
  }
  function showToast(message, { type = "ok", ms = 3200 } = {}) {
    const host = getToastHost();
    const tt = document.createElement("div");
    tt.className = `mbsum-toast mbsum-toast--${type === "error" ? "error" : "ok"}`;
    tt.textContent = String(message || "").trim() || "…";
    host.appendChild(tt);
    requestAnimationFrame(() => tt.classList.add("mbsum-toast--in"));
    setTimeout(() => {
      tt.classList.remove("mbsum-toast--in");
      setTimeout(() => tt.remove(), 220);
    }, Math.max(1200, ms));
  }

  // ---------------------------
  // Refresh event
  // ---------------------------
  const EVT_REFRESH = "mbsum:refreshAll";
  function emitRefreshAll() {
    window.dispatchEvent(new CustomEvent(EVT_REFRESH));
  }

  // ---------------------------
  // Utils
  // ---------------------------
  function normalizeText(t) {
    return (t || "")
      .replace(/\u00A0/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim();
  }
  function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
  function hashText(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 0x01000193) >>> 0;
    }
    return ("00000000" + h.toString(16)).slice(-8);
  }
  function nowIso() { return new Date().toISOString(); }

  function metaFromSettings() {
    return { model: SETTINGS.model, length: SETTINGS.length, voice: SETTINGS.voice, language: SETTINGS.language };
  }
  function variantKeyFromMeta(meta) {
    return `${meta?.model}|${meta?.length}|${meta?.voice}|${meta?.language || "fr"}`;
  }

  function prettyDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString(undefined, { year: "2-digit", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
    } catch {
      return iso || "";
    }
  }

  function lengthLabel(v) {
    if (v === "court") return t("lengthShort");
    if (v === "moyen") return t("lengthMedium");
    return t("lengthLong");
  }
  function voiceLabel(v) { return v === "premiere" ? t("voiceFirst") : t("voiceThird"); }

  // ---------------------------
  // Cache epoch invalidation
  // ---------------------------
  function getCacheEpoch() { return GM_getValue(STORE.cacheEpoch, ""); }
  function setCacheEpoch() { GM_setValue(STORE.cacheEpoch, nowIso()); }
  function isEntryValid(entry) {
    const epoch = getCacheEpoch();
    if (!epoch) return true;
    try { return new Date(entry.createdAt).getTime() >= new Date(epoch).getTime(); }
    catch { return true; }
  }
  function filterValidEntries(entries) { return (entries || []).filter(isEntryValid); }

  function getPostCache(postId) {
    if (!SETTINGS.cacheEnabled) return [];
    const raw = GM_getValue(`${STORE.cachePrefix}${postId}`, null);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  }
  function setPostCache(postId, entries) {
    if (!SETTINGS.cacheEnabled) return;
    GM_setValue(`${STORE.cachePrefix}${postId}`, JSON.stringify(entries || []));
  }

  function upsertReplaceVariant(postId, entry) {
    const entries = getPostCache(postId);
    const vk = variantKeyFromMeta(entry.meta);
    const cleaned = entries.filter((e) => variantKeyFromMeta(e.meta) !== vk);
    cleaned.unshift(entry);
    setPostCache(postId, cleaned);
    return cleaned;
  }

  function findCachedForVariant(entries, meta) {
    const vk = variantKeyFromMeta(meta);
    return entries.find((e) => variantKeyFromMeta(e.meta) === vk) || null;
  }

  function purgeAllSummariesCache() {
    setCacheEpoch();
  }

  // ---------------------------
  // Prompt / Groq
  // ---------------------------
  function buildInstruction() {
    const forceLangLine =
      SETTINGS.language === "en"
        ? "Write the summary in English only."
        : "Écris le résumé en français uniquement.";

    const voiceLine =
      SETTINGS.voice === "premiere"
        ? (SETTINGS.language === "en"
          ? "Write in first person, as if the author is speaking (e.g., “I…”)."
          : "Écris à la première personne, comme si l’auteur parlait (ex: “Je…”).")
        : (SETTINGS.language === "en"
          ? "Write in third person, talking about the author (e.g., “The author…”)."
          : "Écris à la troisième personne en parlant de l’auteur (ex: “L’auteur…”).");

    const lengthLine =
      SETTINGS.length === "court"
        ? (SETTINGS.language === "en" ? "Very concise: 1–2 sentences." : "Très concis : 1 à 2 phrases.")
        : SETTINGS.length === "moyen"
        ? (SETTINGS.language === "en" ? "Concise: 3–5 sentences." : "Concis : 3 à 5 phrases.")
        : (SETTINGS.language === "en" ? "Detailed but clear: 6–10 sentences." : "Détaillé mais clair : 6 à 10 phrases.");

    if (SETTINGS.language === "en") {
      return [
        "STRICT RULES:",
        "- Reply with the summary only. No intro, no mention of rules.",
        "- No bullet points, no numbering, no titles.",
        forceLangLine,
        voiceLine,
        lengthLine,
        "Tone: neutral, clear, helpful.",
      ].filter(Boolean).join("\n");
    }

    return [
      "RÈGLES STRICTES:",
      "- Réponds uniquement avec le résumé. Aucune intro et aucune mention de règles.",
      "- Pas de puces, pas de numérotation, pas de titres.",
      forceLangLine,
      voiceLine,
      lengthLine,
      "Ton : neutre, clair, utile.",
    ].filter(Boolean).join("\n");
  }

  function postProcessSummary(text) {
    let tt = normalizeText(text);
    if (SETTINGS.language === "en") {
      tt = tt.replace(/^(\s*(here(?:'s| is)\s+)?a\s+summary[^:]*:?\s*)/i, "");
      tt = tt.replace(/^(\s*summary\s*:?\s*)/i, "");
    } else {
      tt = tt.replace(/^(\s*(voici|voilà)\s+un\s+résumé[^:]*:?\s*)/i, "");
      tt = tt.replace(/^(\s*résumé\s*:?\s*)/i, "");
    }
    return tt.trim();
  }

  function callGroq({ apiKey, inputText }) {
    return new Promise((resolve, reject) => {
      const url = `${SETTINGS.baseUrl}/chat/completions`;

      const systemMsg =
        SETTINGS.language === "en"
          ? "You are a strict summarization engine with a fixed output format."
          : "Tu es un moteur de résumé strict sur le format.";

      const userPrefix =
        SETTINGS.language === "en"
          ? `Text:\n"""${inputText}"""\n\nSummary:`
          : `Texte:\n"""${inputText}"""\n\nRésumé:`;

      const payload = {
        model: SETTINGS.model,
        messages: [
          { role: "system", content: systemMsg },
          { role: "user", content: `${buildInstruction()}\n\n${userPrefix}` },
        ],
        temperature: 0.25,
        max_tokens: SETTINGS.length === "court" ? 200 : SETTINGS.length === "moyen" ? 420 : 640,
      };

      GM_xmlhttpRequest({
        method: "POST",
        url,
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        data: JSON.stringify(payload),
        timeout: SETTINGS.timeoutMs,
        onload: (res) => {
          try {
            if (res.status < 200 || res.status >= 300) {
              reject(new Error(`Groq HTTP ${res.status}: ${String(res.responseText || "").slice(0, 260)}`));
              return;
            }
            const json = JSON.parse(res.responseText);
            const out = normalizeText(json?.choices?.[0]?.message?.content || "");
            if (!out) reject(new Error(t("emptyResponseError")));
            else resolve(postProcessSummary(out));
          } catch (e) { reject(e); }
        },
        onerror: () => reject(new Error(t("networkError"))),
        ontimeout: () => reject(new Error(t("timeoutError"))),
      });
    });
  }

  async function ensureApiKey() {
    let k = getApiKey();
    if (k) return k;
    showToast(t("missingKeyToast"), { type: "error", ms: 4200 });
    k = prompt(t("keyPrompt"));
    if (!k) throw new Error(t("keyMissingError"));
    setApiKey(k);
    showToast(t("keySaved"), { type: "ok", ms: 2200 });
    return k.trim();
  }

  async function summarizeWithGroq(inputText) {
    const apiKey = await ensureApiKey();
    return await callGroq({ apiKey, inputText });
  }

  // ---------------------------
  // LinkedIn DOM
  // ---------------------------
  function findPostContainers() {
    const selectors = [
      "div.feed-shared-update-v2",
      "div[data-urn^='urn:li:activity']",
      "div[data-id^='urn:li:activity']",
      "article",
    ];
    const nodes = new Set();
    selectors.forEach((sel) => document.querySelectorAll(sel).forEach((n) => nodes.add(n)));
    return [...nodes].filter((n) => n && n.innerText && n.innerText.length > 80);
  }

  function findContentNode(postEl) {
    return (
      postEl.querySelector("div.update-components-text") ||
      postEl.querySelector("div.feed-shared-update-v2__description-wrapper") ||
      postEl.querySelector("div[data-test-id='main-feed-activity-card__commentary']") ||
      postEl.querySelector("div[data-test-id='post-commentary']") ||
      postEl.querySelector("span.break-words") ||
      null
    );
  }

  function findShowMoreBlock(postEl) {
    return postEl.querySelector("div.feed-shared-inline-show-more-text") || null;
  }
  function findShowMoreButton(showMoreBlock) {
    if (!showMoreBlock) return null;
    return showMoreBlock.querySelector("button") || showMoreBlock.querySelector("span[role='button']") || null;
  }

  async function expandPostIfNeeded(postEl) {
    const block = findShowMoreBlock(postEl);
    if (!block) return;
    const btn = findShowMoreButton(block);
    if (!btn) return;

    const label = (btn.innerText || btn.textContent || "").trim();
    const isSeeMore = /(^|\s)(voir\s+plus|see\s+more|…\s*plus|\.\.\.\s*plus)(\s|$)/i.test(label);
    const ariaExpanded = btn.getAttribute("aria-expanded");
    const isCollapsed = ariaExpanded === "false" || ariaExpanded == null;

    if (isSeeMore && isCollapsed) {
      btn.click();
      await sleep(280);
    }
  }

  function extractPostText(contentNode, postEl) {
    let text = "";
    if (contentNode) text = normalizeText(contentNode.innerText || "");
    if (!text || text.length < 40) text = normalizeText(postEl.innerText || "");
    return text
      .replace(/\b(…\s*)?(see more|voir plus)\b/gi, "")
      .replace(/\b(see less|voir moins)\b/gi, "")
      .trim();
  }

  function getPostId(postEl, contentNode) {
    const urn =
      postEl.getAttribute("data-urn") ||
      postEl.getAttribute("data-id") ||
      postEl.querySelector("[data-urn]")?.getAttribute("data-urn") ||
      postEl.querySelector("[data-id]")?.getAttribute("data-id") ||
      "";
    if (urn && urn.startsWith("urn:li:activity")) return urn;

    const tt = normalizeText((contentNode?.innerText || postEl.innerText || "").slice(0, 800));
    return "mb_post_" + hashText(tt || String(Math.random()));
  }

  // ---------------------------
  // Wrappers + summary rendering
  // ---------------------------
  function ensureWrappers(contentNode) {
    if (!contentNode || contentNode.dataset.mbsumWrapped === "1") return;

    const originalWrap = document.createElement("div");
    originalWrap.className = "mbsum-original-wrap";
    while (contentNode.firstChild) originalWrap.appendChild(contentNode.firstChild);

    const summaryWrap = document.createElement("div");
    summaryWrap.className = "mbsum-summary-wrap";
    summaryWrap.style.display = "none";

    contentNode.appendChild(summaryWrap);
    contentNode.appendChild(originalWrap);

    contentNode.dataset.mbsumWrapped = "1";
    contentNode.dataset.mbsumShowing = "original";
  }

  function smartSplitIntoParagraphs(text) {
    const tt = normalizeText(text);
    if (/\n\s*\n/.test(tt)) return tt.split(/\n\s*\n+/g).map((s) => s.trim()).filter(Boolean);

    const rawSentences = tt
      .split(/(?<=[.!?…])\s+(?=[A-ZÀ-ÖØ-Þ0-9“"'])/g)
      .map((s) => s.trim())
      .filter(Boolean);

    if (rawSentences.length <= 2) return [tt];

    const groups = [];
    const perPara = rawSentences.length >= 9 ? 3 : 2;
    for (let i = 0; i < rawSentences.length; i += perPara) {
      groups.push(rawSentences.slice(i, i + perPara).join(" "));
    }
    return groups;
  }

  function renderSummaryInto(summaryWrap, summaryText) {
    summaryWrap.innerHTML = "";
    const box = document.createElement("div");
    box.className = "mbsum-replaced";

    const paras = smartSplitIntoParagraphs(summaryText);
    for (const para of paras) {
      const p = document.createElement("p");
      const lines = String(para).split(/\n+/g);
      lines.forEach((ln, idx) => {
        if (idx > 0) p.appendChild(document.createElement("br"));
        p.appendChild(document.createTextNode(ln));
      });
      box.appendChild(p);
    }
    summaryWrap.appendChild(box);
  }

  function showSummary(contentNode) {
    const summaryWrap = contentNode.querySelector(":scope > .mbsum-summary-wrap");
    const originalWrap = contentNode.querySelector(":scope > .mbsum-original-wrap");
    if (!summaryWrap || !originalWrap) return;
    summaryWrap.style.display = "";
    originalWrap.style.display = "none";
    contentNode.dataset.mbsumShowing = "summary";
  }

  function showOriginal(contentNode) {
    const summaryWrap = contentNode.querySelector(":scope > .mbsum-summary-wrap");
    const originalWrap = contentNode.querySelector(":scope > .mbsum-original-wrap");
    if (!summaryWrap || !originalWrap) return;
    summaryWrap.style.display = "none";
    originalWrap.style.display = "";
    contentNode.dataset.mbsumShowing = "original";
  }

  // ---------------------------
  // Chips
  // ---------------------------
  function clearEl(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function settingsDiffer(meta) {
    if (!meta) return false;
    return variantKeyFromMeta(meta) !== variantKeyFromMeta(metaFromSettings());
  }

  function renderChips(chipsEl, meta, { fromCache = false, diff = false } = {}) {
    clearEl(chipsEl);
    if (!meta) return;

    const items = [
      { text: modelShortName(meta.model), cls: "mbsum-chip--accent", title: t("chipModelTip") },
      { text: lengthLabel(meta.length), cls: "", title: t("chipLengthTip") },
      { text: voiceLabel(meta.voice), cls: "", title: t("chipVoiceTip") },
    ];
    if (fromCache) items.push({ text: t("chipCache"), cls: "mbsum-chip--accent", title: t("chipCacheTip") });
    if (diff) items.push({ text: t("chipDiff"), cls: "mbsum-chip--warn", title: t("chipDiffTip") });

    items.forEach((it) => {
      const sp = document.createElement("span");
      sp.className = "mbsum-chip" + (it.cls ? ` ${it.cls}` : "");
      sp.textContent = it.text;
      sp.title = it.title || "";
      chipsEl.appendChild(sp);
    });
  }

  // ---------------------------
  // Settings modal helpers
  // ---------------------------
  function mkLabelWithHelp(text, tip) {
    const lab = document.createElement("label");
    lab.className = "mbsum-label";

    const tt = document.createElement("span");
    tt.textContent = text;

    const q = document.createElement("span");
    q.className = "mbsum-help";
    q.textContent = "?";
    q.setAttribute("data-tip", tip || "");

    lab.appendChild(tt);
    lab.appendChild(q);
    return lab;
  }

  // ---------------------------
  // Settings modal
  // ---------------------------
  function openSettingsModal() {
    const overlay = document.createElement("div");
    overlay.className = "mbsum-overlay";

    const modal = document.createElement("div");
    modal.className = "mbsum-modal";
    modal.addEventListener("click", (e) => e.stopPropagation());

    const mh = document.createElement("div");
    mh.className = "mbsum-mh";

    const title = document.createElement("div");
    title.className = "mbsum-title";
    title.textContent = t("settingsTitle");

    const close = document.createElement("button");
    close.className = "mbsum-close";
    close.type = "button";
    close.textContent = t("close");

    mh.appendChild(title);
    mh.appendChild(close);

    const mb = document.createElement("div");
    mb.className = "mbsum-mb";

    // Card API
    const cardApi = document.createElement("div");
    cardApi.className = "mbsum-card";
    const h4a = document.createElement("h4");
    h4a.textContent = t("apiKeyCard");
    cardApi.appendChild(h4a);

    const rowKey = document.createElement("div");
    rowKey.className = "mbsum-row";
    rowKey.appendChild(mkLabelWithHelp(t("apiKeyLabel"), t("apiKeyTip")));

    const keyInput = document.createElement("input");
    // disable browser password saving
    keyInput.autocomplete = "new-password";
    keyInput.setAttribute("autocomplete", "new-password");
    keyInput.setAttribute("name", "mbsum_api_key_unique");
    keyInput.setAttribute("autocapitalize", "off");
    keyInput.setAttribute("autocorrect", "off");
    keyInput.setAttribute("spellcheck", "false");

    // Trick anti password manager:
    keyInput.setAttribute("name", "mbsum_groq_api_key");
    keyInput.setAttribute("id", "mbsum_groq_api_key");
    keyInput.setAttribute("data-lpignore", "true");     // LastPass
    keyInput.setAttribute("data-1p-ignore", "true");    // 1Password
    keyInput.setAttribute("data-bwignore", "true");     // Bitwarden

    keyInput.className = "mbsum-input";
    keyInput.type = "password";
    keyInput.placeholder = t("apiKeyPlaceholder");
    keyInput.value = getApiKey() || "";
    rowKey.appendChild(keyInput);
    cardApi.appendChild(rowKey);

    const apiActions = document.createElement("div");
    apiActions.className = "mbsum-actions";

    const saveKey = document.createElement("button");
    saveKey.className = "mbsum-action";
    saveKey.type = "button";
    saveKey.textContent = t("saveKey");

    const delKey = document.createElement("button");
    delKey.className = "mbsum-action mbsum-danger";
    delKey.type = "button";
    delKey.textContent = t("delKey");

    apiActions.appendChild(saveKey);
    apiActions.appendChild(delKey);
    cardApi.appendChild(apiActions);

    // Card Generation
    const cardGen = document.createElement("div");
    cardGen.className = "mbsum-card";
    const h4g = document.createElement("h4");
    h4g.textContent = t("generationCard");
    cardGen.appendChild(h4g);

    function mkSelectRow(labelText, tipText, options, current) {
      const row = document.createElement("div");
      row.className = "mbsum-row";
      row.appendChild(mkLabelWithHelp(labelText, tipText));

      const sel = document.createElement("select");
      sel.className = "mbsum-select";

      options.forEach(({ value, text }) => {
        const opt = document.createElement("option");
        opt.value = value;
        opt.textContent = text;
        sel.appendChild(opt);
      });

      sel.value = current;
      row.appendChild(sel);
      return { row, sel };
    }

    function mkNumberRow(labelText, tipText, current) {
      const row = document.createElement("div");
      row.className = "mbsum-row";
      row.appendChild(mkLabelWithHelp(labelText, tipText));

      const inp = document.createElement("input");
      inp.className = "mbsum-input";
      inp.type = "number";
      inp.inputMode = "numeric";
      inp.min = "0";
      inp.step = "1";
      inp.value = String(Number.isFinite(current) ? current : DEFAULT_SETTINGS.minCharsToSummarize);
      row.appendChild(inp);
      return { row, inp };
    }

    const modelRow = mkSelectRow(
      t("model"),
      t("modelTip"),
      SETTINGS.availableModels.map((m) => ({ value: m.id, text: `${modelShortName(m.id)} — ${m.label}` })),
      SETTINGS.model
    );

    const lengthRow = mkSelectRow(
      t("length"),
      t("lengthTip"),
      [
        { value: "court", text: t("lengthShort") },
        { value: "moyen", text: t("lengthMedium") },
        { value: "long", text: t("lengthLong") },
      ],
      SETTINGS.length
    );

    const voiceRow = mkSelectRow(
      t("voice"),
      t("voiceTip"),
      [
        { value: "troisieme", text: t("voiceThird") },
        { value: "premiere", text: t("voiceFirst") },
      ],
      SETTINGS.voice
    );

    const languageRow = mkSelectRow(
      t("language"),
      t("languageTip"),
      [
        { value: "fr", text: t("langFr") },
        { value: "en", text: t("langEn") },
      ],
      SETTINGS.language === "en" ? "en" : "fr"
    );

    const cacheRow = mkSelectRow(
      t("cache"),
      t("cacheTip"),
      [
        { value: "on", text: t("on") },
        { value: "off", text: t("off") },
      ],
      SETTINGS.cacheEnabled ? "on" : "off"
    );

    const minCharsRow = mkNumberRow(t("minChars"), t("minCharsTip"), SETTINGS.minCharsToSummarize);

    cardGen.appendChild(modelRow.row);
    cardGen.appendChild(lengthRow.row);
    cardGen.appendChild(voiceRow.row);
    cardGen.appendChild(languageRow.row);
    cardGen.appendChild(cacheRow.row);
    cardGen.appendChild(minCharsRow.row);

    const cacheActions = document.createElement("div");
    cacheActions.className = "mbsum-actions";

    const purgeAll = document.createElement("button");
    purgeAll.className = "mbsum-action mbsum-danger";
    purgeAll.type = "button";
    purgeAll.textContent = t("purgeAll");
    cacheActions.appendChild(purgeAll);
    cardGen.appendChild(cacheActions);

    const legend = document.createElement("div");
    legend.className = "mbsum-legend";
    legend.innerHTML = t("tutorialHtml");
    cardApi.appendChild(legend);

    mb.appendChild(cardApi);
    mb.appendChild(cardGen);

    const mf = document.createElement("div");
    mf.className = "mbsum-mf";

    const right = document.createElement("div");
    right.style.display = "flex";
    right.style.gap = "10px";

    const reset = document.createElement("button");
    reset.className = "mbsum-action";
    reset.type = "button";
    reset.textContent = t("reset");

    const saveAll = document.createElement("button");
    saveAll.className = "mbsum-action";
    saveAll.type = "button";
    saveAll.textContent = t("saveAll");

    right.appendChild(reset);
    right.appendChild(saveAll);
    mf.appendChild(right);

    modal.appendChild(mh);
    modal.appendChild(mb);
    modal.appendChild(mf);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    function closeModal() {
      overlay.remove();
      window.removeEventListener("keydown", onKeyDown);
    }
    function onKeyDown(e) { if (e.key === "Escape") closeModal(); }
    window.addEventListener("keydown", onKeyDown);
    overlay.addEventListener("click", closeModal);
    close.addEventListener("click", (e) => { e.stopPropagation(); closeModal(); });

    saveKey.addEventListener("click", () => {
      const val = (keyInput.value || "").trim();
      setApiKey(val);
      showToast(val ? t("keySaved") : t("keyDeleted"), { type: "ok", ms: 2200 });
    });

    delKey.addEventListener("click", () => {
      keyInput.value = "";
      setApiKey("");
      showToast(t("keyDeleted"), { type: "ok", ms: 2200 });
    });

    purgeAll.addEventListener("click", () => {
      const ok = confirm(t("purgeConfirm"));
      if (!ok) return;
      purgeAllSummariesCache();
      showToast(t("cachePurged"), { type: "ok", ms: 2400 });
      emitRefreshAll();
      closeModal();
    });

    saveAll.addEventListener("click", () => {
      const minChars = Math.max(0, parseInt(String(minCharsRow.inp.value || "").trim(), 10) || 0);

      SETTINGS = {
        ...SETTINGS,
        model: modelRow.sel.value,
        length: lengthRow.sel.value,
        voice: voiceRow.sel.value,
        language: languageRow.sel.value === "en" ? "en" : "fr",
        cacheEnabled: cacheRow.sel.value === "on",
        minCharsToSummarize: minChars || 0,
      };
      saveSettings(SETTINGS);
      showToast(t("saved"), { type: "ok", ms: 2200 });
      emitRefreshAll();
      closeModal();
    });

    reset.addEventListener("click", () => {
      SETTINGS = { ...DEFAULT_SETTINGS, availableModels: DEFAULT_SETTINGS.availableModels };
      saveSettings(SETTINGS);
      showToast(t("resetDone"), { type: "ok", ms: 2200 });
      emitRefreshAll();
      closeModal();
    });
  }

  // ---------------------------
  // UI / Injection
  // ---------------------------
  function ensureUI(postEl) {
    if (postEl.querySelector(".mbsum-bar")) return;

    const contentNode = findContentNode(postEl);
    if (!contentNode) return;

    ensureWrappers(contentNode);

    const postId = getPostId(postEl, contentNode);
    contentNode.dataset.mbsumPostId = postId;

    const bar = document.createElement("div");
    bar.className = "mbsum-bar";

    const summarizeBtn = document.createElement("button");
    summarizeBtn.className = "mbsum-btn";
    summarizeBtn.type = "button";
    summarizeBtn.innerHTML = `<span class="mbsum-dot"></span><span class="mbsum-btnlabel">${t("summarize")}</span>`;

    const toggleBtn = document.createElement("button");
    toggleBtn.className = "mbsum-btn";
    toggleBtn.type = "button";
    toggleBtn.textContent = t("showSummary");
    toggleBtn.style.display = "none";

    const pickSel = document.createElement("select");
    pickSel.className = "mbsum-select-inline";
    pickSel.style.display = "none";

    const gear = document.createElement("button");
    gear.className = "mbsum-gear";
    gear.type = "button";
    gear.title = t("settings");
    gear.textContent = "⚙️";

    const chips = document.createElement("div");
    chips.className = "mbsum-chips";
    chips.style.display = "none";

    bar.appendChild(summarizeBtn);
    bar.appendChild(toggleBtn);
    bar.appendChild(pickSel);
    bar.appendChild(gear);
    bar.appendChild(chips);

    const showMoreBlock = postEl.querySelector("div.feed-shared-inline-show-more-text");
    if (showMoreBlock) showMoreBlock.insertAdjacentElement("beforebegin", bar);
    else contentNode.insertAdjacentElement("beforebegin", bar);

    function setBusy(b) { summarizeBtn.setAttribute("aria-busy", b ? "true" : "false"); }
    function setSummarizeLabel(txt) {
      const el = summarizeBtn.querySelector(".mbsum-btnlabel");
      if (el) el.textContent = txt;
    }

    function hasLocalSummaryDisplayedOrStored() {
      const has = contentNode.dataset.mbsumHasLocalSummary === "1";
      const wrap = contentNode.querySelector(":scope > .mbsum-summary-wrap");
      const hasHtml = !!(wrap && wrap.innerHTML && wrap.innerHTML.trim().length > 0);
      return has || hasHtml;
    }

    function isPostClearlyTooShortForSummarize() {
      const block = findShowMoreBlock(postEl);
      const btn = findShowMoreButton(block);
      if (btn) {
        const ariaExpanded = btn.getAttribute("aria-expanded");
        const isCollapsed = ariaExpanded === "false" || ariaExpanded == null;
        const label = (btn.innerText || btn.textContent || "").trim();
        const looksLikeSeeMore = /(^|\s)(voir\s+plus|see\s+more|…\s*plus|\.\.\.\s*plus)(\s|$)/i.test(label);
        if (looksLikeSeeMore && isCollapsed) return false;
      }

      const text = extractPostText(contentNode, postEl);
      const normalized = normalizeText(text);
      const min = Math.max(0, Number(SETTINGS.minCharsToSummarize) || 0);
      if (!min) return false;
      return normalized.length > 0 && normalized.length < min;
    }

    function setSummarizeEnabled(enabled, reasonTitle = "") {
      summarizeBtn.disabled = !enabled;
      summarizeBtn.setAttribute("aria-disabled", enabled ? "false" : "true");
      summarizeBtn.title = reasonTitle || "";
    }

    function updateSummarizeAvailability() {
      const hasLocal = hasLocalSummaryDisplayedOrStored();
      const hasCacheEntries = SETTINGS.cacheEnabled && filterValidEntries(getPostCache(postId)).length > 0;

      if (hasLocal || hasCacheEntries) {
        setSummarizeEnabled(true, "");
        return;
      }

      const tooShort = isPostClearlyTooShortForSummarize();
      if (tooShort) {
        setSummarizeEnabled(false, `${t("tooShort")} (min: ${SETTINGS.minCharsToSummarize})`);
        setSummarizeLabel(t("tooShort"));
      } else {
        setSummarizeEnabled(true, "");
        const lab = summarizeBtn.querySelector(".mbsum-btnlabel")?.textContent || "";
        if (lab.trim() === t("tooShort")) setSummarizeLabel(t("summarize"));
      }
    }

    function setDisplayedSummary(entry, { fromCache = false } = {}) {
      const summaryWrap = contentNode.querySelector(":scope > .mbsum-summary-wrap");
      renderSummaryInto(summaryWrap, entry.summary);

      contentNode.dataset.mbsumDisplayedSummaryId = entry.id || "";
      contentNode.dataset.mbsumDisplayedMeta = JSON.stringify(entry.meta || {});
      contentNode.dataset.mbsumDisplayedFromCache = fromCache ? "1" : "0";
      contentNode.dataset.mbsumHasLocalSummary = "1";

      if (SETTINGS.cacheEnabled) {
        try { pickSel.value = entry.id; } catch {}
      }

      showSummary(contentNode);
      toggleBtn.style.display = "inline-flex";
      toggleBtn.textContent = t("showOriginal");

      const diff = settingsDiffer(entry.meta);
      renderChips(chips, entry.meta, { fromCache, diff });
      chips.style.display = "";

      summarizeBtn.classList.add("mbsum-btn--on");
      setSummarizeLabel(t("resummarize"));

      updateSummarizeAvailability();
    }

    function refreshDropdownFromCache(entriesRaw) {
      if (!SETTINGS.cacheEnabled) {
        pickSel.style.display = "none";

        if (hasLocalSummaryDisplayedOrStored()) {
          toggleBtn.style.display = "inline-flex";
          summarizeBtn.classList.add("mbsum-btn--on");
          setSummarizeLabel(t("resummarize"));
          if (!contentNode.dataset.mbsumDisplayedMeta) {
            renderChips(chips, metaFromSettings(), { fromCache: false, diff: false });
            chips.style.display = "";
          }
        } else {
          toggleBtn.style.display = "none";
          summarizeBtn.classList.remove("mbsum-btn--on");
          setSummarizeLabel(t("summarize"));
          chips.style.display = "none";
        }
        updateSummarizeAvailability();
        return;
      }

      const entries = filterValidEntries(entriesRaw);

      if (!entries.length) {
        pickSel.style.display = "none";

        if (hasLocalSummaryDisplayedOrStored()) {
          toggleBtn.style.display = "inline-flex";
          summarizeBtn.classList.add("mbsum-btn--on");
          setSummarizeLabel(t("resummarize"));
          if (!contentNode.dataset.mbsumDisplayedMeta) {
            renderChips(chips, metaFromSettings(), { fromCache: false, diff: false });
            chips.style.display = "";
          }
        } else {
          toggleBtn.style.display = "none";
          summarizeBtn.classList.remove("mbsum-btn--on");
          setSummarizeLabel(t("summarize"));
          chips.style.display = "none";
        }
        updateSummarizeAvailability();
        return;
      }

      const displayedId = contentNode.dataset.mbsumDisplayedSummaryId || "";
      const previousSelectedId = pickSel.value || "";

      pickSel.innerHTML = "";

      entries.forEach((e) => {
        const opt = document.createElement("option");
        opt.value = e.id;
        opt.textContent =
          `${prettyDate(e.createdAt)} — ${modelShortName(e.meta.model)} • ${lengthLabel(e.meta.length)} • ${voiceLabel(e.meta.voice)} • ${(e.meta.language || "fr").toUpperCase()}`;
        pickSel.appendChild(opt);
      });

      toggleBtn.style.display = "inline-flex";
      pickSel.style.display = entries.length > 1 ? "inline-flex" : "none";

      summarizeBtn.classList.add("mbsum-btn--on");

      const hit = findCachedForVariant(entries, metaFromSettings());
      setSummarizeLabel(hit ? t("resummarize") : t("summarize"));

      const ids = new Set(entries.map((e) => e.id));
      let next = "";
      if (displayedId && ids.has(displayedId)) next = displayedId;
      else if (previousSelectedId && ids.has(previousSelectedId)) next = previousSelectedId;
      else next = entries[0].id;

      pickSel.value = next;

      if (!contentNode.dataset.mbsumDisplayedMeta) {
        renderChips(chips, metaFromSettings(), { fromCache: false, diff: false });
        chips.style.display = "";
      }

      updateSummarizeAvailability();
    }

    function loadCacheAndUpdateUI() {
      const entries = getPostCache(postId);
      refreshDropdownFromCache(entries);

      let shownMeta = null;
      try { shownMeta = JSON.parse(contentNode.dataset.mbsumDisplayedMeta || "null"); } catch {}
      if (shownMeta) {
        const fromCache = contentNode.dataset.mbsumDisplayedFromCache === "1";
        const diff = settingsDiffer(shownMeta);
        renderChips(chips, shownMeta, { fromCache, diff });
        chips.style.display = "";
      }

      updateSummarizeAvailability();
    }

    // initial
    loadCacheAndUpdateUI();
    window.addEventListener(EVT_REFRESH, loadCacheAndUpdateUI);

    // events
    gear.addEventListener("click", (e) => {
      e.stopPropagation();
      openSettingsModal();
    });

    pickSel.addEventListener("change", () => {
      if (!SETTINGS.cacheEnabled) return;
      const entries = filterValidEntries(getPostCache(postId));
      const chosen = entries.find((e) => e.id === pickSel.value);
      if (!chosen) {
        if (entries[0]) {
          pickSel.value = entries[0].id;
          setDisplayedSummary(entries[0], { fromCache: true });
        }
        return;
      }
      setDisplayedSummary(chosen, { fromCache: true });
      showToast(t("summaryShownCache"), { type: "ok", ms: 1400 });
      loadCacheAndUpdateUI();
    });

    toggleBtn.addEventListener("click", () => {
      const showing = contentNode.dataset.mbsumShowing || "original";
      if (showing === "summary") {
        showOriginal(contentNode);
        toggleBtn.textContent = t("showSummary");
      } else {
        showSummary(contentNode);
        toggleBtn.textContent = t("showOriginal");
      }
    });

    summarizeBtn.addEventListener("click", async () => {
      if (summarizeBtn.disabled) return;

      try {
        setBusy(true);

        // 1) If cache ON and we have entries, and we're on original => show chosen cached summary
        if (SETTINGS.cacheEnabled) {
          const entries = filterValidEntries(getPostCache(postId));
          if (entries.length && (contentNode.dataset.mbsumShowing || "original") === "original") {
            const chosenId = pickSel.value || entries[0].id;
            const chosen = entries.find((e) => e.id === chosenId) || entries[0];
            setDisplayedSummary(chosen, { fromCache: true });
            loadCacheAndUpdateUI();
            return;
          }
        }

        // 2) Otherwise generate a new summary
        await expandPostIfNeeded(postEl);

        const text = extractPostText(contentNode, postEl);
        const normalized = normalizeText(text);
        if (!normalized) throw new Error(t("textNotFound"));

        if (normalized.length < SETTINGS.minCharsToSummarize) {
          showToast(t("postTooShortToast", SETTINGS.minCharsToSummarize), { type: "error", ms: 2400 });
          updateSummarizeAvailability();
          return;
        }

        const meta = metaFromSettings();
        const summary = await summarizeWithGroq(normalized);

        const entry = {
          id: "s_" + nowIso() + "_" + Math.random().toString(16).slice(2),
          summary,
          meta,
          createdAt: nowIso(),
        };

        if (SETTINGS.cacheEnabled) {
          const newEntries = upsertReplaceVariant(postId, entry);
          refreshDropdownFromCache(newEntries);
          if (pickSel.options.length) pickSel.value = entry.id;
        } else {
          pickSel.style.display = "none";
        }

        setDisplayedSummary(entry, { fromCache: false });
        showToast(t("summaryGenerated"), { type: "ok", ms: 1600 });
        loadCacheAndUpdateUI();
      } catch (err) {
        showToast(String(err?.message || err), { type: "error", ms: 4200 });
      } finally {
        setBusy(false);
      }
    });
  }

  function scanAndInject() {
    for (const p of findPostContainers()) ensureUI(p);
  }

  // ---------------------------
  // Observe infinite scroll
  // ---------------------------
  const mo = new MutationObserver(() => {
    if (scanAndInject._t) return;
    scanAndInject._t = true;
    setTimeout(() => {
      scanAndInject._t = false;
      scanAndInject();
    }, 600);
  });

  function start() {
    scanAndInject();
    mo.observe(document.documentElement, { childList: true, subtree: true });
    console.log("[MB LinkedIn Groq Summary] loaded (v1.13).");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
