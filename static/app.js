if (!window.PinoutNative && window.MauriceNative) window.PinoutNative = window.MauriceNative; // pre-rename app builds
(() => {
  const $ = (id) => document.getElementById(id);

  const brandHealthBtn = $("brandHealthBtn");
  const connDot = $("connDot");
  const sessionSub = $("sessionSub");
  const replyMuteBtn = $("replyMuteBtn");
  const driveViewBtn = $("driveViewBtn");
  const statusRow = $("statusRow");
  const liveTimerPill = $("liveTimerPill");
  const liveTimerText = $("liveTimerText");
  const statusPill = $("statusPill");
  const latencyPill = $("latencyPill");
  const modelPickerBtn = $("modelPickerBtn");
  const modelPickerDot = $("modelPickerDot");
  const modelPickerLabel = $("modelPickerLabel");
  const modelModal = $("modelModal");
  const closeModelModalBtn = $("closeModelModalBtn");
  const modelList = $("modelList");
  const refreshModelsBtn = $("refreshModelsBtn");
  const obdBtn = $("obdBtn");
  const obdGraphsBtn = $("obdGraphsBtn");
  const obdHud = $("obdHud");
  const quickBar = $("quickBar");
  const towerPill = $("towerPill");
  const emptyWelcome = $("emptyWelcome");
  const welcomeSub = $("welcomeSub");
  const transcriptEl = $("transcript");
  const scrollBottomBtn = $("scrollBottomBtn");
  const driveGaugeDeck = $("driveGaugeDeck");
  const driveDeckTitle = $("driveDeckTitle");
  const driveHzBadge = $("driveHzBadge");
  const driveTabDials = $("driveTabDials");
  const driveTabMap = $("driveTabMap");
  const driveTabTiles = $("driveTabTiles");
  const driveSwipeDots = $("driveSwipeDots");
  const obdTunerLiveStats = $("obdTunerLiveStats");
  const obdPresetTrack = $("obdPresetTrack");
  const obdPresetFast = $("obdPresetFast");
  const obdPresetSafe = $("obdPresetSafe");
  const obdPresetEco = $("obdPresetEco");
  const obdUiRefreshSelect = $("obdUiRefreshSelect");
  const obdAdaptiveTimingSelect = $("obdAdaptiveTimingSelect");
  const obdProtocolOverrideSelect = $("obdProtocolOverrideSelect");
  const obdFocusedCheck = $("obdFocusedCheck");
  const obdFastFrameCheck = $("obdFastFrameCheck");
  const obdDirectLocalCheck = $("obdDirectLocalCheck");
  const obdPidSearchInput = $("obdPidSearchInput");
  const obdBulkRateSelect = $("obdBulkRateSelect");
  const obdBulkApplyBtn = $("obdBulkApplyBtn");
  const obdPidRateList = $("obdPidRateList");
  const driveDeckChartsBtn = $("driveDeckChartsBtn");
  const driveLibraryBtn = $("driveLibraryBtn");
  const driveEditBar = $("driveEditBar");
  const driveAddGaugeBtn = $("driveAddGaugeBtn");
  const driveResetGaugesBtn = $("driveResetGaugesBtn");
  const driveEditDoneBtn = $("driveEditDoneBtn");
  const obdLibraryBtn = $("obdLibraryBtn");
  const pidInfoModal = $("pidInfoModal");
  const pidInfoTitle = $("pidInfoTitle");
  const pidInfoCode = $("pidInfoCode");
  const pidInfoLiveVal = $("pidInfoLiveVal");
  const pidInfoTooltip = $("pidInfoTooltip");
  const pidInfoDesc = $("pidInfoDesc");
  const pidInfoRange = $("pidInfoRange");
  const pidInfoDiag = $("pidInfoDiag");
  const pidInfoAskBtn = $("pidInfoAskBtn");
  const pidInfoLibBtn = $("pidInfoLibBtn");
  const pidInfoRemoveBtn = $("pidInfoRemoveBtn");
  const closePidInfoBtn = $("closePidInfoBtn");
  const addGaugeModal = $("addGaugeModal");
  const closeAddGaugeBtn = $("closeAddGaugeBtn");
  const doneAddGaugeBtn = $("doneAddGaugeBtn");
  const addGaugeSearch = $("addGaugeSearch");
  const addGaugeList = $("addGaugeList");
  const libraryModal = $("libraryModal");
  const librarySub = $("librarySub");
  const closeLibraryBtn = $("closeLibraryBtn");
  const libraryTabBar = $("libraryTabBar");
  const libDtcPane = $("libDtcPane");
  const libActiveDtcBox = $("libActiveDtcBox");
  const libDtcSearch = $("libDtcSearch");
  const libPrefixBar = $("libPrefixBar");
  const libDtcList = $("libDtcList");
  const libGlossaryPane = $("libGlossaryPane");
  const libGlossarySearch = $("libGlossarySearch");
  const libGlossaryList = $("libGlossaryList");
  const driveShiftBar = $("driveShiftBar");
  const driveDialGrid = $("driveDialGrid");
  const driveTileGrid = $("driveTileGrid");
  const driveMapWrap = $("driveMapWrap");
  const driveTurnBanner = $("driveTurnBanner");
  const driveTurnIcon = $("driveTurnIcon");
  const driveTurnDist = $("driveTurnDist");
  const driveTurnEta = $("driveTurnEta");
  const driveTurnInstr = $("driveTurnInstr");
  const driveTurnNext = $("driveTurnNext");
  const driveNavMuteBtn = $("driveNavMuteBtn");
  const driveNavEndBtn = $("driveNavEndBtn");
  const driveMapEl = $("driveMapEl");
  const driveGpsSpeed = $("driveGpsSpeed");
  const driveRouteEta = $("driveRouteEta");
  const driveMapPitchBtn = $("driveMapPitchBtn");
  const driveMapVoiceMuteBtn = $("driveMapVoiceMuteBtn");
  const driveMapCenterBtn = $("driveMapCenterBtn");
  const driveMapSuggestList = $("driveMapSuggestList");
  const driveMapSearchForm = $("driveMapSearchForm");
  const driveMapDestInput = $("driveMapDestInput");
  const driveMapClearBtn = $("driveMapClearBtn");
  const driveMapGmapsBtn = $("driveMapGmapsBtn");
  const driveMapHudStrip = $("driveMapHudStrip");
  const driveStandbyNote = $("driveStandbyNote");
  const driveReplyReplayBtn = $("driveReplyReplayBtn");
  const driveLastReplyText = $("driveLastReplyText");
  const voicePlayerBar = $("voicePlayerBar");
  const vpPlayBtn = $("vpPlayBtn");
  const vpTitle = $("vpTitle");
  const vpTime = $("vpTime");
  const vpWaveTrack = $("vpWaveTrack");
  const vpWaveBars = $("vpWaveBars");
  const vpPlayhead = $("vpPlayhead");
  const vpCloseBtn = $("vpCloseBtn");
  const vpRestartBtn = $("vpRestartBtn");
  const vpBackBtn = $("vpBackBtn");
  const vpFwdBtn = $("vpFwdBtn");
  const vpSpeedBtn = $("vpSpeedBtn");
  const replayLastBtn = $("replayLastBtn");
  const workingBanner = $("workingBanner");
  const workingBadge = $("workingBadge");
  const workingDetail = $("workingDetail");
  const workingElapsed = $("workingElapsed");
  const offlineQueueBar = $("offlineQueueBar");
  const offlineQueueText = $("offlineQueueText");
  const clearOfflineQueueBtn = $("clearOfflineQueueBtn");
  const historyTabBar = $("historyTabBar");
  const personaModeCheck = $("personaModeCheck");
  const cloneVoiceName = $("cloneVoiceName");
  const cloneRecBtn = $("cloneRecBtn");
  const cloneUploadBtn = $("cloneUploadBtn");
  const cloneFileInput = $("cloneFileInput");
  const cloneStatus = $("cloneStatus");
  const autoModelRoutingCheck = $("autoModelRoutingCheck");
  const autoLogDrivesCheck = $("autoLogDrivesCheck");
  const garageList = $("garageList");
  const garageYear = $("garageYear");
  const garageMake = $("garageMake");
  const garageModel = $("garageModel");
  const garageEngine = $("garageEngine");
  const garageAddBtn = $("garageAddBtn");
  const voicePickerBtn = $("voicePickerBtn");
  const voicePickerLabel = $("voicePickerLabel");
  const voiceModal = $("voiceModal");
  const closeVoiceModalBtn = $("closeVoiceModalBtn");
  const voiceSearchInput = $("voiceSearchInput");
  const voicePickerList = $("voicePickerList");
  const providerList = $("providerList");
  const byokName = $("byokName");
  const byokModel = $("byokModel");
  const byokUrl = $("byokUrl");
  const byokKey = $("byokKey");
  const byokTestBtn = $("byokTestBtn");
  const byokSaveBtn = $("byokSaveBtn");
  const byokStatus = $("byokStatus");
  const exportStandaloneBtn = $("exportStandaloneBtn");
  const openWizardBtn = $("openWizardBtn");
  const wizardModal = $("wizardModal");
  const closeWizardBtn = $("closeWizardBtn");
  const wizAsstName = $("wizAsstName");

  // The assistant's name is the user's choice (default "PinoutAI"); the wake word follows it.
  function assistantName() { return (localStorage.getItem("mv_assistant_name") || "PinoutAI").trim() || "PinoutAI"; }
  function wakeWords() {
    const n = assistantName().toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
    const alts = { maurice: ["morris", "moris", "mauris"], pinoutai: ["pinout", "pin out", "pinot"] }[n.replace(/ /g, "")] || [];
    const extra = (localStorage.getItem("mv_wake_extra") || "").toLowerCase().split(",").map((t) => t.replace(/[^a-z0-9 ]/g, "").trim());
    return [n, ...alts, ...extra].filter(Boolean);
  }
  const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const wizWakeExtra = document.getElementById("wizWakeExtra");
  if (wizWakeExtra) {
    wizWakeExtra.value = localStorage.getItem("mv_wake_extra") || "";
    wizWakeExtra.addEventListener("input", () => localStorage.setItem("mv_wake_extra", wizWakeExtra.value));
  }
  if (wizAsstName) {
    wizAsstName.value = assistantName();
    wizAsstName.addEventListener("input", () => localStorage.setItem("mv_assistant_name", wizAsstName.value.trim() || "PinoutAI"));
  }
  const wizUserName = $("wizUserName");
  const wizProviderPreset = $("wizProviderPreset");
  const wizByokFields = $("wizByokFields");
  const wizApiKey = $("wizApiKey");
  const wizModelId = $("wizModelId");
  const wizCarYear = $("wizCarYear");
  const wizCarMake = $("wizCarMake");
  const wizCarModel = $("wizCarModel");
  const wizCarEng = $("wizCarEng");
  const wizBackBtn = $("wizBackBtn");
  const wizNextBtn = $("wizNextBtn");
  const obdPauseBtn = $("obdPauseBtn");
  const obdAddPidBtn = $("obdAddPidBtn");
  const obdShareReportBtn = $("obdShareReportBtn");
  const obdQuickChips = $("obdQuickChips");
  const brandPidModal = $("brandPidModal");
  const closeBrandPidModalBtn = $("closeBrandPidModalBtn");
  const brandPidSub = $("brandPidSub");
  const brandPidSearch = $("brandPidSearch");
  const brandPidList = $("brandPidList");
  const floatingCallBar = $("floatingCallBar");
  const floatingCallText = $("floatingCallText");
  const floatingMuteBtn = $("floatingMuteBtn");
  const floatingStopBtn = $("floatingStopBtn");
  const nativeModePill = $("nativeModePill");
  const customAccentInput = $("customAccentInput");
  const resetAccentBtn = $("resetAccentBtn");
  const glassRange = $("glassRange");
  const glassVal = $("glassVal");
  const autoNightThemeCheck = $("autoNightThemeCheck");
  const shiftRpmRange = $("shiftRpmRange");
  const shiftRpmVal = $("shiftRpmVal");
  const hudFxCheck = $("hudFxCheck");
  const obdGaugeModeBtn = $("obdGaugeModeBtn");
  const obdHealthBars = $("obdHealthBars");
  const obdRadialGrid = $("obdRadialGrid");
  const obdHiddenBar = $("obdHiddenBar");
  const orbCanvas = $("orbCanvas");
  const orbBtn = $("orbBtn");
  const toastContainer = $("toastContainer");
  const orbIcon = $("orbIcon");
  const orbLabel = $("orbLabel");
  const meterFill = $("meterFill");
  const muteBtn = $("muteBtn");
  const cancelBtn = $("cancelBtn");
  const stopBtn = $("stopBtn");
  const modePttBtn = $("modePtt");
  const modeLiveBtn = $("modeLive");
  const historyBtn = $("historyBtn");
  const historyModal = $("historyModal");
  const closeHistoryBtn = $("closeHistoryBtn");
  const historySearchInput = $("historySearchInput");
  const historyList = $("historyList");
  const newCallBtn = $("newCallBtn");
  const settingsBtn = $("settingsBtn");
  const settingsModal = $("settingsModal");
  const closeSettingsBtn = $("closeSettingsBtn");
  const closeSettingsTopBtn = $("closeSettingsTopBtn");
  const presetBar = $("presetBar");
  const settingsTabs = $("settingsTabs");
  const voiceSelect = $("voiceSelect");
  const testVoiceBtn = $("testVoiceBtn");
  const speedRange = $("speedRange");
  const speedVal = $("speedVal");
  const boostRange = $("boostRange");
  const boostVal = $("boostVal");
  const verbositySelect = $("verbositySelect");
  const tempRange = $("tempRange");
  const tempVal = $("tempVal");
  const allowSubagentsCheck = $("allowSubagentsCheck");
  const subagentModelSelect = $("subagentModelSelect");
  const subagentTimeoutSelect = $("subagentTimeoutSelect");
  const toolFillersCheck = $("toolFillersCheck");
  const thinkingCheck = $("thinkingCheck");
  const customInstrInput = $("customInstrInput");
  const headphoneModeSelect = $("headphoneModeSelect");
  const keepBgCheck = $("keepBgCheck");
  const autoMuteCheck = $("autoMuteCheck");
  const wakeWordCheck = $("wakeWordCheck");
  const musicSleepCheck = $("musicSleepCheck");
  const sttModelSelect = $("sttModelSelect");
  const sttVocabInput = $("sttVocabInput");
  const vadRange = $("vadRange");
  const vadVal = $("vadVal");
  const calReadout = $("calReadout");
  const calLevelFill = $("calLevelFill");
  const calFloorMark = $("calFloorMark");
  const calThreshMark = $("calThreshMark");
  const calBtn = $("calBtn");
  const silenceRange = $("silenceRange");
  const silenceVal = $("silenceVal");
  const tapPttCheck = $("tapPttCheck");
  const bargeInCheck = $("bargeInCheck");
  const keepScreenOnCheck = $("keepScreenOnCheck");
  const adaptiveVadCheck = $("adaptiveVadCheck");
  const voiceCmdCheck = $("voiceCmdCheck");
  const reviewSendCheck = $("reviewSendCheck");
  const obdAlertsCheck = $("obdAlertsCheck");
  const obdUnitsSelect = $("obdUnitsSelect");
  const coolantAlertRange = $("coolantAlertRange");
  const coolantAlertVal = $("coolantAlertVal");
  const oilAlertRange = $("oilAlertRange");
  const oilAlertVal = $("oilAlertVal");
  const voltAlertRange = $("voltAlertRange");
  const voltAlertVal = $("voltAlertVal");
  const hudTilePicker = $("hudTilePicker");
  const quickBarCheck = $("quickBarCheck");
  const themeSelect = $("themeSelect");
  const textSizeSelect = $("textSizeSelect");
  const hapticsCheck = $("hapticsCheck");
  const audioCuesCheck = $("audioCuesCheck");
  const latencyCheck = $("latencyCheck");
  const syncSaveBtn = $("syncSaveBtn");
  const syncLoadBtn = $("syncLoadBtn");
  const exportSettingsBtn = $("exportSettingsBtn");
  const importSettingsBtn = $("importSettingsBtn");
  const importSettingsInput = $("importSettingsInput");
  const resetSettingsBtn = $("resetSettingsBtn");
  const photoLightbox = $("photoLightbox");
  const photoLightboxImg = $("photoLightboxImg");
  const obdModal = $("obdModal");
  const closeObdModalBtn = $("closeObdModalBtn");
  const obdModalTitle = $("obdModalTitle");
  const obdModalSub = $("obdModalSub");
  const obdRangeBar = $("obdRangeBar");
  const obdAskGraphBtn = $("obdAskGraphBtn");
  const obdInspectBtn = $("obdInspectBtn");
  const obdExportBtn = $("obdExportBtn");
  const obdDtcBox = $("obdDtcBox");
  const obdChartsGrid = $("obdChartsGrid");
  const healthModal = $("healthModal");
  const closeHealthBtn = $("closeHealthBtn");
  const healthList = $("healthList");
  const refreshHealthBtn = $("refreshHealthBtn");
  const reconnectWsBtn = $("reconnectWsBtn");
  const attachStrip = $("attachStrip");
  const photoInput = $("photoInput");
  const photoBtn = $("photoBtn");
  const textForm = $("textForm");
  const textInput = $("textInput");

  const DEFAULT_HUD_TILES = ["coolant", "speed", "load", "trip_mpg"];
  const HUD_TILE_OPTIONS = [
    { id: "coolant", label: "Coolant" },
    { id: "econ_boost", label: "Boost / MPG" },
    { id: "rpm", label: "RPM" },
    { id: "volts", label: "Volts" },
    { id: "oil", label: "Oil Temp" },
    { id: "ltft", label: "LTFT %" },
    { id: "map", label: "MAP" },
    { id: "speed", label: "Speed" },
    { id: "load", label: "Load %" },
    { id: "iat", label: "Intake Air" },
    { id: "trip_mpg", label: "Avg MPG" },
  ];

  function parseJsonPref(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const val = JSON.parse(raw);
      return Array.isArray(fallback) ? (Array.isArray(val) ? val : fallback) : val;
    } catch (_) {
      return fallback;
    }
  }

  // The on-phone models were removed; forget any old choice of them.
  ["mv_local_mode", "mv_nano_mode", "mv_local_model", "mv_local_agent"].forEach((k) => localStorage.removeItem(k));

  const DEFAULT_PREFS = {
    model: window.paiLocal ? window.paiModel : "default",
    voice: "bm_george",
    speed: 1.05,
    voiceBoost: 1.0,
    verbosity: "short",
    temperature: 0.5,
    allowSubagents: false,
    subagentModel: "default",
    subagentTimeoutS: 900,
    toolFillers: true,
    personaMode: false,
    autoModelRouting: false,
    autoLogDrives: true,
    customInstructions: "",
    headphoneMode: "toggle",
    keepBgActive: true,
    autoMuteAfterReply: false,
    wakeWordOnly: false,
    musicMicSleep: false,
    sttModel: "small.en",
    sttVocab: "",
    vadLevel: 3,
    silenceMs: 1100,
    tapPtt: false,
    bargeIn: false,
    keepScreenOn: false,
    adaptiveVad: true,
    voiceCmds: true,
    reviewBeforeSend: false,
    obdAlerts: true,
    obdUnits: "imperial",
    coolantAlertF: 230,
    oilAlertF: 260,
    voltAlertV: 12.0,
    hudTiles: DEFAULT_HUD_TILES.slice(),
    showQuickBar: true,
    theme: "cyan",
    customAccent: "",
    glassDepth: 80,
    autoNightTheme: false,
    shiftRpm: 5500,
    hudFx: true,
    obdGaugeMode: false,
    chartOrder: [],
    hiddenCharts: [],
    textSize: "normal",
    haptics: true,
    audioCues: true,
    showLatency: true,
    pinnedSessions: [],
  };

  // Persisted settings
  const prefs = {
    model: DEFAULT_PREFS.model, // always opens on default model; switching lasts until the app is reopened
    voice: localStorage.getItem("mv_voice") || DEFAULT_PREFS.voice,
    speed: parseFloat(localStorage.getItem("mv_speed") || String(DEFAULT_PREFS.speed)),
    voiceBoost: Math.max(1.0, Math.min(2.0, parseFloat(localStorage.getItem("mv_voice_boost") || "1.0"))),
    verbosity: localStorage.getItem("mv_verbosity") || DEFAULT_PREFS.verbosity,
    temperature: Math.max(0.1, Math.min(0.9, parseFloat(localStorage.getItem("mv_temp") || "0.5"))),
    allowSubagents: localStorage.getItem("mv_allow_subagents") === "1",
    subagentModel: localStorage.getItem("mv_subagent_model") || "default",
    subagentTimeoutS: parseInt(localStorage.getItem("mv_subagent_timeout") || "900", 10),
    toolFillers: localStorage.getItem("mv_tool_fillers") !== "0",
    thinking: localStorage.getItem("mv_thinking") === "1",
    personaMode: localStorage.getItem("mv_persona_mode") === "1",
    autoModelRouting: localStorage.getItem("mv_auto_model_routing") === "1",
    autoLogDrives: localStorage.getItem("mv_auto_log_drives") !== "0",
    customInstructions: localStorage.getItem("mv_custom_instr") || "",
    headphoneMode: localStorage.getItem("mv_hp_mode") || "toggle",
    keepBgActive: localStorage.getItem("mv_keep_bg") !== "0",
    autoMuteAfterReply: localStorage.getItem("mv_auto_mute") === "1",
    wakeWordOnly: localStorage.getItem("mv_wake_word") === "1",
    musicMicSleep: localStorage.getItem("mv_music_sleep") === "1",
    sttModel: localStorage.getItem("mv_stt_model") || DEFAULT_PREFS.sttModel,
    sttVocab: localStorage.getItem("mv_stt_vocab") || "",
    vadLevel: parseInt(localStorage.getItem("mv_vad") || "3", 10),
    silenceMs: parseInt(localStorage.getItem("mv_silence_ms") || "1100", 10),
    tapPtt: localStorage.getItem("mv_tap_ptt") === "1",
    bargeIn: localStorage.getItem("mv_barge_in") === "1",
    keepScreenOn: localStorage.getItem("mv_keep_screen_on") === "1",
    adaptiveVad: localStorage.getItem("mv_adaptive_vad") !== "0",
    voiceCmds: localStorage.getItem("mv_voice_cmds") !== "0",
    reviewBeforeSend: localStorage.getItem("mv_review_send") === "1",
    obdAlerts: localStorage.getItem("mv_obd_alerts") !== "0",
    obdUnits: localStorage.getItem("mv_obd_units") === "metric" ? "metric" : "imperial",
    coolantAlertF: parseInt(localStorage.getItem("mv_coolant_alert") || "230", 10),
    oilAlertF: parseInt(localStorage.getItem("mv_oil_alert") || "260", 10),
    voltAlertV: parseFloat(localStorage.getItem("mv_volt_alert") || "12.0"),
    hudTiles: localStorage.getItem("mv_hud_dash_v3") ? parseJsonPref("mv_hud_tiles", DEFAULT_HUD_TILES.slice()) : DEFAULT_HUD_TILES.slice(),
    showQuickBar: localStorage.getItem("mv_quick_bar") !== "0",
    theme: localStorage.getItem("mv_theme") || "cyan",
    customAccent: localStorage.getItem("mv_custom_accent") || "",
    glassDepth: parseInt(localStorage.getItem("mv_glass_depth") || "80", 10),
    autoNightTheme: localStorage.getItem("mv_auto_night") === "1",
    shiftRpm: parseInt(localStorage.getItem("mv_shift_rpm") || "5500", 10),
    hudFx: localStorage.getItem("mv_hud_fx") !== "0",
    obdGaugeMode: localStorage.getItem("mv_obd_gauge_mode") === "1",
    chartOrder: parseJsonPref("mv_chart_order", []),
    hiddenCharts: parseJsonPref("mv_hidden_charts", []),
    textSize: localStorage.getItem("mv_text_size") || "normal",
    haptics: localStorage.getItem("mv_haptics") !== "0",
    audioCues: localStorage.getItem("mv_audio_cues") !== "0",
    showLatency: localStorage.getItem("mv_show_latency") !== "0",
    pinnedSessions: parseJsonPref("mv_pinned_sessions", []),
  };
  let wakeFollowupUntil = 0;
  // v285: music-aware mic sleep — while another app plays music the mic sleeps
  // (Bluetooth stays on A2DP instead of flipping to SCO) and a tap/headphone
  // button re-arms it. Watchdog tick below decides sleep/wake.
  let micSleeping = false;
  let micWatchTimer = null;
  let musicQuietTicks = 0;
  let nativeMicActiveState = false;
  let isCalibrating = false;
  let calSamples = [];
  let calTemporaryMic = false;
  let lastObdTelemetry = null;
  let obdRunning = false;
  let obdConnected = false;
  let obdTelemetryTick = 0;
  let obdPollCycle = 0;
  let obdModalOpen = false;
  let obdRangeMins = 15;
  let obdRefreshTimer = null;
  let lastObdSeries = null;
  let lastObdVehicleLabel = "";
  let lastObdProtocol = "";
  const obdAlertCooldowns = {};
  const seenActiveDtcs = new Set();
  let ttsAnalyser = null;
  let ttsFreqData = null;
  let lastMicRms = 0;
  let orbRafId = null;
  let orbLastDraw = 0;
  let orbBusyAt = null;
  let liveCallStartMs = 0;
  let liveTimerInterval = null;
  let userPinnedToBottom = true;
  let workStartMs = 0;
  let activeHistoryTab = "sessions";
  let cloneRecorder = null;
  let cloneRecording = false;
  let allVoicesCatalog = [];
  let favoriteVoices = parseJsonPref("mv_fav_voices", ["bm_george", "piper:trump", "clone:homer", "clone:joe_rogan", "piper:jarvis"]);
  let obdGraphsPaused = false;
  let lastObdInspection = null;
  let customBrandCharts = [];
  let cachedBrandSignals = [];
  let wizardStep = 1;
  let wizardSelectedVoice = "";
  const hudSparkHistory = {};
  const radialPeakHold = {};
  let workLastStepMs = 0;
  let workTimerInterval = null;

  let mode = "ptt"; // "ptt" | "live"
  let ws = null;
  let reconnectTimer = null;
  let wsRetryCount = 0;
  let offlineStandaloneOffered = false;
  let currentSessionId = "";

  // Audio playback state (gapless Web Audio API scheduler + HTML Audio fallback)
  let nextPlayTime = 0;
  const activeSources = new Set();
  let decodeChain = Promise.resolve();
  let playbackGeneration = 0;
  let isPlaying = false;
  let currentAudio = null;
  const htmlAudioQueue = [];
  let pendingAudioMeta = null;
  let currentAssistantBubble = null;
  let currentToolGroup = null;
  let currentToolCount = 0;
  let ttsGainNode = null;
  let ttsLimiterNode = null;
  let activeTowerJobs = 0;
  let lastSttMs = null;
  let lastSttLabel = "";

  // Turn, Cancel, Multi-Attachment, Offline Queue & STT context state
  let isTranscribing = false;
  let sttAbortController = null;
  let isTurnActive = false;
  let lastTurnNodes = [];
  let lastTurnCanUndo = false;
  let lastTurnActionGroup = null;
  let lastVoiceTranscript = "";
  let lastAssistantText = "";
  let cancelStatusTimer = null;
  let pttTailTimer = null;
  let pendingAttachments = []; // [{ kind, filename, image_ids, urls, preview_url, doc_text, pages }]
  let isUploadingPhoto = false;
  let autoPromptAfterPhoto = "";
  const recentContextSnippets = [];
  const offlineSttQueue = [];
  const offlineTextQueue = [];
  let flushingOffline = false;
  let noiseFloorRms = 0.008;
  const ADAPTIVE_MULTS = { 1: 4.5, 2: 3.6, 3: 2.8, 4: 2.2, 5: 1.7 };

  // Mic / Recording / Pre-roll PCM / Audio-thread VAD state
  let micStream = null;
  const inApp = () => !!(window.PinoutNative && typeof window.PinoutNative.startMic === "function");
  let nativeMicOn = false;
  let micEnabled = true;
  let duckState = false, activityState = "", duckOffTimer = null, audioIdleTimer = null;
  let audioCtx = null;
  let workletLoadedCtx = null;
  let micSourceNode = null;
  let vadWorkletNode = null;
  let analyser = null;
  let rmsBuf = null;
  let pcmProcessor = null;
  let pcmMuteGain = null;
  let micSampleRate = 48000;
  let hasPcmTap = false;
  const preRollChunks = [];
  let preRollSamples = 0;
  let pcmCaptureChunks = [];
  let pcmCapturing = false;
  let mediaRecorder = null;
  let recChunks = [];
  let isRecording = false;
  let liveCallActive = false;
  let liveCallPaused = false;
  let speechDetected = false;
  let speechMs = 0;
  let silenceMs = 0;
  let bargeInMs = 0;
  let postPlaybackHoldUntil = 0;
  let pingFrameCounter = 0;
  let wakeLock = null;

  // Lock-screen keepalive <audio> element (10s looping infrasonic 18Hz -41dBFS WAV:
  // inaudible to human ears, yet above Chromium's -50dBFS AudioPowerMonitor silence threshold
  // so Android grants real Audio Focus, Foreground Media Service, and Media Button ownership)
  let keepAliveAudio = null;
  let keepAliveBlobUrl = null;
  let keepAlivePauseTimer = null;
  let keepAliveProgrammaticUntil = 0;
  let lastHeadphoneToggleMs = 0;
  let bgKeepAliveActive = false;
  let ttsFallbackAudio = null;
  let ttsFallbackUnlocked = false;
  let tinySilentWavUrl = null;

  const VAD_THRESHOLDS = { 1: 0.045, 2: 0.032, 3: 0.022, 4: 0.015, 5: 0.010 };
  const VAD_LABELS = { 1: "Low (noisy car)", 2: "Med-Low", 3: "Normal", 4: "Sensitive", 5: "Very Sensitive" };
  const MIN_SPEECH_MS = 260;
  const PRE_ROLL_MS = 650;
  const PTT_TAIL_GRACE_MS = 180;
  const BARGE_IN_HOLD_MS = 180;
  const WS_PING_FRAMES = 470; // ~20 seconds at 2048 samples / 48kHz

  // Saves a file the user asked for. A link download does nothing inside the app's web view.
  async function saveBlob(blob, name) {
    const M = window.PinoutNative;
    if (M && typeof M.saveFile === "function") {
      const data = await new Promise((done) => { const r = new FileReader(); r.onload = () => done(String(r.result).split(",")[1] || ""); r.readAsDataURL(blob); });
      return M.saveFile(name, data, blob.type || "application/octet-stream");
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  }

  function apiUrl(path) {
    const base = location.pathname.endsWith("/") ? location.pathname : location.pathname + "/";
    return `${base}${path}`;
  }

  function wsUrl() {
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const base = location.pathname.endsWith("/") ? location.pathname : location.pathname + "/";
    return `${proto}//${location.host}${base}ws`;
  }

  function startWorkingBanner(badgeText = "WORKING", detailText = "Thinking…") {
    if (!workingBanner) return;
    if (!workStartMs) workStartMs = Date.now();
    workLastStepMs = Date.now();
    if (workingBadge) workingBadge.textContent = badgeText;
    if (workingDetail) workingDetail.textContent = detailText;
    workingBanner.classList.remove("slow");
    workingBanner.style.display = "flex";
    const tick = () => {
      if (!workStartMs || !workingBanner) return;
      const totalSec = Math.max(0, Math.floor((Date.now() - workStartMs) / 1000));
      const stepSec = Math.max(0, Math.floor((Date.now() - workLastStepMs) / 1000));
      const mm = Math.floor(totalSec / 60);
      const ss = String(totalSec % 60).padStart(2, "0");
      if (workingElapsed) workingElapsed.textContent = `${mm}:${ss}`;
      const isSlow = stepSec >= 20;
      workingBanner.classList.toggle("slow", isSlow);
      if (workingBadge && isSlow) workingBadge.textContent = "STILL WORKING";
    };
    tick();
    if (!workTimerInterval) {
      workTimerInterval = setInterval(tick, 1000);
    }
  }

  function stopWorkingBanner() {
    workStartMs = 0;
    workLastStepMs = 0;
    clearInterval(workTimerInterval);
    workTimerInterval = null;
    if (workingBanner) {
      workingBanner.classList.remove("slow");
      workingBanner.style.display = "none";
    }
  }

  function setStatus(state, text) {
    ensureOrbVisualizerRunning();
    statusPill.className = "pill";
    if (state === "listening") statusPill.classList.add("listening");
    else if (state === "speaking") statusPill.classList.add("speaking");
    else if (state === "thinking" || state === "tool") statusPill.classList.add("thinking");
    else if (state === "idle" && (text === "Ready" || text === "✓ Ready")) statusPill.classList.add("ready");
    statusPill.textContent = state === "idle" && text === "Ready" ? "✓ Ready" : text;
    if (liveCallActive || bgKeepAliveActive) {
      updateMediaSession(text);
    }
  }

  function showTransientCancelStatus(label = "Cancelled") {
    clearTimeout(cancelStatusTimer);
    setStatus("idle", label);
    cancelStatusTimer = setTimeout(() => {
      if (isRecording || isTranscribing || isTurnActive || isPlaying) return;
      if (mode === "live" && liveCallActive) {
        setStatus(liveCallPaused ? "idle" : "listening", liveCallPaused ? "Live · Muted" : "Live · Listening");
      } else {
        setStatus("idle", "Ready");
      }
    }, 1100);
  }

  function clearLastTurnUndoButton() {
    if (lastTurnActionGroup) {
      try { lastTurnActionGroup.remove(); } catch (_) {}
      lastTurnActionGroup = null;
    }
    for (const node of lastTurnNodes) {
      if (node && node.classList) node.classList.remove("has-undo");
    }
  }

  function pushContextSnippet(text) {
    const clean = (text || "").trim();
    if (!clean) return;
    recentContextSnippets.push(clean.slice(-140));
    while (recentContextSnippets.length > 3) recentContextSnippets.shift();
  }

  function openPhotoLightbox(src) {
    if (!photoLightbox || !photoLightboxImg || !src) return;
    photoLightboxImg.src = src;
    photoLightbox.classList.add("open");
  }
  if (photoLightbox) {
    photoLightbox.addEventListener("click", () => {
      photoLightbox.classList.remove("open");
      if (photoLightboxImg) photoLightboxImg.src = "";
    });
  }

  // --- v27: Voice Note WAV Stitcher + Interactive Replay & Waveform Scrubbing Player ---
  const VP_SPEEDS = [1, 1.25, 1.5, 0.85];
  let vpSpeedIdx = 0;
  let currentTurnWavChunks = [];
  let lastCompletedAssistantBubble = null;
  const voiceNotePool = []; // LRU of Blob URLs (max 16)
  let activeVoiceNote = null;
  let vpAudio = null;
  let vpRafId = null;
  let vpDragging = false;
  let driveDeckStyle = localStorage.getItem("mv_drive_deck_style") || "dials"; // "dials" | "tiles"

  function fmtClock(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function registerVoiceBlobUrl(url) {
    if (!url) return;
    voiceNotePool.push(url);
    while (voiceNotePool.length > 16) {
      const old = voiceNotePool.shift();
      if (old && (!activeVoiceNote || activeVoiceNote.blobUrl !== old)) {
        try { URL.revokeObjectURL(old); } catch (_) {}
      }
    }
  }

  function parseWavPcm(arrayBuffer) {
    if (!arrayBuffer || arrayBuffer.byteLength < 44) return null;
    const view = new DataView(arrayBuffer);
    if (view.getUint32(0, false) !== 0x52494646 || view.getUint32(8, false) !== 0x57415645) return null;
    let offset = 12;
    let audioFormat = 1, numChannels = 1, sampleRate = 24000, bitsPerSample = 16;
    let dataOffset = -1, dataSize = 0;
    while (offset + 8 <= arrayBuffer.byteLength) {
      const id = view.getUint32(offset, false);
      const sz = view.getUint32(offset + 4, true);
      if (id === 0x666d7420) { // "fmt "
        audioFormat = view.getUint16(offset + 8, true);
        numChannels = Math.max(1, view.getUint16(offset + 10, true));
        sampleRate = Math.max(8000, view.getUint32(offset + 12, true));
        bitsPerSample = view.getUint16(offset + 22, true);
      } else if (id === 0x64617461) { // "data"
        dataOffset = offset + 8;
        dataSize = Math.min(sz, arrayBuffer.byteLength - dataOffset);
        break;
      }
      offset += 8 + sz + (sz % 2);
    }
    if (dataOffset < 0 || dataSize <= 0) return null;
    // Downmix to mono Int16Array for compact, universal stitching & waveform extraction
    const bytesPerSample = Math.max(1, bitsPerSample >> 3);
    const frameBytes = bytesPerSample * numChannels;
    const numFrames = Math.floor(dataSize / frameBytes);
    if (numFrames <= 0) return null;
    const mono = new Int16Array(numFrames);
    for (let i = 0; i < numFrames; i++) {
      let acc = 0;
      const base = dataOffset + i * frameBytes;
      for (let ch = 0; ch < numChannels; ch++) {
        const pos = base + ch * bytesPerSample;
        if (audioFormat === 3 && bitsPerSample === 32) {
          acc += Math.max(-1, Math.min(1, view.getFloat32(pos, true))) * 32767;
        } else if (bitsPerSample === 16) {
          acc += view.getInt16(pos, true);
        } else if (bitsPerSample === 8) {
          acc += (view.getUint8(pos) - 128) * 256;
        } else if (bitsPerSample === 24) {
          let v = view.getUint8(pos) | (view.getUint8(pos + 1) << 8) | (view.getInt8(pos + 2) << 16);
          acc += v >> 8;
        }
      }
      mono[i] = Math.max(-32768, Math.min(32767, Math.round(acc / numChannels)));
    }
    return { sampleRate, samples: mono };
  }

  function resampleInt16(samples, srcRate, dstRate) {
    if (srcRate === dstRate || !samples.length) return samples;
    const outLen = Math.max(1, Math.round(samples.length * (dstRate / srcRate)));
    const out = new Int16Array(outLen);
    const ratio = (samples.length - 1) / Math.max(1, outLen - 1);
    for (let i = 0; i < outLen; i++) {
      const p = i * ratio;
      const idx = Math.floor(p);
      const frac = p - idx;
      const a = samples[idx] || 0;
      const b = samples[Math.min(samples.length - 1, idx + 1)] || a;
      out[i] = Math.round(a + (b - a) * frac);
    }
    return out;
  }

  function stitchWavChunks(chunks, titleText = "") {
    const parsed = [];
    for (const ab of chunks) {
      const p = parseWavPcm(ab);
      if (p && p.samples.length > 0) parsed.push(p);
    }
    if (!parsed.length) return null;
    const targetRate = parsed[0].sampleRate;
    const normalized = parsed.map((p) => resampleInt16(p.samples, p.sampleRate, targetRate));
    let totalSamples = 0;
    for (const arr of normalized) totalSamples += arr.length;
    if (totalSamples <= 0) return null;

    const pcmBytes = totalSamples * 2;
    const outBuf = new ArrayBuffer(44 + pcmBytes);
    const view = new DataView(outBuf);
    const ws = (pos, s) => { for (let i = 0; i < s.length; i++) view.setUint8(pos + i, s.charCodeAt(i)); };
    ws(0, "RIFF");
    view.setUint32(4, 36 + pcmBytes, true);
    ws(8, "WAVE");
    ws(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    ws(36, "data");
    view.setUint32(40, pcmBytes, true);

    const merged = new Int16Array(outBuf, 44, totalSamples);
    let cursor = 0;
    for (const arr of normalized) {
      merged.set(arr, cursor);
      cursor += arr.length;
    }

    // Extract 36 real RMS amplitude bars for interactive scrubbing waveform
    const numBars = 36;
    const step = Math.max(1, Math.floor(totalSamples / numBars));
    const rawBars = [];
    let maxRms = 0.001;
    for (let b = 0; b < numBars; b++) {
      const start = b * step;
      const end = Math.min(totalSamples, start + step);
      let sumSq = 0;
      const stride = Math.max(1, Math.floor((end - start) / 160));
      let count = 0;
      for (let i = start; i < end; i += stride) {
        const s = merged[i] / 32768;
        sumSq += s * s;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      rawBars.push(rms);
      if (rms > maxRms) maxRms = rms;
    }
    const waveform = rawBars.map((r) => Math.max(0.16, Math.min(1, Math.pow(r / maxRms, 0.72))));
    const blobUrl = URL.createObjectURL(new Blob([outBuf], { type: "audio/wav" }));
    registerVoiceBlobUrl(blobUrl);
    const cleanTitle = (titleText || "").replace(/\s+/g, " ").trim().slice(0, 44) || "PinoutAI Note";
    return {
      blobUrl,
      duration: totalSamples / targetRate,
      waveform,
      title: cleanTitle,
      text: titleText || "",
    };
  }

  // The parts of an <audio> element the replay bar uses, played through Web Audio so
  // music is only ducked. (Faster playback also raises the pitch.)
  class QuietAudio extends EventTarget {
    constructor() { super(); this.paused = true; this.ended = false; this.duration = NaN; this._at = 0; this._rate = 1; this._src = ""; this._buffer = null; this._node = null; }
    get src() { return this._src; }
    set src(url) { this.pause(); this._src = url; this._buffer = null; this._at = 0; this.duration = NaN; this.ended = false; }
    get currentTime() { return this.paused ? this._at : Math.min(this.duration || 0, this._at + (audioCtx.currentTime - this._began) * this._rate); }
    set currentTime(seconds) { const playing = !this.paused; if (playing) this._stop(); this._at = Math.max(0, seconds || 0); this.ended = false; if (playing) this._start(); }
    get playbackRate() { return this._rate; }
    set playbackRate(rate) { if (!this.paused) { this._at = this.currentTime; this._began = audioCtx.currentTime; this._node.playbackRate.value = rate; } this._rate = rate; }
    async play() {
      unlockAudio();
      await audioCtx.resume();
      const url = this._src;
      if (!this._buffer) {
        const buffer = await audioCtx.decodeAudioData(await (await fetch(url)).arrayBuffer());
        if (url !== this._src) return;
        this._buffer = buffer;
        this.duration = buffer.duration;
      }
      if (!this.paused) return;
      if (this._at >= this.duration) this._at = 0;
      this.paused = false;
      this.ended = false;
      this._start();
      this.dispatchEvent(new Event("play"));
      syncNativeAudio();
    }
    pause() {
      if (this.paused) return;
      this._at = this.currentTime;
      this.paused = true;
      this._stop();
      this.dispatchEvent(new Event("pause"));
      syncNativeAudio();
    }
    _start() {
      const node = audioCtx.createBufferSource();
      node.buffer = this._buffer;
      node.playbackRate.value = this._rate;
      node.connect(ensureTtsOutputNode() || audioCtx.destination);
      node.onended = () => {
        if (node !== this._node) return;
        this._node = null;
        this._at = this.duration;
        this.paused = true;
        this.ended = true;
        this.dispatchEvent(new Event("ended"));
        syncNativeAudio();
      };
      this._node = node;
      this._began = audioCtx.currentTime;
      node.start(0, this._at);
    }
    _stop() {
      const node = this._node;
      this._node = null;
      if (node) { try { node.stop(); node.disconnect(); } catch (_) {} }
    }
  }

  function ensureVoicePlayerAudio() {
    if (!vpAudio) {
      vpAudio = inApp() ? new QuietAudio() : new Audio();
      vpAudio.playsInline = true;
      vpAudio.addEventListener("ended", () => {
        if (vpPlayBtn) { vpPlayBtn.textContent = "▶"; vpPlayBtn.classList.remove("playing"); }
        updateVoicePlayerProgress(1);
        stopVoicePlayerRaf();
      });
      vpAudio.addEventListener("pause", () => {
        if (vpPlayBtn) { vpPlayBtn.textContent = "▶"; vpPlayBtn.classList.remove("playing"); }
        stopVoicePlayerRaf();
      });
      vpAudio.addEventListener("play", () => {
        if (vpPlayBtn) { vpPlayBtn.textContent = "⏸"; vpPlayBtn.classList.add("playing"); }
        startVoicePlayerRaf();
      });
    }
    return vpAudio;
  }

  function pauseVoicePlayer() {
    if (vpAudio && !vpAudio.paused) {
      try { vpAudio.pause(); } catch (_) {}
    }
    stopVoicePlayerRaf();
  }

  function stopVoicePlayerRaf() {
    if (vpRafId !== null) {
      cancelAnimationFrame(vpRafId);
      vpRafId = null;
    }
  }

  function startVoicePlayerRaf() {
    if (vpRafId !== null) return;
    const tick = () => {
      if (!vpAudio || vpAudio.paused) {
        vpRafId = null;
        return;
      }
      const dur = (vpAudio.duration && Number.isFinite(vpAudio.duration))
        ? vpAudio.duration
        : (activeVoiceNote ? activeVoiceNote.duration : 0);
      if (dur > 0 && !vpDragging) {
        updateVoicePlayerProgress(Math.max(0, Math.min(1, vpAudio.currentTime / dur)), vpAudio.currentTime, dur);
      }
      vpRafId = requestAnimationFrame(tick);
    };
    vpRafId = requestAnimationFrame(tick);
  }

  function updateVoicePlayerProgress(pct, curSec = null, durSec = null) {
    const p = Math.max(0, Math.min(1, pct || 0));
    const dur = durSec ?? (activeVoiceNote ? activeVoiceNote.duration : 0);
    const cur = curSec ?? (p * dur);
    if (vpPlayhead) vpPlayhead.style.left = `${(p * 100).toFixed(2)}%`;
    if (vpTime) vpTime.textContent = `${fmtClock(cur)} / ${fmtClock(dur)}`;
    if (vpWaveBars) {
      const bars = vpWaveBars.children;
      const litIdx = Math.round(p * bars.length);
      for (let i = 0; i < bars.length; i++) {
        bars[i].classList.toggle("played", i < litIdx);
      }
    }
  }

  function renderVoiceNoteIntoPlayer(note, opts = {}) {
    if (!note) return;
    const { showBar = false, autoPlay = false, startAtSec = 0 } = opts;
    activeVoiceNote = note;
    if (replayLastBtn) {
      replayLastBtn.style.display = "inline-flex";
      replayLastBtn.title = `Replay & scrub (${fmtClock(note.duration)})`;
      if (replayLastBtn.parentElement) replayLastBtn.parentElement.classList.add("has-btns");
    }
    if (driveReplyReplayBtn) {
      driveReplyReplayBtn.style.display = "inline-flex";
      driveReplyReplayBtn.textContent = `🔊 ${fmtClock(note.duration)}`;
    }
    if (vpTitle) vpTitle.textContent = note.title || "PinoutAI Note";
    if (vpWaveBars) {
      vpWaveBars.innerHTML = (note.waveform || [])
        .map((amp) => `<span class="vp-bar" style="height:${Math.round(amp * 100)}%"></span>`)
        .join("");
    }
    const audio = ensureVoicePlayerAudio();
    if (audio.src !== note.blobUrl) {
      audio.pause();
      audio.src = note.blobUrl;
      audio.playbackRate = VP_SPEEDS[vpSpeedIdx] || 1;
    }
    if (showBar && voicePlayerBar) {
      voicePlayerBar.style.display = "flex";
    }
    updateVoicePlayerProgress(
      note.duration > 0 ? Math.min(1, startAtSec / note.duration) : 0,
      startAtSec,
      note.duration
    );
    if (autoPlay) {
      unlockAudio();
      stopPlayback(false);
      try { audio.currentTime = Math.max(0, Math.min(note.duration || 0, startAtSec)); } catch (_) {}
      audio.playbackRate = VP_SPEEDS[vpSpeedIdx] || 1;
      audio.play().catch((err) => showToast(`⚠️ Audio playback blocked: ${err.message}`, "warn", 2200));
    }
  }

  function finalizeTurnVoiceNote(bubble, text) {
    if (!currentTurnWavChunks.length) return;
    const note = stitchWavChunks(currentTurnWavChunks, text || lastAssistantText || "");
    if (!note) return;
    const targetBubble = bubble || lastCompletedAssistantBubble || currentAssistantBubble;
    if (targetBubble) {
      targetBubble._voiceNote = note;
      const rBtn = targetBubble.querySelector(".msg-replay-btn");
      if (rBtn) {
        rBtn.textContent = `🔊 ${fmtClock(note.duration)}`;
        rBtn.title = "Replay & scrub this voice note";
      }
    }
    renderVoiceNoteIntoPlayer(note, { showBar: voicePlayerBar && voicePlayerBar.style.display === "flex", autoPlay: false });
  }

  function seekVoicePlayerByClientX(clientX) {
    if (!vpWaveTrack || !activeVoiceNote) return;
    const rect = vpWaveTrack.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const audio = ensureVoicePlayerAudio();
    const dur = (audio.duration && Number.isFinite(audio.duration)) ? audio.duration : (activeVoiceNote.duration || 0);
    const targetSec = pct * dur;
    updateVoicePlayerProgress(pct, targetSec, dur);
    if (dur > 0) {
      try { audio.currentTime = targetSec; } catch (_) {}
    }
  }

  if (vpWaveTrack) {
    vpWaveTrack.addEventListener("pointerdown", (e) => {
      if (!activeVoiceNote) return;
      vpDragging = true;
      try { vpWaveTrack.setPointerCapture(e.pointerId); } catch (_) {}
      seekVoicePlayerByClientX(e.clientX);
    });
    vpWaveTrack.addEventListener("pointermove", (e) => {
      if (!vpDragging) return;
      seekVoicePlayerByClientX(e.clientX);
    });
    const endScrub = (e) => {
      if (!vpDragging) return;
      vpDragging = false;
      seekVoicePlayerByClientX(e.clientX);
      try { vpWaveTrack.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    vpWaveTrack.addEventListener("pointerup", endScrub);
    vpWaveTrack.addEventListener("pointercancel", endScrub);
    vpWaveTrack.addEventListener("keydown", (e) => {
      if (!activeVoiceNote) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); skipVoicePlayer(-5); }
      else if (e.key === "ArrowRight") { e.preventDefault(); skipVoicePlayer(5); }
    });
  }

  function skipVoicePlayer(deltaSec) {
    if (!activeVoiceNote) return;
    const audio = ensureVoicePlayerAudio();
    const dur = (audio.duration && Number.isFinite(audio.duration)) ? audio.duration : (activeVoiceNote.duration || 0);
    const next = Math.max(0, Math.min(dur, (audio.currentTime || 0) + deltaSec));
    try { audio.currentTime = next; } catch (_) {}
    updateVoicePlayerProgress(dur > 0 ? next / dur : 0, next, dur);
  }

  if (vpPlayBtn) {
    vpPlayBtn.addEventListener("click", () => {
      if (!activeVoiceNote) return;
      const audio = ensureVoicePlayerAudio();
      if (audio.paused) {
        unlockAudio();
        stopPlayback(false);
        if (audio.ended || (activeVoiceNote.duration > 0 && audio.currentTime >= activeVoiceNote.duration - 0.15)) {
          audio.currentTime = 0;
        }
        audio.playbackRate = VP_SPEEDS[vpSpeedIdx] || 1;
        audio.play().catch(() => {});
      } else {
        audio.pause();
      }
    });
  }
  if (vpRestartBtn) {
    vpRestartBtn.addEventListener("click", () => {
      if (!activeVoiceNote) return;
      haptic(10);
      renderVoiceNoteIntoPlayer(activeVoiceNote, { showBar: true, autoPlay: true, startAtSec: 0 });
    });
  }
  if (vpBackBtn) vpBackBtn.addEventListener("click", () => { haptic(8); skipVoicePlayer(-10); });
  if (vpFwdBtn) vpFwdBtn.addEventListener("click", () => { haptic(8); skipVoicePlayer(10); });
  if (vpSpeedBtn) {
    vpSpeedBtn.addEventListener("click", () => {
      vpSpeedIdx = (vpSpeedIdx + 1) % VP_SPEEDS.length;
      const spd = VP_SPEEDS[vpSpeedIdx];
      vpSpeedBtn.textContent = `${spd}×`;
      if (vpAudio) vpAudio.playbackRate = spd;
      haptic(8);
    });
  }
  if (vpCloseBtn) {
    vpCloseBtn.addEventListener("click", () => {
      pauseVoicePlayer();
      if (voicePlayerBar) voicePlayerBar.style.display = "none";
    });
  }
  if (replayLastBtn) {
    replayLastBtn.addEventListener("click", () => {
      haptic(12);
      if (activeVoiceNote) {
        const alreadyOpen = voicePlayerBar && voicePlayerBar.style.display === "flex";
        const playingNow = vpAudio && !vpAudio.paused;
        if (alreadyOpen && playingNow) {
          vpAudio.pause();
        } else {
          renderVoiceNoteIntoPlayer(activeVoiceNote, { showBar: true, autoPlay: true, startAtSec: 0 });
        }
      } else if (lastAssistantText) {
        replayText(lastAssistantText, replayLastBtn, lastCompletedAssistantBubble);
      }
    });
  }
  if (driveReplyReplayBtn) {
    driveReplyReplayBtn.addEventListener("click", () => {
      haptic(12);
      if (activeVoiceNote) {
        renderVoiceNoteIntoPlayer(activeVoiceNote, { showBar: true, autoPlay: true, startAtSec: 0 });
      } else if (lastAssistantText) {
        replayText(lastAssistantText, driveReplyReplayBtn, lastCompletedAssistantBubble);
      }
    });
  }

  async function replayText(text, btn, bubble = null, opts = {}) {
    if (!text) return;
    const showBar = opts.showBar !== false;
    // Instant zero-latency playback & scrubbing if we already captured this reply's audio!
    if (bubble && bubble._voiceNote) {
      renderVoiceNoteIntoPlayer(bubble._voiceNote, { showBar, autoPlay: true, startAtSec: 0 });
      return;
    }
    unlockAudio();
    stopPlayback(false);
    const prev = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "…"; }
    try {
      const resp = await fetch(apiUrl("api/tts"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice: prefs.voice, speed: prefs.speed }),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const buf = await resp.arrayBuffer();
      const note = stitchWavChunks([buf], text);
      if (note && showBar) {
        if (bubble) bubble._voiceNote = note;
        renderVoiceNoteIntoPlayer(note, { showBar: true, autoPlay: true, startAtSec: 0 });
        if (btn && btn.classList.contains("msg-replay-btn")) {
          btn.textContent = `🔊 ${fmtClock(note.duration)}`;
        }
      } else {
        enqueueAudioBuffer(buf);
      }
    } catch (err) {
      addMessage("system", `⚠️ Replay failed: ${err.message}`);
    } finally {
      if (btn) {
        btn.disabled = false;
        if (btn.textContent === "…") btn.textContent = prev || "🔊";
      }
    }
  }

  function haptic(pattern = 12) {
    if (!prefs.haptics) return;
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) {}
  }

  function showToast(text, kind = "accent", durationMs = 2600) {
    if (!toastContainer || !text) return;
    const el = document.createElement("div");
    el.className = `toast ${kind}`;
    el.textContent = text;
    toastContainer.appendChild(el);
    while (toastContainer.children.length > 3) {
      toastContainer.firstChild.remove();
    }
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 260);
    }, durationMs);
  }

  function syncStatusRowVisibility() {
    if (!statusRow) return;
    const anyVis = [liveTimerPill, latencyPill, towerPill].some((el) => el && el.style.display !== "none");
    statusRow.style.display = anyVis ? "flex" : "none";
  }

  function updateEmptyWelcome() {
    if (!emptyWelcome) return;
    const hasChat = transcriptEl.querySelector(".msg.user, .msg.assistant, .msg.tower");
    emptyWelcome.classList.toggle("hidden", !!hasChat);
    if (quickBar) quickBar.classList.toggle("hidden-welcome", !hasChat);
  }

  function smartScrollTranscript(force = false) {
    if (force || userPinnedToBottom) {
      transcriptEl.scrollTop = transcriptEl.scrollHeight;
      userPinnedToBottom = true;
      if (scrollBottomBtn) scrollBottomBtn.style.display = "none";
    } else if (scrollBottomBtn) {
      scrollBottomBtn.style.display = "inline-block";
    }
  }

  transcriptEl.addEventListener("scroll", () => {
    const dist = transcriptEl.scrollHeight - transcriptEl.scrollTop - transcriptEl.clientHeight;
    userPinnedToBottom = dist < 64;
    if (scrollBottomBtn) {
      scrollBottomBtn.style.display = userPinnedToBottom ? "none" : "inline-block";
    }
  });
  if (scrollBottomBtn) {
    scrollBottomBtn.addEventListener("click", () => {
      haptic(8);
      smartScrollTranscript(true);
    });
  }

  function updateDriveLastReply(text) {
    if (!driveLastReplyText || !text) return;
    driveLastReplyText.textContent = text;
  }

  // --- v30: Live In-App Turn-by-Turn Driving Navigator + Swipeable Cockpit Views ---
  const DRIVE_DECK_ORDER = ["dials", "map", "tiles"];
  let driveMap = null;
  let driveMapReady = false;
  let driveGpsMarker = null;
  let driveDestMarker = null;
  let driveTrailCoords = []; // [lon, lat]
  let driveGpsWatchId = null;
  let driveLastCoords = null; // { lat, lon, speedMps, heading }
  let driveLastBearing = 0;
  let driveMap3dMode = localStorage.getItem("mv_map_3d") !== "0";
  let driveMapCenteredOnRealGps = false;
  let driveMapFollow = true;
  let driveLastDestQuery = "";
  let driveSuggestTimer = null;
  let drivePendingRouteGeo = null;
  let drivePendingDestCoord = null;
  let replyAudioMuted = localStorage.getItem("mv_reply_muted") === "1";
  let driveNavVoiceMuted = localStorage.getItem("mv_nav_muted") === "1";
  let activeNav = null; // { destQuery, destLat, destLon, steps, stepIdx, routeCoords, totalDistM, totalDurS, offRouteSince, rerouting }

  function syncReplyMuteUi() {
    if (!replyMuteBtn) return;
    replyMuteBtn.textContent = replyAudioMuted ? "💬" : "🔊";
    replyMuteBtn.classList.toggle("muted", replyAudioMuted);
    replyMuteBtn.title = replyAudioMuted ? "Text-only replies — tap for voice" : "Voice replies — tap for text only";
  }
  syncReplyMuteUi();
  if (replyMuteBtn) {
    replyMuteBtn.addEventListener("click", () => {
      replyAudioMuted = !replyAudioMuted;
      localStorage.setItem("mv_reply_muted", replyAudioMuted ? "1" : "0");
      if (replyAudioMuted) {
        stopPlayback(false);
        pauseVoicePlayer();
      }
      syncReplyMuteUi();
      // Tells the server not to generate speech at all, including for a reply in progress.
      if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: "set_voice_replies", enabled: !replyAudioMuted }));
      haptic(12);
      showToast(replyAudioMuted ? "💬 Text only: no voice is generated" : "🔊 Voice replies on", replyAudioMuted ? "warn" : "accent", 1800);
    });
  }

  function syncNavMuteButtons() {
    [driveNavMuteBtn, driveMapVoiceMuteBtn].forEach((b) => {
      if (!b) return;
      b.textContent = driveNavVoiceMuted ? "🔇" : "🔊";
      b.classList.toggle("muted", driveNavVoiceMuted);
      b.title = driveNavVoiceMuted ? "Nav Voice Muted — tap to unmute" : "Mute Turn-by-Turn Nav Voice";
    });
  }
  syncNavMuteButtons();

  function toggleNavVoiceMute() {
    driveNavVoiceMuted = !driveNavVoiceMuted;
    localStorage.setItem("mv_nav_muted", driveNavVoiceMuted ? "1" : "0");
    if (driveNavVoiceMuted) {
      try {
        if (window.PinoutNative && typeof window.PinoutNative.stopNativeSpeech === "function") {
          window.PinoutNative.stopNativeSpeech();
        }
        if (window.speechSynthesis) window.speechSynthesis.cancel();
      } catch (_) {}
    }
    syncNavMuteButtons();
    renderTurnBanner();
    haptic(10);
    showToast(driveNavVoiceMuted ? "🔇 Nav Voice Muted" : "🔊 Nav Voice ON", driveNavVoiceMuted ? "warn" : "accent", 1600);
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function fmtNavDist(meters, spoken = false) {
    const metric = prefs.obdUnits === "metric";
    if (metric) {
      if (meters >= 1000) return spoken ? `${(meters / 1000).toFixed(1)} kilometers` : `${(meters / 1000).toFixed(1)} km`;
      const m = Math.max(10, Math.round(meters / 10) * 10);
      return spoken ? `${m} meters` : `${m} m`;
    }
    const miles = meters / 1609.34;
    if (miles >= 0.2) return spoken ? `${miles.toFixed(1)} miles` : `${miles.toFixed(1)} mi`;
    const ft = Math.max(50, Math.round((meters * 3.28084) / 50) * 50);
    return spoken ? `${ft} feet` : `${ft} ft`;
  }

  function speakTurnInstruction(phrase) {
    if (driveNavVoiceMuted || !phrase || isRecording || isPlaying) return;
    try {
      if (window.PinoutNative && typeof window.PinoutNative.speakNative === "function") {
        window.PinoutNative.speakNative(phrase);
      } else if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(phrase);
        u.rate = 1.05;
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  function formatOsrmStep(step, destLabel) {
    const m = step.maneuver || {};
    const type = m.type || "continue";
    const mod = m.modifier || "";
    const road = (step.name || step.ref || "").trim();
    const onto = road ? ` onto ${road}` : "";
    let icon = "↑";
    let instr = road ? `Continue on ${road}` : "Continue straight";

    if (type === "arrive") {
      icon = "🏁";
      instr = destLabel ? `Arrive at ${destLabel}` : "Arrive at destination";
    } else if (type === "depart") {
      icon = "↑";
      instr = road ? `Head ${mod || "out"} on ${road}` : "Start route";
    } else if (type === "roundabout" || type === "rotary") {
      icon = "⟳";
      const ex = m.exit ? `take exit ${m.exit}` : "enter roundabout";
      instr = `Roundabout: ${ex}${onto}`;
    } else if (type === "off ramp" || type === "exit roundabout") {
      icon = mod.includes("left") ? "⬉" : "⬈";
      instr = `Take exit${onto}`;
    } else if (type === "merge") {
      icon = mod.includes("left") ? "⬉" : "⬈";
      instr = `Merge ${mod || ""}${onto}`.replace(/\s+/g, " ");
    } else if (type === "fork") {
      icon = mod.includes("left") ? "⬉" : "⬈";
      instr = `Keep ${mod.includes("left") ? "left" : "right"}${onto}`;
    } else if (mod === "uturn") {
      icon = "↩";
      instr = `Make a U-turn${onto}`;
    } else if (mod === "sharp left" || mod === "left") {
      icon = "↰";
      instr = `Turn left${onto}`;
    } else if (mod === "sharp right" || mod === "right") {
      icon = "↱";
      instr = `Turn right${onto}`;
    } else if (mod === "slight left") {
      icon = "⬉";
      instr = `Bear left${onto}`;
    } else if (mod === "slight right") {
      icon = "⬈";
      instr = `Bear right${onto}`;
    } else if (road) {
      instr = `Continue on ${road}`;
    }

    const loc = Array.isArray(m.location) && m.location.length >= 2 ? m.location : [0, 0];
    return {
      icon,
      instr,
      distM: step.distance || 0,
      durS: step.duration || 0,
      lon: loc[0],
      lat: loc[1],
      announcedHalf: false,
      announcedNear: false,
      announcedNow: false,
    };
  }

  function renderTurnBanner(liveDistM = null) {
    if (!driveTurnBanner) return;
    if (!activeNav || !activeNav.steps || !activeNav.steps.length) {
      driveTurnBanner.style.display = "none";
      return;
    }
    const idx = Math.min(activeNav.stepIdx, activeNav.steps.length - 1);
    const cur = activeNav.steps[idx];
    const nxt = activeNav.steps[idx + 1] || null;
    const distToTurn = liveDistM !== null ? liveDistM : cur.distM;

    let remDistM = Math.max(0, distToTurn);
    let remDurS = cur.durS || 0;
    for (let i = idx + 1; i < activeNav.steps.length; i++) {
      remDistM += activeNav.steps[i].distM || 0;
      remDurS += activeNav.steps[i].durS || 0;
    }
    const remMins = Math.max(1, Math.round(remDurS / 60));

    if (driveTurnIcon) driveTurnIcon.textContent = cur.icon;
    if (driveTurnDist) driveTurnDist.textContent = fmtNavDist(distToTurn, false);
    if (driveTurnEta) driveTurnEta.textContent = `${fmtNavDist(remDistM, false)} · ${remMins} min`;
    if (driveTurnInstr) driveTurnInstr.textContent = cur.instr;
    if (driveTurnNext) driveTurnNext.textContent = nxt ? `Then ${nxt.icon} ${nxt.instr}` : "Final step";
    syncNavMuteButtons();
    driveTurnBanner.style.display = "flex";
    if (driveRouteEta) driveRouteEta.style.display = "none";
  }

  function calcBearingDeg(lat1, lon1, lat2, lon2) {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    const f1 = toRad(lat1), f2 = toRad(lat2), dl = toRad(lon2 - lon1);
    const y = Math.sin(dl) * Math.cos(f2);
    const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  function syncMapGeoSources() {
    if (!driveMap || !driveMapReady) return;
    try {
      const rSrc = driveMap.getSource("pinout-route");
      if (rSrc) {
        rSrc.setData(drivePendingRouteGeo || { type: "FeatureCollection", features: [] });
      }
      const tSrc = driveMap.getSource("pinout-trail");
      if (tSrc) {
        tSrc.setData(
          driveTrailCoords.length >= 2
            ? { type: "Feature", geometry: { type: "LineString", coordinates: driveTrailCoords } }
            : { type: "FeatureCollection", features: [] }
        );
      }
      const dSrc = driveMap.getSource("pinout-dest");
      if (dSrc) {
        dSrc.setData(
          drivePendingDestCoord
            ? { type: "Feature", geometry: { type: "Point", coordinates: drivePendingDestCoord } }
            : { type: "FeatureCollection", features: [] }
        );
      }
    } catch (_) {}
  }

  function updateMapCamera3D(lat, lon, immediate = false) {
    if (!driveMap) return;
    const zoom = activeNav ? 17.4 : 15.8;
    const pitch = driveMap3dMode ? (activeNav ? 58 : 50) : 0;
    const bearing = driveMap3dMode ? driveLastBearing : 0;
    const padding = driveMap3dMode
      ? { top: activeNav ? 110 : 50, bottom: 70, left: 0, right: 0 }
      : { top: 20, bottom: 20, left: 0, right: 0 };
    try {
      driveMap.easeTo({
        center: [lon, lat],
        zoom: Math.max(driveMap.getZoom(), zoom - 0.5) < zoom ? zoom : driveMap.getZoom(),
        pitch,
        bearing,
        padding,
        duration: immediate ? 250 : 550,
      });
    } catch (_) {}
  }

  function syncMapClearButton() {
    if (!driveMapClearBtn) return;
    const has = Boolean(activeNav || (driveMapDestInput && driveMapDestInput.value.trim()));
    driveMapClearBtn.style.display = has ? "inline-flex" : "none";
  }

  function stopActiveNavigation() {
    activeNav = null;
    if (document.hidden) stopDriveGpsWatch();
    drivePendingRouteGeo = null;
    drivePendingDestCoord = null;
    if (driveTurnBanner) driveTurnBanner.style.display = "none";
    if (driveRouteEta) driveRouteEta.style.display = "none";
    if (driveMapSuggestList) driveMapSuggestList.style.display = "none";
    syncMapGeoSources();
    syncMapClearButton();
    if (driveMap && driveLastCoords) {
      driveMapFollow = true;
      if (driveMapCenterBtn) driveMapCenterBtn.classList.add("active");
      updateMapCamera3D(driveLastCoords.lat, driveLastCoords.lon, false);
    }
  }

  function updateActiveTurnByTurn(lat, lon) {
    if (!activeNav || !activeNav.steps || !activeNav.steps.length) return;
    let idx = activeNav.stepIdx;
    if (idx >= activeNav.steps.length) return;

    // Advance if we reached current maneuver waypoint or are already closer to the next step
    const cur = activeNav.steps[idx];
    let distCur = haversineMeters(lat, lon, cur.lat, cur.lon);
    if (idx + 1 < activeNav.steps.length) {
      const nxt = activeNav.steps[idx + 1];
      const distNext = haversineMeters(lat, lon, nxt.lat, nxt.lon);
      if (distCur < 34 || (distNext < distCur && distCur < 120)) {
        activeNav.stepIdx = idx + 1;
        idx = activeNav.stepIdx;
        distCur = distNext;
      }
    }

    const step = activeNav.steps[idx];
    renderTurnBanner(distCur);

    // Arrival detection
    if (idx === activeNav.steps.length - 1 && distCur < 40) {
      if (!step.announcedNow) {
        step.announcedNow = true;
        speakTurnInstruction(`You have arrived at ${activeNav.destQuery || "your destination"}.`);
        showToast("🏁 Arrived at destination!", "accent", 3200);
      }
      return;
    }

    // Spoken turn-by-turn milestones: 0.5 mi (~800m), 500 ft (~165m), Now (<50m)
    if (distCur <= 50 && !step.announcedNow) {
      step.announcedNow = true;
      step.announcedNear = true;
      step.announcedHalf = true;
      speakTurnInstruction(step.instr);
    } else if (distCur <= 180 && distCur > 55 && !step.announcedNear) {
      step.announcedNear = true;
      step.announcedHalf = true;
      speakTurnInstruction(`In ${fmtNavDist(distCur, true)}, ${step.instr}`);
    } else if (distCur <= 850 && distCur > 300 && !step.announcedHalf) {
      step.announcedHalf = true;
      speakTurnInstruction(`In ${fmtNavDist(distCur, true)}, ${step.instr}`);
    }

    // Auto-reroute if drifted >120m off route polyline for >8s
    if (!activeNav.rerouting && activeNav.routeCoords && activeNav.routeCoords.length > 2) {
      let minD = Infinity;
      const stride = Math.max(1, Math.floor(activeNav.routeCoords.length / 80));
      for (let i = 0; i < activeNav.routeCoords.length; i += stride) {
        const pt = activeNav.routeCoords[i];
        const d = haversineMeters(lat, lon, pt[0], pt[1]);
        if (d < minD) minD = d;
      }
      if (minD > 120) {
        if (!activeNav.offRouteSince) activeNav.offRouteSince = Date.now();
        else if (Date.now() - activeNav.offRouteSince > 8000) {
          activeNav.rerouting = true;
          activeNav.offRouteSince = 0;
          speakTurnInstruction("Rerouting");
          showToast("🔄 Rerouting…", "warn", 2200);
          buildTurnByTurnRoute(activeNav.destLat, activeNav.destLon, activeNav.destQuery, { silentIntro: true });
        }
      } else {
        activeNav.offRouteSince = 0;
      }
    }
  }

  function readNativeGpsFix() {
    try {
      if (window.PinoutNative && typeof window.PinoutNative.getLastLocation === "function") {
        const raw = window.PinoutNative.getLastLocation();
        if (raw && raw.trim().startsWith("{")) {
          const o = JSON.parse(raw);
          if (typeof o.lat === "number" && typeof o.lon === "number" && Number.isFinite(o.lat) && Number.isFinite(o.lon)) {
            return {
              lat: o.lat,
              lon: o.lon,
              speedMps: typeof o.speed === "number" && o.speed >= 0 ? o.speed : null,
              heading: typeof o.heading === "number" && o.heading >= 0 ? o.heading : null,
            };
          }
        }
      }
    } catch (_) {}
    return null;
  }

  function applyLiveGpsFix(lat, lon, speedMps = null, heading = null) {
    if (typeof lat !== "number" || typeof lon !== "number" || !Number.isFinite(lat) || !Number.isFinite(lon)) return;
    const prev = driveLastCoords;
    // Derive real driving direction from GPS bearing OR consecutive positions (>3m movement)
    if (typeof heading === "number" && Number.isFinite(heading) && heading >= 0 && (speedMps === null || speedMps > 0.8)) {
      driveLastBearing = heading;
    } else if (prev && haversineMeters(prev.lat, prev.lon, lat, lon) >= 3.0) {
      driveLastBearing = calcBearingDeg(prev.lat, prev.lon, lat, lon);
    }
    driveLastCoords = { lat, lon, speedMps, heading: driveLastBearing };
    if (driveGpsSpeed) {
      const metric = prefs.obdUnits === "metric";
      const obdMph = lastObdTelemetry && typeof lastObdTelemetry.speed_mph === "number" ? lastObdTelemetry.speed_mph : null;
      if (obdMph !== null) {
        driveGpsSpeed.textContent = metric ? `${Math.round(obdMph * 1.60934)} KM/H` : `${Math.round(obdMph)} MPH`;
      } else if (typeof speedMps === "number" && speedMps >= 0) {
        driveGpsSpeed.textContent = metric ? `${Math.round(speedMps * 3.6)} KM/H` : `${Math.round(speedMps * 2.23694)} MPH`;
      }
    }
    if (driveMap && driveGpsMarker) {
      driveGpsMarker.setLngLat([lon, lat]);
      const arrEl = document.getElementById("pinoutNavArrowEl");
      if (arrEl) {
        // In 3D heading-up mode the map rotates so chevron always points UP (0deg); in 2D north-up chevron rotates!
        arrEl.style.transform = driveMap3dMode ? "rotate(0deg)" : `rotate(${Math.round(driveLastBearing)}deg)`;
      }
      driveTrailCoords.push([lon, lat]);
      if (driveTrailCoords.length > 250) driveTrailCoords.shift();
      syncMapGeoSources();
      if (driveMapFollow || !driveMapCenteredOnRealGps) {
        driveMapCenteredOnRealGps = true;
        updateMapCamera3D(lat, lon, false);
      }
    }
    if (activeNav) updateActiveTurnByTurn(lat, lon);
  }

  window.__pinoutGpsUpdate = (lat, lon, spd, hdg) => {
    applyLiveGpsFix(lat, lon, spd >= 0 ? spd : null, hdg >= 0 ? hdg : null);
  };

  async function ensureCurrentGpsFix(timeoutMs = 7000) {
    // 1. Native Android LocationManager (instant <2ms!)
    const nat = readNativeGpsFix();
    if (nat) {
      applyLiveGpsFix(nat.lat, nat.lon, nat.speedMps, nat.heading);
      return driveLastCoords;
    }
    if (driveLastCoords) return driveLastCoords;

    // 2. Request native GPS stream + Web Geolocation concurrently
    try {
      if (window.PinoutNative && typeof window.PinoutNative.startNativeGps === "function") {
        window.PinoutNative.startNativeGps();
      }
    } catch (_) {}

    if (!navigator.geolocation) return driveLastCoords;

    const getPos = (highAcc, tMs, maxAge) =>
      new Promise((resolve) => {
        try {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              applyLiveGpsFix(
                pos.coords.latitude,
                pos.coords.longitude,
                typeof pos.coords.speed === "number" && pos.coords.speed >= 0 ? pos.coords.speed : null,
                typeof pos.coords.heading === "number" && Number.isFinite(pos.coords.heading) ? pos.coords.heading : null
              );
              resolve(driveLastCoords);
            },
            () => resolve(null),
            { enableHighAccuracy: highAcc, timeout: tMs, maximumAge: maxAge }
          );
        } catch (_) {
          resolve(null);
        }
      });

    let fix = await getPos(true, Math.min(timeoutMs, 5000), 15000);
    if (!fix && !driveLastCoords) {
      fix = await getPos(false, 4000, 60000);
    }
    return driveLastCoords || fix || readNativeGpsFix();
  }

  async function buildTurnByTurnRoute(dLat, dLon, label, opts = {}) {
    if (!driveMap || typeof window.maplibregl === "undefined") return;
    drivePendingDestCoord = [dLon, dLat];
    syncMapGeoSources();

    const origin = await ensureCurrentGpsFix(7000);
    if (!origin) {
      try { driveMap.flyTo({ center: [dLon, dLat], zoom: 14, pitch: 0, bearing: 0 }); } catch (_) {}
      if (driveRouteEta) {
        driveRouteEta.style.display = "inline-block";
        driveRouteEta.textContent = "📍 Waiting for GPS fix…";
      }
      showToast("📍 Enable Location / GPS to route from your current position", "warn", 3200);
      return;
    }
    const oLat = origin.lat;
    const oLon = origin.lon;

    try {
      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${oLon},${oLat};${dLon},${dLat}?overview=full&geometries=geojson&steps=true`;
      const rr = await fetch(osrmUrl);
      const rd = await rr.json();
      const route = rd && rd.routes && rd.routes[0];
      if (!route || !route.geometry || !Array.isArray(route.geometry.coordinates)) {
        try { driveMap.flyTo({ center: [dLon, dLat], zoom: 14 }); } catch (_) {}
        if (driveRouteEta) {
          driveRouteEta.style.display = "inline-block";
          driveRouteEta.textContent = `📍 ${label}`;
        }
        return;
      }

      const lonlats = route.geometry.coordinates;
      const latlngs = lonlats.map(([x, y]) => [y, x]);
      drivePendingRouteGeo = { type: "Feature", geometry: { type: "LineString", coordinates: lonlats } };
      syncMapGeoSources();

      // Orient initial 3D camera straight down the first road segment so the route sweeps UP ahead!
      if (lonlats.length >= 2) {
        const p0 = lonlats[0], p1 = lonlats[Math.min(3, lonlats.length - 1)];
        driveLastBearing = calcBearingDeg(p0[1], p0[0], p1[1], p1[0]);
      }

      const rawSteps = (route.legs && route.legs[0] && Array.isArray(route.legs[0].steps)) ? route.legs[0].steps : [];
      const steps = rawSteps.map((s) => formatOsrmStep(s, label));
      const startIdx = steps.length > 1 && steps[0].distM < 45 ? 1 : 0;

      activeNav = {
        destQuery: label,
        destLat: dLat,
        destLon: dLon,
        steps,
        stepIdx: startIdx,
        routeCoords: latlngs,
        totalDistM: route.distance || 0,
        totalDurS: route.duration || 0,
        offRouteSince: 0,
        rerouting: false,
      };

      renderTurnBanner();
      syncMapClearButton();
      driveMapFollow = true;
      if (driveMapCenterBtn) driveMapCenterBtn.classList.add("active");
      updateMapCamera3D(oLat, oLon, false);

      if (!opts.silentIntro && steps[startIdx]) {
        const s0 = steps[startIdx];
        const mins = Math.max(1, Math.round((route.duration || 0) / 60));
        speakTurnInstruction(`Starting navigation to ${label}. ${mins} minutes. In ${fmtNavDist(s0.distM, true)}, ${s0.instr}.`);
      }
      setTimeout(() => { try { driveMap.resize(); } catch (_) {} }, 80);
    } catch (_) {
      try { driveMap.flyTo({ center: [dLon, dLat], zoom: 14 }); } catch (_) {}
    }
  }

  function initDriveMap() {
    if (driveMap || !driveMapEl || typeof window.maplibregl === "undefined") return;
    if (!driveLastCoords) {
      const nat = readNativeGpsFix();
      if (nat) driveLastCoords = nat;
    }
    const hasRealGps = Boolean(driveLastCoords);
    driveMapCenteredOnRealGps = hasRealGps;
    const startLat = hasRealGps ? driveLastCoords.lat : 39.8283;
    const startLon = hasRealGps ? driveLastCoords.lon : -98.5795;

    driveMap = new window.maplibregl.Map({
      container: driveMapEl,
      style: "https://tiles.openfreemap.org/styles/dark",
      center: [startLon, startLat],
      zoom: hasRealGps ? 15.8 : 4,
      pitch: (hasRealGps && driveMap3dMode) ? 50 : 0,
      bearing: (hasRealGps && driveMap3dMode) ? driveLastBearing : 0,
      attributionControl: true,
    });

    const arrowEl = document.createElement("div");
    arrowEl.id = "pinoutNavArrowEl";
    arrowEl.className = "pinout-nav-arrow";
    driveGpsMarker = new window.maplibregl.Marker({ element: arrowEl, anchor: "center" })
      .setLngLat([startLon, startLat])
      .addTo(driveMap);

    driveMap.on("load", () => {
      driveMapReady = true;
      driveMap.addSource("pinout-trail", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      driveMap.addLayer({
        id: "pinout-trail-line",
        type: "line",
        source: "pinout-trail",
        paint: { "line-color": "#38bdf8", "line-width": 3, "line-opacity": 0.45 },
      });
      driveMap.addSource("pinout-route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      driveMap.addLayer({
        id: "pinout-route-casing",
        type: "line",
        source: "pinout-route",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#1d4ed8", "line-width": 11, "line-opacity": 0.92 },
      });
      driveMap.addLayer({
        id: "pinout-route-line",
        type: "line",
        source: "pinout-route",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#4285f4", "line-width": 6.5, "line-opacity": 0.98 },
      });
      driveMap.addSource("pinout-dest", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      driveMap.addLayer({
        id: "pinout-dest-dot",
        type: "circle",
        source: "pinout-dest",
        paint: { "circle-radius": 9, "circle-color": "#fb923c", "circle-stroke-width": 3, "circle-stroke-color": "#ffffff" },
      });
      syncMapGeoSources();
    });

    driveMap.on("dragstart", () => {
      driveMapFollow = false;
      if (driveMapCenterBtn) driveMapCenterBtn.classList.remove("active");
    });
  }

  function startDriveGpsWatch() {
    if (document.hidden && !activeNav) return;
    try {
      if (window.PinoutNative && typeof window.PinoutNative.startNativeGps === "function") {
        window.PinoutNative.startNativeGps();
      }
      const nat = readNativeGpsFix();
      if (nat) applyLiveGpsFix(nat.lat, nat.lon, nat.speedMps, nat.heading);
    } catch (_) {}
    if (driveGpsWatchId !== null || !navigator.geolocation) return;
    try {
      driveGpsWatchId = navigator.geolocation.watchPosition(
        (pos) => {
          applyLiveGpsFix(
            pos.coords.latitude,
            pos.coords.longitude,
            typeof pos.coords.speed === "number" && pos.coords.speed >= 0 ? pos.coords.speed : null,
            typeof pos.coords.heading === "number" && Number.isFinite(pos.coords.heading) ? pos.coords.heading : null
          );
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
      );
    } catch (_) {}
  }

  function stopDriveGpsWatch() {
    try {
      if (window.PinoutNative && typeof window.PinoutNative.stopNativeGps === "function") {
        window.PinoutNative.stopNativeGps();
      }
    } catch (_) {}
    if (driveGpsWatchId !== null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(driveGpsWatchId); } catch (_) {}
      driveGpsWatchId = null;
    }
  }

  function launchGoogleMapsNavigation(dest) {
    const q = (dest || driveLastDestQuery || (driveMapDestInput ? driveMapDestInput.value : "") || "").trim();
    if (!q) {
      showToast("🧭 Enter or speak a destination first", "warn", 2200);
      return;
    }
    driveLastDestQuery = q;
    if (window.PinoutNative && typeof window.PinoutNative.launchGoogleMaps === "function") {
      window.PinoutNative.launchGoogleMaps(q);
      showToast(`🧭 Launching Google Maps → ${q}`, "accent", 2400);
    } else {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}&travelmode=driving`;
      window.open(url, "_blank", "noopener");
      showToast(`🧭 Google Maps → ${q}`, "accent", 2400);
    }
  }

  async function plotCockpitDestination(dest, opts = {}) {
    const q = (dest || "").trim();
    if (!q) return;
    driveLastDestQuery = q;
    if (driveMapDestInput) driveMapDestInput.value = q;
    if (opts.openMapView) {
      if (!document.body.classList.contains("drive-mode") && driveViewBtn) driveViewBtn.click();
      setDriveDeckView("map");
    }
    initDriveMap();
    startDriveGpsWatch();
    if (driveRouteEta && !activeNav) {
      driveRouteEta.style.display = "inline-block";
      driveRouteEta.textContent = "📡 Acquiring GPS…";
    }
    await ensureCurrentGpsFix(6000);
    if (driveRouteEta && !activeNav) {
      driveRouteEta.textContent = "🔎 Finding route…";
    }
    try {
      let dLat = null, dLon = null, bestName = q;
      const origin = driveLastCoords || readNativeGpsFix();
      try {
        let pUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1`;
        if (origin) pUrl += `&lat=${origin.lat.toFixed(5)}&lon=${origin.lon.toFixed(5)}`;
        const pr = await fetch(pUrl);
        const pd = await pr.json();
        const f0 = pd && Array.isArray(pd.features) && pd.features[0];
        if (f0 && f0.geometry && Array.isArray(f0.geometry.coordinates)) {
          dLon = f0.geometry.coordinates[0];
          dLat = f0.geometry.coordinates[1];
          bestName = (f0.properties && f0.properties.name) || q;
        }
      } catch (_) {}
      if (dLat === null || dLon === null) {
        let url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
        if (origin) {
          const d = 0.6;
          url += `&viewbox=${origin.lon - d},${origin.lat + d},${origin.lon + d},${origin.lat - d}`;
        }
        const r = await fetch(url, { headers: { Accept: "application/json" } });
        const hits = await r.json();
        if (Array.isArray(hits) && hits.length) {
          dLat = parseFloat(hits[0].lat);
          dLon = parseFloat(hits[0].lon);
        }
      }
      if (dLat === null || dLon === null) {
        if (driveRouteEta) driveRouteEta.textContent = `📍 ${q} (tap G-Maps)`;
        if (opts.launchGmaps) launchGoogleMapsNavigation(q);
        return;
      }
      await buildTurnByTurnRoute(dLat, dLon, bestName);
      if (opts.launchGmaps) launchGoogleMapsNavigation(q);
    } catch (_) {
      if (driveRouteEta) driveRouteEta.textContent = `📍 ${q}`;
      if (opts.launchGmaps) launchGoogleMapsNavigation(q);
    }
  }

  function setDriveDeckView(view) {
    if (!DRIVE_DECK_ORDER.includes(view)) view = "dials";
    driveDeckStyle = view;
    localStorage.setItem("mv_drive_deck_style", driveDeckStyle);
    renderDriveGaugeDeck(lastObdTelemetry);
  }

  function stepDriveDeck(delta) {
    const idx = Math.max(0, DRIVE_DECK_ORDER.indexOf(driveDeckStyle));
    const next = DRIVE_DECK_ORDER[(idx + delta + DRIVE_DECK_ORDER.length) % DRIVE_DECK_ORDER.length];
    haptic(10);
    setDriveDeckView(next);
  }

  if (driveViewBtn) {
    driveViewBtn.addEventListener("click", () => {
      const on = document.body.classList.toggle("drive-mode");
      driveViewBtn.classList.toggle("active", on);
      driveViewBtn.textContent = on ? "💬" : "🚘";
      driveViewBtn.title = on ? "Back to Chat View" : "Driving Focus Mode";
      haptic(15);
      if (on) {
        renderDriveGaugeDeck(lastObdTelemetry);
      } else {
        stopDriveGpsWatch();
      }
      showToast(on ? "🚘 Cockpit Drive Mode" : "💬 Full Chat View", "accent", 1800);
    });
  }
  [driveTabDials, driveTabMap, driveTabTiles].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      haptic(10);
      setDriveDeckView(btn.getAttribute("data-deck") || "dials");
    });
  });
  if (driveSwipeDots) {
    driveSwipeDots.addEventListener("click", (e) => {
      const dot = e.target.closest(".ds-dot");
      if (dot) {
        haptic(8);
        setDriveDeckView(dot.getAttribute("data-deck") || "dials");
      } else {
        stepDriveDeck(1);
      }
    });
  }
  // Swipe left / right anywhere on Cockpit Deck (while keeping Leaflet map panning smooth!)
  if (driveGaugeDeck) {
    let swX = 0, swY = 0, swActive = false;
    driveGaugeDeck.addEventListener("touchstart", (e) => {
      if (driveDeckEditing) { swActive = false; return; }
      if (!e.touches || e.touches.length !== 1) return;
      // Don't hijack drag panning inside the Leaflet map canvas itself
      if (e.target && e.target.closest && e.target.closest("#driveMapEl")) {
        swActive = false;
        return;
      }
      swX = e.touches[0].clientX;
      swY = e.touches[0].clientY;
      swActive = true;
    }, { passive: true });
    driveGaugeDeck.addEventListener("touchend", (e) => {
      if (!swActive || !e.changedTouches || !e.changedTouches.length) return;
      swActive = false;
      const dx = e.changedTouches[0].clientX - swX;
      const dy = e.changedTouches[0].clientY - swY;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        stepDriveDeck(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }
  if (driveNavMuteBtn) driveNavMuteBtn.addEventListener("click", toggleNavVoiceMute);
  if (driveMapVoiceMuteBtn) driveMapVoiceMuteBtn.addEventListener("click", toggleNavVoiceMute);
  if (driveNavEndBtn) {
    driveNavEndBtn.addEventListener("click", () => {
      haptic(12);
      stopActiveNavigation();
      showToast("Navigation ended", "accent", 1600);
    });
  }
  async function fetchMapSuggestions(query) {
    if (!driveMapSuggestList) return;
    const q = (query || "").trim();
    if (q.length < 2) {
      driveMapSuggestList.style.display = "none";
      return;
    }
    try {
      const origin = driveLastCoords || readNativeGpsFix();
      let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5`;
      if (origin) url += `&lat=${origin.lat.toFixed(5)}&lon=${origin.lon.toFixed(5)}`;
      const r = await fetch(url);
      const d = await r.json();
      const feats = Array.isArray(d.features) ? d.features : [];
      if (!feats.length) {
        driveMapSuggestList.style.display = "none";
        return;
      }
      driveMapSuggestList.innerHTML = "";
      for (const f of feats) {
        const p = f.properties || {};
        const coords = f.geometry && Array.isArray(f.geometry.coordinates) ? f.geometry.coordinates : null;
        if (!coords || coords.length < 2) continue;
        const lon = coords[0], lat = coords[1];
        const name = p.name || [p.housenumber, p.street].filter(Boolean).join(" ") || p.city || q;
        const sub = [[p.housenumber, p.street].filter(Boolean).join(" "), p.city, p.state].filter(Boolean).join(", ");
        const distTxt = origin ? fmtNavDist(haversineMeters(origin.lat, origin.lon, lat, lon), false) : "";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "drive-map-suggest-item";
        btn.innerHTML =
          `<div class="dms-main"><div class="dms-name">${escapeHtml(name)}</div>` +
          `<div class="dms-sub">${escapeHtml(sub || p.country || "")}</div></div>` +
          (distTxt ? `<span class="dms-dist">${escapeHtml(distTxt)}</span>` : "");
        btn.addEventListener("click", () => {
          driveMapSuggestList.style.display = "none";
          const label = sub ? `${name} (${sub.split(",")[0]})` : name;
          driveLastDestQuery = label;
          if (driveMapDestInput) driveMapDestInput.value = name;
          syncMapClearButton();
          haptic(10);
          buildTurnByTurnRoute(lat, lon, name);
        });
        driveMapSuggestList.appendChild(btn);
      }
      driveMapSuggestList.style.display = driveMapSuggestList.children.length ? "block" : "none";
    } catch (_) {}
  }

  if (driveMapPitchBtn) {
    const syncPitchBtn = () => {
      driveMapPitchBtn.textContent = driveMap3dMode ? "3D" : "2D";
      driveMapPitchBtn.classList.toggle("active", driveMap3dMode);
    };
    syncPitchBtn();
    driveMapPitchBtn.addEventListener("click", () => {
      driveMap3dMode = !driveMap3dMode;
      localStorage.setItem("mv_map_3d", driveMap3dMode ? "1" : "0");
      syncPitchBtn();
      haptic(10);
      if (driveMap && driveLastCoords) updateMapCamera3D(driveLastCoords.lat, driveLastCoords.lon, false);
      showToast(driveMap3dMode ? "🧭 3D Heading-Up Driving View" : "🗺️ 2D North-Up View", "accent", 1600);
    });
  }
  if (driveMapDestInput) {
    driveMapDestInput.addEventListener("input", () => {
      syncMapClearButton();
      clearTimeout(driveSuggestTimer);
      const val = driveMapDestInput.value.trim();
      if (val.length < 2) {
        if (driveMapSuggestList) driveMapSuggestList.style.display = "none";
        return;
      }
      driveSuggestTimer = setTimeout(() => fetchMapSuggestions(val), 220);
    });
  }
  if (driveMapClearBtn) {
    driveMapClearBtn.addEventListener("click", () => {
      haptic(10);
      if (driveMapDestInput) driveMapDestInput.value = "";
      if (driveMapSuggestList) driveMapSuggestList.style.display = "none";
      if (activeNav) {
        stopActiveNavigation();
        showToast("Navigation cancelled", "accent", 1600);
      } else {
        syncMapClearButton();
      }
    });
  }
  if (driveMapCenterBtn) {
    driveMapCenterBtn.addEventListener("click", () => {
      driveMapFollow = true;
      driveMapCenterBtn.classList.add("active");
      if (driveMap && driveLastCoords) {
        updateMapCamera3D(driveLastCoords.lat, driveLastCoords.lon, false);
      }
      haptic(8);
    });
  }
  if (driveMapSearchForm) {
    driveMapSearchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (driveMapSuggestList) driveMapSuggestList.style.display = "none";
      const q = driveMapDestInput ? driveMapDestInput.value.trim() : "";
      if (q) plotCockpitDestination(q, { openMapView: false, launchGmaps: false });
    });
  }
  if (driveMapGmapsBtn) {
    driveMapGmapsBtn.addEventListener("click", () => {
      haptic(12);
      launchGoogleMapsNavigation();
    });
  }
  if (driveDeckChartsBtn) {
    driveDeckChartsBtn.addEventListener("click", () => {
      haptic(10);
      openObdModal();
    });
  }
  if (driveStandbyNote) {
    driveStandbyNote.addEventListener("click", () => {
      if (obdBtn) obdBtn.click();
    });
  }

  // --- v34: PinOut Stat Reference Catalog, Editable/Reorderable Gauges & Check Engine Code Library ---
  const DEFAULT_COCKPIT_GAUGES = ["rpm", "coolant", "volts", "load"];
  let cockpitGauges = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mv_cockpit_gauges") || "null");
      if (Array.isArray(saved) && saved.length >= 1) return saved.slice(0, 12);
    } catch (_) {}
    return [...DEFAULT_COCKPIT_GAUGES];
  })();
  let driveDeckEditing = false;
  let activePidInfoId = null;
  let libPrefix = "";
  let libSearchTimer = null;

  const COCKPIT_GAUGE_CATALOG = {
    rpm: {
      id: "rpm", pidKey: "rpm", code: "010C", title: "Engine RPM", label: "RPM", color: "#a78bfa",
      tooltip: "Engine speed — crankshaft revolutions per minute",
      description: "How fast the crankshaft is rotating. A direct, real-time measurement with no ECU calculation involved.",
      idealRange: "Varies continuously with driving (typically 600–1,000 RPM warm idle; 1,500–3,000 cruise)",
      diag: "An idle RPM noticeably outside a vehicle's normal range — too high, too low, or hunting/surging rather than steady — commonly points to an idle-control, vacuum-leak, or accessory-load issue rather than the RPM sensor itself.",
      build(data, metric) {
        const lim = prefs.shiftRpm || 5500;
        const v = typeof data.rpm === "number" ? data.rpm : undefined;
        return { value: v, disp: v !== undefined ? `${Math.round(v)}` : "—", unit: "", min: 0, max: 7000, redline: lim, warn: v !== undefined && v >= lim * 0.88, crit: v !== undefined && v >= lim };
      },
    },
    coolant: {
      id: "coolant", pidKey: "coolant_f", code: "0105", title: "Engine Coolant Temp (ECT)", label: "Coolant", color: "#38bdf8",
      tooltip: "Primary engine temperature reading",
      description: "The single most-referenced temperature sensor for engine health — used by the ECU for cold-start enrichment, cooling fan control, and closed-loop fuel control readiness.",
      idealRange: "195–220°F (90–105°C) at normal operating temperature",
      diag: "Running consistently below normal operating range commonly points to a stuck-open thermostat (triggers P0128 and hurts fuel economy). Running above normal range warns of overheating — low coolant, failing water pump, stuck-closed thermostat, or cooling fan fault.",
      build(data, metric) {
        const fToC = (f) => (f - 32) * 5 / 9;
        const crit = metric ? fToC(prefs.coolantAlertF || 230) : (prefs.coolantAlertF || 230);
        const v = typeof data.coolant_f === "number" ? (metric ? fToC(data.coolant_f) : data.coolant_f) : undefined;
        const u = metric ? "°C" : "°F";
        return { value: v, disp: v !== undefined ? `${Math.round(v)}${u}` : "—", unit: u, min: metric ? 40 : 100, max: metric ? 125 : 260, redline: crit, warn: v !== undefined && v >= crit - (metric ? 8 : 15), crit: v !== undefined && v >= crit };
      },
    },
    volts: {
      id: "volts", pidKey: "voltage_v", code: "ATRV", title: "Battery / Charging Voltage", label: "Voltage", color: "#eab308",
      tooltip: "Control module & alternator charging system voltage",
      description: "The voltage the ECU and OBD port see on system power — effectively the alternator's charging output while the engine is running, or resting battery voltage with key-on engine-off.",
      idealRange: "13.5–14.7V engine running · 12.4–12.7V key-on engine-off",
      diag: "Below ~13.0V while running commonly points to a failing alternator, poor ground/cable connection, or slipping serpentine belt. Above ~15.0V commonly indicates a faulty voltage regulator overcharging the battery.",
      build(data) {
        const v = typeof data.voltage_v === "number" ? data.voltage_v : undefined;
        const running = typeof data.rpm === "number" && data.rpm > 500;
        const critV = prefs.voltAlertV || 12.0;
        return { value: v, disp: v !== undefined ? `${v.toFixed(1)}V` : "—", unit: "V", min: 11.0, max: 15.5, redline: 14.9, warn: v !== undefined && ((running && v < critV + 0.6) || v < 11.9), crit: v !== undefined && ((running && v < critV) || v > 15.1) };
      },
    },
    load: {
      id: "load", pidKey: "load_pct", code: "0104", title: "Calculated Engine Load", label: "Load", color: "#22c55e",
      tooltip: "How hard the engine is working as a % of maximum airflow",
      description: "A normalized 0–100% measure of how much air the engine is ingesting relative to its theoretical maximum at current RPM and atmospheric conditions — already compensated for altitude and temperature.",
      idealRange: "15–40% at steady light cruise · 80–100% under hard acceleration",
      diag: "Useful primarily as context for other readings — for example, a lean fuel trim at idle means something very different than a lean trim at 80% highway load.",
      build(data) {
        const v = typeof data.load_pct === "number" ? data.load_pct : undefined;
        return { value: v, disp: v !== undefined ? `${Math.round(v)}%` : "—", unit: "%", min: 0, max: 100, redline: 90, warn: false, crit: false };
      },
    },
    speed: {
      id: "speed", pidKey: "speed_mph", code: "010D", title: "Vehicle Speed (VSS)", label: "Speed", color: "#06b6d4",
      tooltip: "Vehicle road speed from transmission / wheel speed sensors",
      description: "Road speed as reported directly by the vehicle's speed sensor (transmission output shaft or ABS wheel-speed sensors).",
      idealRange: "Varies with driving speed",
      diag: "Helpful context for interpreting fuel trims, transmission shift behavior, and MAF/MPG calculations. Compare against GPS speed to check for oversized tires or speedometer calibration error.",
      build(data, metric) {
        const v = typeof data.speed_mph === "number" ? (metric ? data.speed_mph * 1.60934 : data.speed_mph) : undefined;
        const u = metric ? " km/h" : " mph";
        return { value: v, disp: v !== undefined ? `${Math.round(v)}${metric ? "" : ""}` : "—", unit: metric ? "k" : "m", min: 0, max: metric ? 220 : 140, redline: metric ? 180 : 110, warn: false, crit: false };
      },
    },
    boost: {
      id: "boost", pidKey: "map_kpa", code: "010B", title: "Turbo / Supercharger Boost", label: "Boost", color: "#f97316",
      tooltip: "Intake boost pressure above barometric pressure",
      description: "Gauge pressure inside the intake manifold relative to ambient barometric pressure (MAP minus Baro). Positive values indicate boost; negative values indicate manifold vacuum.",
      idealRange: "Vacuum (-7 to -10 psi) at idle · Factory target boost under wide-open throttle",
      diag: "Boost falling short of factory target under load commonly points to a charge-pipe/intercooler leak, sticking wastegate, failing boost control solenoid, or worn turbocharger.",
      build(data, metric) {
        const v = typeof data.boost_psi === "number" ? (metric ? data.boost_psi * 0.06895 : data.boost_psi) : undefined;
        const u = metric ? "bar" : "psi";
        return { value: v, disp: v !== undefined ? `${v >= 0 ? "+" : ""}${v.toFixed(1)}${u}` : "—", unit: u, min: metric ? -1.0 : -15, max: metric ? 2.0 : 30, redline: metric ? 1.6 : 24, warn: false, crit: false };
      },
    },
    map: {
      id: "map", pidKey: "map_kpa", code: "010B", title: "Manifold Absolute Pressure (MAP)", label: "MAP", color: "#fb923c",
      tooltip: "Absolute pressure inside the intake manifold (vacuum/boost)",
      description: "Absolute pressure inside the intake manifold, used by the ECU on speed-density and hybrid systems to calculate air mass entering the cylinders.",
      idealRange: "20–35 kPa at warm idle (NA, sea level) · ~100 kPa at WOT (higher if boosted)",
      diag: "Idle MAP noticeably higher than 35–40 kPa (low vacuum) commonly points to a vacuum leak, leaking intake gasket, clogged exhaust, or cam/valve timing issue.",
      build(data) {
        const v = typeof data.map_kpa === "number" ? data.map_kpa : undefined;
        return { value: v, disp: v !== undefined ? `${Math.round(v)}kPa` : "—", unit: "kPa", min: 15, max: 255, redline: 220, warn: false, crit: false };
      },
    },
    throttle: {
      id: "throttle", pidKey: "throttle_pct", code: "0111", title: "Throttle Position (TPS)", label: "Throttle", color: "#14b8a6",
      tooltip: "How far the throttle plate is open (%)",
      description: "Directly reflects driver accelerator input (or idle/cruise control commands on drive-by-wire systems) from closed throttle to wide-open throttle.",
      idealRange: "Varies continuously with pedal input (~10–20% closed idle, 80–100% WOT)",
      diag: "A throttle reading that sticks, fails to return smoothly to its low idle floor, or jumps erratically points toward a dirty throttle body or failing TPS sensor.",
      build(data) {
        const v = typeof data.throttle_pct === "number" ? data.throttle_pct : undefined;
        return { value: v, disp: v !== undefined ? `${Math.round(v)}%` : "—", unit: "%", min: 0, max: 100, redline: 95, warn: false, crit: false };
      },
    },
    maf: {
      id: "maf", pidKey: "maf_gps", code: "0110", title: "Mass Air Flow (MAF)", label: "MAF", color: "#60a5fa",
      tooltip: "Directly-measured intake air mass (grams/second)",
      description: "A hot-wire or hot-film sensor directly measuring the mass of air entering the engine in grams per second, feeding the ECU's base fuel calculation and PinoutAI's MPG estimator.",
      idealRange: "Roughly 1 g/s per liter of engine displacement at warm idle (e.g. ~4–6 g/s on a 4.6L V8)",
      diag: "Unrealistically low MAF for the RPM/throttle commonly points to a dirty/failing MAF sensor or an unmetered air leak downstream of the MAF (intake boot crack).",
      build(data) {
        const v = typeof data.maf_gps === "number" ? data.maf_gps : undefined;
        return { value: v, disp: v !== undefined ? `${v.toFixed(1)}g/s` : "—", unit: "g/s", min: 0, max: 200, redline: 175, warn: false, crit: false };
      },
    },
    est_mpg: {
      id: "est_mpg", pidKey: "maf_gps", code: "CALC", title: "Instant Fuel Economy", label: "Est MPG", color: "#34d399",
      tooltip: "Live fuel economy from ECU fuel rate (015E), MAF (0110), or MAP speed-density (010B)",
      description: "Real-time fuel economy fed directly from ECU Engine Fuel Rate (PID 015E) when supported, or computed from Mass Air Flow (MAF) / Speed-Density MAP + RPM + IAT + fuel trims.",
      idealRange: "Higher is better — red on left (0–14 mpg), amber middle (15–24), green right (25–40+)",
      diag: "A sudden sustained drop in highway MPG alongside low coolant temp or high positive fuel trims can signal a stuck-open thermostat, dragging brake, or air/fuel fault.",
      build(data, metric) {
        const res = computeLiveMpg(data);
        const raw = res && typeof res.mpg === "number" ? res.mpg : undefined;
        let v;
        let disp = "—";
        if (raw !== undefined) {
          if (metric) {
            v = raw > 0.5 ? Math.min(35, 235.215 / raw) : 35;
            disp = raw <= 0.1 ? "Idle" : raw >= 95 ? "0.0" : v.toFixed(1);
          } else {
            v = raw;
            disp = raw >= 95 ? "99+" : raw.toFixed(1);
          }
        }
        return { value: v, disp, unit: "", min: 0, max: metric ? 25 : 50, redline: undefined, warn: raw !== undefined && raw < 15, crit: raw !== undefined && raw < 8 };
      },
    },
    fuel_gph: {
      id: "fuel_gph", pidKey: "maf_gps", code: "CALC", title: "Fuel Burn Rate", label: "Fuel GPH", color: "#a3e635",
      tooltip: "Instantaneous fuel consumption in gallons/hour",
      description: "Estimated fuel flow rate in gallons per hour derived from intake air mass assuming stoichiometric combustion.",
      idealRange: "Typically 0.3–0.8 gal/hr at warm idle depending on engine size",
      diag: "Unusually high idle burn rate can highlight high engine load (A/C, alternator drag, transmission drag) or cold-enrichment because the engine never warmed up.",
      build(data) {
        const v = typeof data.fuel_gph === "number" ? data.fuel_gph : undefined;
        return { value: v, disp: v !== undefined ? `${v.toFixed(2)}` : "—", unit: "gph", min: 0, max: 12, redline: 10, warn: false, crit: false };
      },
    },
    iat: {
      id: "iat", pidKey: "iat_f", code: "010F", title: "Intake Air Temp (IAT)", label: "IAT", color: "#38bdf8",
      tooltip: "Air temperature entering the engine intake",
      description: "Measures incoming air temperature so the ECU can adjust fuel for air density (cold air is denser and requires more fuel than hot air).",
      idealRange: "Tracks ambient temp while moving; rises above ambient at idle (heat soak)",
      diag: "A reading frozen at one extreme (e.g. -40°F or 250°F) or never moving with ambient/underhood heat commonly points to an open/shorted IAT sensor or connector.",
      build(data, metric) {
        const fToC = (f) => (f - 32) * 5 / 9;
        const v = typeof data.iat_f === "number" ? (metric ? fToC(data.iat_f) : data.iat_f) : undefined;
        const u = metric ? "°C" : "°F";
        return { value: v, disp: v !== undefined ? `${Math.round(v)}${u}` : "—", unit: u, min: metric ? -10 : 10, max: metric ? 80 : 180, redline: metric ? 65 : 150, warn: false, crit: false };
      },
    },
    stft_b1: {
      id: "stft_b1", pidKey: "stft_b1_pct", code: "0106", title: "Short-Term Fuel Trim B1", label: "STFT B1", color: "#c084fc",
      tooltip: "Fast moment-to-moment closed-loop fuel correction (Bank 1)",
      description: "The ECU's fast, real-time injector pulse-width correction based on upstream O2 sensor feedback. Expected to oscillate continuously around 0% in closed loop.",
      idealRange: "-10% to +10%, oscillating actively around 0%",
      diag: "Sustained positive trim > +10% points to a lean condition (vacuum leak, weak fuel pump, clogged injector, dirty MAF). Sustained negative trim < -10% points to a rich condition (leaking injector, high fuel pressure).",
      build(data) {
        const v = typeof data.stft_b1_pct === "number" ? data.stft_b1_pct : undefined;
        return { value: v, disp: v !== undefined ? `${v >= 0 ? "+" : ""}${v.toFixed(1)}%` : "—", unit: "%", min: -25, max: 25, redline: 15, warn: v !== undefined && Math.abs(v) >= 10, crit: v !== undefined && Math.abs(v) >= 18 };
      },
    },
    ltft_b1: {
      id: "ltft_b1", pidKey: "ltft_b1_pct", code: "0107", title: "Long-Term Fuel Trim B1", label: "LTFT B1", color: "#e879f9",
      tooltip: "Learned long-term fuel correction (Bank 1) — #1 diagnostic number",
      description: "The ECU's learned average of what short-term trim has been doing over time, saved across drive cycles. Unlike STFT, LTFT should remain steady once adapted.",
      idealRange: "-10% to +10% (ideally within ±5%)",
      diag: "Persistently high positive LTFT confirms an ongoing lean condition (vacuum leak if high at idle and drops at highway speed; weak fuel delivery or MAF error if high under load). Persistent negative LTFT confirms a rich condition.",
      build(data) {
        const v = typeof data.ltft_b1_pct === "number" ? data.ltft_b1_pct : undefined;
        return { value: v, disp: v !== undefined ? `${v >= 0 ? "+" : ""}${v.toFixed(1)}%` : "—", unit: "%", min: -25, max: 25, redline: 15, warn: v !== undefined && Math.abs(v) >= 10, crit: v !== undefined && Math.abs(v) >= 15 };
      },
    },
    stft_b2: {
      id: "stft_b2", pidKey: "stft_b2_pct", code: "0108", title: "Short-Term Fuel Trim B2", label: "STFT B2", color: "#a855f7",
      tooltip: "Fast closed-loop fuel correction (Bank 2 on V6/V8/I6)",
      description: "Same moment-to-moment fuel correction as Bank 1, for the second cylinder bank. Comparing Bank 1 vs Bank 2 isolates whole-engine faults from single-bank faults.",
      idealRange: "-10% to +10%, oscillating around 0%",
      diag: "Both banks drifting together points to a shared cause (intake leak, MAF, fuel pressure). Only one bank drifting points to an O2 sensor, injector, exhaust leak, or intake runner leak on that bank.",
      build(data) {
        const v = typeof data.stft_b2_pct === "number" ? data.stft_b2_pct : undefined;
        return { value: v, disp: v !== undefined ? `${v >= 0 ? "+" : ""}${v.toFixed(1)}%` : "—", unit: "%", min: -25, max: 25, redline: 15, warn: v !== undefined && Math.abs(v) >= 10, crit: v !== undefined && Math.abs(v) >= 18 };
      },
    },
    ltft_b2: {
      id: "ltft_b2", pidKey: "ltft_b2_pct", code: "0109", title: "Long-Term Fuel Trim B2", label: "LTFT B2", color: "#d946ef",
      tooltip: "Learned fuel correction (Bank 2 on V6/V8/I6)",
      description: "Learned long-term fuel trim for the second cylinder bank on V-engines and split-bank inline-6 engines.",
      idealRange: "-10% to +10%",
      diag: "Compare directly against LTFT Bank 1 — matching drift means a whole-engine cause; a large Bank 1 vs Bank 2 split points to a bank-specific injector, O2 sensor, or leak.",
      build(data) {
        const v = typeof data.ltft_b2_pct === "number" ? data.ltft_b2_pct : undefined;
        return { value: v, disp: v !== undefined ? `${v >= 0 ? "+" : ""}${v.toFixed(1)}%` : "—", unit: "%", min: -25, max: 25, redline: 15, warn: v !== undefined && Math.abs(v) >= 10, crit: v !== undefined && Math.abs(v) >= 15 };
      },
    },
    oil_temp: {
      id: "oil_temp", pidKey: "oil_temp_f", code: "015C", title: "Engine Oil Temp", label: "Oil Temp", color: "#f59e0b",
      tooltip: "Engine lubricating oil temperature (supported vehicles)",
      description: "Measures oil sump/gallery temperature directly. Oil takes longer to warm up than coolant and carries heat away from bearings, pistons, and turbos.",
      idealRange: "190–230°F (88–110°C) normal driving · up to ~250°F towing/spirited",
      diag: "Sustained temperatures above 260°F degrade oil viscosity rapidly and risk bearing wear — inspect oil level, oil cooler, and cooling system.",
      build(data, metric) {
        const fToC = (f) => (f - 32) * 5 / 9;
        const crit = metric ? fToC(prefs.oilAlertF || 260) : (prefs.oilAlertF || 260);
        const v = typeof data.oil_temp_f === "number" ? (metric ? fToC(data.oil_temp_f) : data.oil_temp_f) : undefined;
        const u = metric ? "°C" : "°F";
        return { value: v, disp: v !== undefined ? `${Math.round(v)}${u}` : "—", unit: u, min: metric ? 40 : 100, max: metric ? 150 : 300, redline: crit, warn: v !== undefined && v >= crit - (metric ? 8 : 15), crit: v !== undefined && v >= crit };
      },
    },
    fuel_rail: {
      id: "fuel_rail", pidKey: "fuel_rail_psi", code: "0123", title: "Fuel Rail Pressure", label: "Fuel PSI", color: "#fb7185",
      tooltip: "Direct-injection / high-pressure fuel rail gauge pressure",
      description: "Pressure of fuel delivered to the injectors. Too low starves injectors under load; too high causes rich running and rough idle.",
      idealRange: "Vehicle-specific (40–65 psi port injection · 500–2,500+ psi direct injection)",
      diag: "Low pressure under load commonly points to a weak lift/high-pressure pump, clogged filter, or leaking regulator, usually paired with positive (lean) fuel trims.",
      build(data) {
        const v = typeof data.fuel_rail_psi === "number" ? data.fuel_rail_psi : undefined;
        return { value: v, disp: v !== undefined ? `${Math.round(v)}` : "—", unit: "psi", min: 0, max: 3000, redline: 2700, warn: false, crit: false };
      },
    },
    cmd_lambda: {
      id: "cmd_lambda", pidKey: "cmd_lambda", code: "0144", title: "Commanded Lambda", label: "Lambda", color: "#2dd4bf",
      tooltip: "ECU's commanded air-fuel equivalence target (1.0 = stoich)",
      description: "The air-fuel mixture the ECU is targeting relative to stoichiometric (1.00 = stoich / 14.7:1 gas; <1.00 = rich; >1.00 = lean).",
      idealRange: "~0.98–1.02 at warm idle & steady cruise",
      diag: "Commanded rich (<0.90) is normal during cold start and wide-open throttle power enrichment, but unexpected during warmed-up light cruise.",
      build(data) {
        const v = typeof data.cmd_lambda === "number" ? data.cmd_lambda : undefined;
        return { value: v, disp: v !== undefined ? v.toFixed(2) : "—", unit: "λ", min: 0.7, max: 1.3, redline: 1.15, warn: false, crit: false };
      },
    },
    fuel_level: {
      id: "fuel_level", pidKey: "fuel_level_pct", code: "012F", title: "Fuel Tank Level", label: "Fuel %", color: "#4ade80",
      tooltip: "Fuel tank level as a percentage of capacity",
      description: "Fuel level reported by the tank sending unit.",
      idealRange: "0–100% (refuel before <15% to keep in-tank fuel pump cooled)",
      diag: "Erratic wild jumps while parked or steady cruising (beyond normal sloshing) can point to a worn fuel level sender resistance strip.",
      build(data) {
        const v = typeof data.fuel_level_pct === "number" ? data.fuel_level_pct : undefined;
        return { value: v, disp: v !== undefined ? `${Math.round(v)}%` : "—", unit: "%", min: 0, max: 100, redline: undefined, warn: v !== undefined && v < 15, crit: v !== undefined && v < 8 };
      },
    },
    cel_dtc: {
      id: "cel_dtc", pidKey: "mil_on", code: "0101", title: "Check Engine / DTCs", label: "CEL / DTC", color: "#ef4444",
      tooltip: "Active Check Engine Light status & stored trouble code count",
      description: "Monitors the Malfunction Indicator Lamp (MIL) and stored Diagnostic Trouble Codes. Tap to jump straight into the Check Engine Code Library to read causes & fixes.",
      idealRange: "0 active codes (MIL OFF)",
      diag: "Any stored code (P/C/B/U) means an onboard self-test failed. Tap this gauge or any code badge to open the 18,677-code library for causes and diagnosis.",
      build(data) {
        const arr = Array.isArray(data.active_dtcs) ? data.active_dtcs : [];
        const cnt = arr.length || (typeof data.dtc_count === "number" ? Math.round(data.dtc_count) : 0);
        const mil = data.mil_on === 1 || cnt > 0;
        const disp = arr.length === 1 ? arr[0] : (cnt > 0 ? `${cnt} DTC` : (data.connected ? "OK" : "—"));
        return { value: cnt, disp, unit: "", min: 0, max: 5, redline: 1, warn: false, crit: mil };
      },
    },
  };

  function saveCockpitGauges() {
    localStorage.setItem("mv_cockpit_gauges", JSON.stringify(cockpitGauges));
    // Keep Focused Polling aligned with the exact gauges currently on your Cockpit!
    const focusSet = [...new Set(cockpitGauges.map((id) => COCKPIT_GAUGE_CATALOG[id]?.pidKey).filter(Boolean))];
    if (focusSet.length) {
      obdBridgeConfig.focused_pids = focusSet;
      if (obdBridgeConfig.focused_mode) pushObdTunerConfig({ focused_pids: focusSet });
    }
  }

  function setDriveDeckEditMode(on) {
    driveDeckEditing = !!on;
    if (driveGaugeDeck) driveGaugeDeck.classList.toggle("deck-editing", driveDeckEditing);
    if (driveEditBar) driveEditBar.style.display = driveDeckEditing ? "flex" : "none";
    renderDriveGaugeDeck(lastObdTelemetry);
  }

  function moveCockpitGauge(idx, delta) {
    const ni = idx + delta;
    if (idx < 0 || ni < 0 || idx >= cockpitGauges.length || ni >= cockpitGauges.length) return;
    const tmp = cockpitGauges[idx];
    cockpitGauges[idx] = cockpitGauges[ni];
    cockpitGauges[ni] = tmp;
    saveCockpitGauges();
    haptic(10);
    renderDriveGaugeDeck(lastObdTelemetry);
  }

  function removeCockpitGauge(id) {
    if (cockpitGauges.length <= 1) {
      showToast("Keep at least 1 gauge on the cockpit", "warn", 1800);
      return;
    }
    cockpitGauges = cockpitGauges.filter((x) => x !== id);
    saveCockpitGauges();
    haptic(12);
    renderDriveGaugeDeck(lastObdTelemetry);
  }

  function openPidInfoSheet(gaugeId) {
    const meta = COCKPIT_GAUGE_CATALOG[gaugeId];
    if (!meta || !pidInfoModal) return;
    // If tapping CEL/DTC gauge when codes are active, go straight to the Check Engine Code Library!
    if (gaugeId === "cel_dtc") {
      const codes = lastObdTelemetry && Array.isArray(lastObdTelemetry.active_dtcs) ? lastObdTelemetry.active_dtcs : [];
      openDtcLibrary(codes[0] || "");
      return;
    }
    activePidInfoId = gaugeId;
    const metric = prefs.obdUnits === "metric";
    const built = meta.build(lastObdTelemetry || {}, metric);
    if (pidInfoTitle) pidInfoTitle.textContent = meta.title;
    if (pidInfoCode) pidInfoCode.textContent = `OBD PID ${meta.code}`;
    if (pidInfoLiveVal) pidInfoLiveVal.textContent = built.disp || "—";
    if (pidInfoTooltip) pidInfoTooltip.textContent = meta.tooltip;
    if (pidInfoDesc) pidInfoDesc.textContent = meta.description;
    if (pidInfoRange) pidInfoRange.textContent = meta.idealRange || "Varies with driving conditions";
    if (pidInfoDiag) pidInfoDiag.textContent = meta.diag;
    if (pidInfoRemoveBtn) {
      pidInfoRemoveBtn.style.display = cockpitGauges.includes(gaugeId) && cockpitGauges.length > 1 ? "inline-flex" : "none";
    }
    pidInfoModal.classList.add("open");
  }

  function renderAddGaugeList() {
    if (!addGaugeList) return;
    const q = (addGaugeSearch ? addGaugeSearch.value : "").trim().toLowerCase();
    const metric = prefs.obdUnits === "metric";
    const items = Object.values(COCKPIT_GAUGE_CATALOG).filter(
      (g) => !q || g.title.toLowerCase().includes(q) || g.label.toLowerCase().includes(q) || g.tooltip.toLowerCase().includes(q) || g.code.toLowerCase().includes(q)
    );
    addGaugeList.innerHTML = "";
    for (const g of items) {
      const added = cockpitGauges.includes(g.id);
      const built = g.build(lastObdTelemetry || {}, metric);
      const row = document.createElement("div");
      row.className = `add-gauge-row${added ? " added" : ""}`;
      row.innerHTML =
        `<div class="add-gauge-meta"><div class="add-gauge-name">${escapeHtml(g.title)} <span style="color:var(--muted);font-size:0.7rem;font-weight:600;">${escapeHtml(g.code)}</span></div>` +
        `<div class="add-gauge-tip">${escapeHtml(g.tooltip)}</div></div>` +
        `<div class="add-gauge-val">${escapeHtml(built.disp)}</div>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `icon-btn${added ? " obd-act-accent" : ""}`;
      btn.textContent = added ? "✓ Added" : "+ Add";
      btn.addEventListener("click", () => {
        haptic(10);
        if (cockpitGauges.includes(g.id)) {
          if (cockpitGauges.length > 1) cockpitGauges = cockpitGauges.filter((x) => x !== g.id);
        } else if (cockpitGauges.length < 12) {
          cockpitGauges.push(g.id);
        } else {
          showToast("Max 12 gauges on Cockpit", "warn", 1800);
          return;
        }
        saveCockpitGauges();
        renderAddGaugeList();
        renderDriveGaugeDeck(lastObdTelemetry);
      });
      row.appendChild(btn);
      addGaugeList.appendChild(row);
    }
  }

  function openAddGaugeModal() {
    if (!addGaugeModal) return;
    if (addGaugeSearch) addGaugeSearch.value = "";
    renderAddGaugeList();
    addGaugeModal.classList.add("open");
  }

  function renderLibActiveDtcs() {
    if (!libActiveDtcBox) return;
    if (lastObdTelemetry && !Array.isArray(lastObdTelemetry.active_dtcs) && !renderLibActiveDtcs.asked) {
      renderLibActiveDtcs.asked = true;
      fetchPhoneJson("/dtcs", 15000).then((d) => {
        if (d && d.connected) {
          lastObdTelemetry = Object.assign({}, lastObdTelemetry, { active_dtcs: d.active || [], pending_dtcs: d.pending || [] });
          renderLibActiveDtcs();
        }
        renderLibActiveDtcs.asked = false;
      });
    }
    const active = lastObdTelemetry && Array.isArray(lastObdTelemetry.active_dtcs) ? lastObdTelemetry.active_dtcs : [];
    const pending = lastObdTelemetry && Array.isArray(lastObdTelemetry.pending_dtcs) ? lastObdTelemetry.pending_dtcs : [];
    const all = [...new Set([...active, ...pending])];
    if (!all.length) {
      libActiveDtcBox.style.display = "none";
      return;
    }
    libActiveDtcBox.style.display = "flex";
    libActiveDtcBox.innerHTML = `<div class="lib-active-head">🚨 Codes Found on Your Vehicle (tap to read):</div>`;
    const wrap = document.createElement("div");
    wrap.className = "lib-active-chips";
    for (const c of all) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dtc-code-tag";
      b.style.cursor = "pointer";
      b.textContent = c;
      b.addEventListener("click", () => {
        if (libDtcSearch) libDtcSearch.value = c;
        libPrefix = "";
        syncLibPrefixBtns();
        fetchDtcLibrary(c, "");
      });
      wrap.appendChild(b);
    }
    libActiveDtcBox.appendChild(wrap);
  }

  function syncLibPrefixBtns() {
    if (!libPrefixBar) return;
    libPrefixBar.querySelectorAll(".lib-pref-btn").forEach((b) => {
      b.classList.toggle("active", (b.getAttribute("data-pref") || "") === libPrefix);
    });
  }

  async function fetchDtcLibrary(q = "", pref = "") {
    if (!libDtcList) return;
    libDtcList.innerHTML = `<div style="padding:14px;text-align:center;color:var(--muted);font-size:0.82rem;">Searching 18,677 DTC codes…</div>`;
    try {
      const r = await fetch(apiUrl(`api/obd/dtc-library?q=${encodeURIComponent(q)}&prefix=${encodeURIComponent(pref)}&limit=50`));
      const d = await r.json();
      if (librarySub && d.total_in_db) {
        librarySub.textContent = `${Number(d.total_in_db).toLocaleString()} Check Engine codes + PinOut OBD glossary`;
      }
      const items = Array.isArray(d.items) ? d.items : [];
      if (!items.length) {
        libDtcList.innerHTML = `<div style="padding:16px;text-align:center;color:var(--muted);font-size:0.82rem;">No codes matched "${escapeHtml(q)}". Try P0128, P0300, thermostat, lean, or O2.</div>`;
        return;
      }
      libDtcList.innerHTML = "";
      for (const item of items) {
        const card = document.createElement("div");
        card.className = "dtc-card";
        const makeTag = item.make ? ` · ${escapeHtml(item.make)}` : "";
        const causesHtml = item.possible_causes
          ? `<div class="dtc-card-causes"><strong>Common Causes:</strong> ${escapeHtml(item.possible_causes)}</div>`
          : "";
        card.innerHTML =
          `<div class="dtc-card-head"><span class="dtc-code-tag">${escapeHtml(item.code)}</span>` +
          `<span class="dtc-scope-tag">${escapeHtml(item.scope)}${makeTag}</span></div>` +
          `<div class="dtc-card-desc">${escapeHtml(item.description)}</div>` +
          causesHtml +
          `<div class="dtc-card-foot"><span class="dtc-scope-tag">${escapeHtml(item.system)}</span></div>`;
        const ask = document.createElement("button");
        ask.type = "button";
        ask.className = "icon-btn obd-act-accent";
        ask.style.padding = "4px 9px";
        ask.style.fontSize = "0.73rem";
        ask.textContent = `💬 Ask PinoutAI`;
        ask.addEventListener("click", () => {
          libraryModal.classList.remove("open");
          sendUserText(`Explain trouble code ${item.code} (${item.description}) on my vehicle — what are the most likely causes and how should I diagnose it?`, { fromVoice: false });
        });
        card.querySelector(".dtc-card-foot").appendChild(ask);
        libDtcList.appendChild(card);
      }
    } catch (err) {
      libDtcList.innerHTML = `<div style="padding:14px;color:#fca5a5;font-size:0.82rem;">Library search unavailable: ${escapeHtml(err.message)}</div>`;
    }
  }

  function renderStatGlossary() {
    if (!libGlossaryList) return;
    const q = (libGlossarySearch ? libGlossarySearch.value : "").trim().toLowerCase();
    const items = Object.values(COCKPIT_GAUGE_CATALOG).filter(
      (g) => !q || g.title.toLowerCase().includes(q) || g.tooltip.toLowerCase().includes(q) || g.description.toLowerCase().includes(q) || g.diag.toLowerCase().includes(q)
    );
    libGlossaryList.innerHTML = "";
    for (const g of items) {
      const card = document.createElement("div");
      card.className = "dtc-card";
      const added = cockpitGauges.includes(g.id);
      card.innerHTML =
        `<div class="dtc-card-head"><span style="font-weight:800;color:var(--accent);font-size:0.88rem;">${escapeHtml(g.title)}</span>` +
        `<span class="dtc-scope-tag">PID ${escapeHtml(g.code)}</span></div>` +
        `<div class="dtc-card-desc">${escapeHtml(g.description)}</div>` +
        `<div class="dtc-card-causes" style="color:#86efac;"><strong>Healthy Range:</strong> ${escapeHtml(g.idealRange)}</div>` +
        `<div class="dtc-card-causes"><strong>Abnormal Meaning:</strong> ${escapeHtml(g.diag)}</div>` +
        `<div class="dtc-card-foot"><span class="dtc-scope-tag">${escapeHtml(g.tooltip)}</span></div>`;
      const addB = document.createElement("button");
      addB.type = "button";
      addB.className = `icon-btn${added ? " obd-act-accent" : ""}`;
      addB.style.padding = "4px 9px";
      addB.style.fontSize = "0.72rem";
      addB.textContent = added ? "✓ On Cockpit" : "+ Add Gauge";
      addB.addEventListener("click", () => {
        if (!cockpitGauges.includes(g.id) && cockpitGauges.length < 12) {
          cockpitGauges.push(g.id);
          saveCockpitGauges();
          renderDriveGaugeDeck(lastObdTelemetry);
          renderStatGlossary();
          showToast(`Added ${g.label} to Cockpit`, "accent", 1600);
        }
      });
      card.querySelector(".dtc-card-foot").appendChild(addB);
      libGlossaryList.appendChild(card);
    }
  }

  function setLibraryTab(tab) {
    if (!libraryTabBar) return;
    libraryTabBar.querySelectorAll(".htab-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-ltab") === tab));
    if (libDtcPane) libDtcPane.style.display = tab === "dtcs" ? "flex" : "none";
    if (libGlossaryPane) libGlossaryPane.style.display = tab === "glossary" ? "flex" : "none";
    if (tab === "glossary") renderStatGlossary();
  }

  function openDtcLibrary(prefillCode = "") {
    if (!libraryModal) return;
    setLibraryTab("dtcs");
    renderLibActiveDtcs();
    libPrefix = "";
    syncLibPrefixBtns();
    if (libDtcSearch) libDtcSearch.value = prefillCode || "";
    libraryModal.classList.add("open");
    fetchDtcLibrary(prefillCode || "", "");
  }

  function openGlossaryLibrary(prefill = "") {
    if (!libraryModal) return;
    setLibraryTab("glossary");
    if (libGlossarySearch) libGlossarySearch.value = prefill || "";
    renderStatGlossary();
    libraryModal.classList.add("open");
  }

  // Wire all v34 modal buttons + global clickable .dtc-pill badges!
  if (driveLibraryBtn) driveLibraryBtn.addEventListener("click", () => { haptic(10); openDtcLibrary(""); });
  if (obdLibraryBtn) obdLibraryBtn.addEventListener("click", () => { haptic(10); openDtcLibrary(""); });
  if (driveAddGaugeBtn) driveAddGaugeBtn.addEventListener("click", () => { haptic(10); openAddGaugeModal(); });
  if (driveEditDoneBtn) driveEditDoneBtn.addEventListener("click", () => { haptic(10); setDriveDeckEditMode(false); });
  if (driveResetGaugesBtn) {
    driveResetGaugesBtn.addEventListener("click", () => {
      cockpitGauges = [...DEFAULT_COCKPIT_GAUGES];
      saveCockpitGauges();
      renderDriveGaugeDeck(lastObdTelemetry);
      showToast("↺ Reset Cockpit to default 4 gauges", "accent", 1600);
    });
  }
  if (closePidInfoBtn) closePidInfoBtn.addEventListener("click", () => pidInfoModal.classList.remove("open"));
  if (pidInfoModal) pidInfoModal.addEventListener("click", (e) => { if (e.target === pidInfoModal) pidInfoModal.classList.remove("open"); });
  if (pidInfoAskBtn) {
    pidInfoAskBtn.addEventListener("click", () => {
      const m = COCKPIT_GAUGE_CATALOG[activePidInfoId];
      pidInfoModal.classList.remove("open");
      if (m) {
        const cur = pidInfoLiveVal ? pidInfoLiveVal.textContent : "";
        sendUserText(`My ${m.title} (${m.code}) is currently reading ${cur}. Is that normal for my vehicle, and what should I watch for?`, { fromVoice: false });
      }
    });
  }
  if (pidInfoLibBtn) {
    pidInfoLibBtn.addEventListener("click", () => {
      const m = COCKPIT_GAUGE_CATALOG[activePidInfoId];
      pidInfoModal.classList.remove("open");
      openGlossaryLibrary(m ? m.label : "");
    });
  }
  if (pidInfoRemoveBtn) {
    pidInfoRemoveBtn.addEventListener("click", () => {
      if (activePidInfoId) removeCockpitGauge(activePidInfoId);
      pidInfoModal.classList.remove("open");
    });
  }
  if (closeAddGaugeBtn) closeAddGaugeBtn.addEventListener("click", () => addGaugeModal.classList.remove("open"));
  if (doneAddGaugeBtn) doneAddGaugeBtn.addEventListener("click", () => addGaugeModal.classList.remove("open"));
  if (addGaugeModal) addGaugeModal.addEventListener("click", (e) => { if (e.target === addGaugeModal) addGaugeModal.classList.remove("open"); });
  if (addGaugeSearch) addGaugeSearch.addEventListener("input", renderAddGaugeList);
  if (closeLibraryBtn) closeLibraryBtn.addEventListener("click", () => libraryModal.classList.remove("open"));
  if (libraryModal) libraryModal.addEventListener("click", (e) => { if (e.target === libraryModal) libraryModal.classList.remove("open"); });
  if (libraryTabBar) {
    libraryTabBar.addEventListener("click", (e) => {
      const b = e.target.closest(".htab-btn");
      if (b) setLibraryTab(b.getAttribute("data-ltab") || "dtcs");
    });
  }
  if (libPrefixBar) {
    libPrefixBar.addEventListener("click", (e) => {
      const b = e.target.closest(".lib-pref-btn");
      if (!b) return;
      libPrefix = b.getAttribute("data-pref") || "";
      syncLibPrefixBtns();
      fetchDtcLibrary(libDtcSearch ? libDtcSearch.value : "", libPrefix);
    });
  }
  if (libDtcSearch) {
    libDtcSearch.addEventListener("input", () => {
      clearTimeout(libSearchTimer);
      libSearchTimer = setTimeout(() => fetchDtcLibrary(libDtcSearch.value, libPrefix), 220);
    });
  }
  if (libGlossarySearch) libGlossarySearch.addEventListener("input", renderStatGlossary);

  // Global tap-any-DTC-badge -> open Check Engine Code Library straight to that code!
  document.addEventListener("click", (e) => {
    const pill = e.target && e.target.closest ? e.target.closest(".dtc-pill, [data-dtc-code]") : null;
    if (!pill) return;
    const code = (pill.getAttribute("data-dtc-code") || pill.textContent || "").trim().toUpperCase();
    if (/^[PCBU][0-9A-F]{4}$/.test(code)) {
      e.stopPropagation();
      haptic(10);
      openDtcLibrary(code);
    }
  });

  // Tap = PinOut Stat Info Sheet · Long-Hold (420ms) = Reorder & Drag Mode!
  function bindGaugeCardGestures(card, gaugeId, idx) {
    if (card._gesturesBound) {
      card.dataset.gaugeId = gaugeId;
      card.dataset.gaugeIdx = String(idx);
      return;
    }
    card._gesturesBound = true;
    card.dataset.gaugeId = gaugeId;
    card.dataset.gaugeIdx = String(idx);

    let holdTimer = null;
    let moved = false;
    let dragging = false;
    let startX = 0, startY = 0;
    let currentDropIdx = -1;

    const clearDropHighlight = () => {
      document.querySelectorAll(".gauge-drop-target").forEach((el) => el.classList.remove("gauge-drop-target"));
    };

    card.addEventListener("pointerdown", (e) => {
      if (e.target && e.target.closest && e.target.closest(".gauge-ov-btn")) return;
      moved = false;
      dragging = false;
      currentDropIdx = -1;
      startX = e.clientX;
      startY = e.clientY;
      if (driveDeckEditing) {
        dragging = true;
        card.classList.add("gauge-dragging");
        try { card.setPointerCapture(e.pointerId); } catch (_) {}
      } else {
        holdTimer = setTimeout(() => {
          holdTimer = null;
          if (!moved) {
            haptic([18, 28, 18]);
            setDriveDeckEditMode(true);
            showToast("✎ Reorder Mode — drag or tap ◀ ▶ · + Gauge", "accent", 2400);
          }
        }, 420);
      }
    });

    card.addEventListener("pointermove", (e) => {
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) {
        moved = true;
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      }
      if (dragging) {
        clearDropHighlight();
        const prevPe = card.style.pointerEvents;
        card.style.pointerEvents = "none";
        const under = document.elementFromPoint(e.clientX, e.clientY);
        card.style.pointerEvents = prevPe;
        const target = under && under.closest ? under.closest("[data-gauge-idx]") : null;
        if (target && target !== card) {
          target.classList.add("gauge-drop-target");
          currentDropIdx = parseInt(target.dataset.gaugeIdx, 10);
        } else {
          currentDropIdx = -1;
        }
      }
    });

    const finishPointer = (e, cancelled = false) => {
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
      if (dragging) {
        dragging = false;
        card.classList.remove("gauge-dragging");
        clearDropHighlight();
        try { card.releasePointerCapture(e.pointerId); } catch (_) {}
        const fromIdx = parseInt(card.dataset.gaugeIdx, 10);
        if (!cancelled && currentDropIdx >= 0 && currentDropIdx !== fromIdx && fromIdx >= 0 && fromIdx < cockpitGauges.length && currentDropIdx < cockpitGauges.length) {
          const [item] = cockpitGauges.splice(fromIdx, 1);
          cockpitGauges.splice(currentDropIdx, 0, item);
          saveCockpitGauges();
          haptic(14);
          renderDriveGaugeDeck(lastObdTelemetry);
        }
        currentDropIdx = -1;
        return;
      }
      if (!cancelled && !moved && !driveDeckEditing) {
        haptic(8);
        openPidInfoSheet(card.dataset.gaugeId);
      }
    };

    card.addEventListener("pointerup", (e) => finishPointer(e, false));
    card.addEventListener("pointercancel", (e) => finishPointer(e, true));
    card.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  function buildGaugeEditOverlay(idx, gaugeId) {
    const ov = document.createElement("div");
    ov.className = "gauge-edit-overlay";
    const mv = document.createElement("div");
    mv.className = "gauge-mv-group";
    const leftBtn = document.createElement("button");
    leftBtn.type = "button";
    leftBtn.className = "gauge-ov-btn";
    leftBtn.textContent = "◀";
    leftBtn.disabled = idx === 0;
    leftBtn.addEventListener("click", (e) => { e.stopPropagation(); moveCockpitGauge(idx, -1); });
    const rightBtn = document.createElement("button");
    rightBtn.type = "button";
    rightBtn.className = "gauge-ov-btn";
    rightBtn.textContent = "▶";
    rightBtn.disabled = idx >= cockpitGauges.length - 1;
    rightBtn.addEventListener("click", (e) => { e.stopPropagation(); moveCockpitGauge(idx, 1); });
    mv.appendChild(leftBtn);
    mv.appendChild(rightBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "gauge-ov-btn del";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", (e) => { e.stopPropagation(); removeCockpitGauge(gaugeId); });

    ov.appendChild(mv);
    ov.appendChild(delBtn);
    return ov;
  }

  let activeGarageEngineL = null;
  let garageByVin = {};
  let smoothBarMpg = null;

  function parseDisplacementL(raw) {
    if (raw === undefined || raw === null) return null;
    const m = String(raw).match(/(\d+(?:\.\d+)?)/);
    if (!m) return null;
    const v = parseFloat(m[1]);
    return Number.isFinite(v) && v >= 0.6 && v <= 10.0 ? v : null;
  }

  function computeLiveMpg(t) {
    if (!t || typeof t !== "object") return null;
    const mph = typeof t.speed_mph === "number" && Number.isFinite(t.speed_mph) ? t.speed_mph : null;
    const rpm = typeof t.rpm === "number" && Number.isFinite(t.rpm) ? t.rpm : null;
    const stft = typeof t.stft_b1_pct === "number" ? t.stft_b1_pct : 0;
    const ltft = typeof t.ltft_b1_pct === "number" ? t.ltft_b1_pct : 0;
    const trimMult = Math.max(0.75, Math.min(1.30, 1.0 + (stft + ltft) / 100.0));

    let gph = null;
    let src = "";

    // A saved fuel calibration for this VIN (kept on the user's server, fetched at start): speed-density estimate.
    const prof = fuelProfiles[t.vin || ""];
    if (prof && prof.liters && typeof t.map_kpa === "number" && rpm !== null && rpm >= 300) {
      const iatK = typeof t.iat_f === "number" ? (t.iat_f - 32) * 5 / 9 + 273.15 : 300;
      const maf = (rpm * t.map_kpa * prof.liters * (prof.ve || 0.85)) / (120 * iatK);
      gph = (maf * 3600 / (prof.constant || 6895)) * Math.max(0.05, 1 + (stft + ltft) / 100) / (prof.multiplier || 1);
      src = "PinOut";
    }
    // Tier 1: Direct ECU Engine Fuel Rate (OBD-II PID 015E, L/h)
    else if (gph === null && typeof t.fuel_rate_lph === "number" && Number.isFinite(t.fuel_rate_lph) && t.fuel_rate_lph >= 0) {
      gph = t.fuel_rate_lph / 3.78541;
      src = "ECU";
    }
    // Tier 2: Direct MAF sensor (OBD-II PID 0110, g/s)
    else if (typeof t.maf_gps === "number" && Number.isFinite(t.maf_gps) && t.maf_gps >= 0) {
      gph = t.maf_gps * trimMult * 0.08746;
      src = "MAF";
    }
    // Tier 3: Speed-Density MAP calculation (Honda & MAP-only ECUs without MAF)
    else if (typeof t.map_kpa === "number" && Number.isFinite(t.map_kpa) && rpm !== null && rpm >= 300) {
      const hasBridgeMpg = typeof t.est_mpg === "number" && Number.isFinite(t.est_mpg) && !activeGarageEngineL;
      if (hasBridgeMpg) {
        const mpgVal = (mph !== null && mph <= 2.0) ? 0.0 : Math.max(0, Math.min(99.9, t.est_mpg));
        return {
          mpg: mpgVal,
          gph: typeof t.fuel_gph === "number" ? t.fuel_gph : null,
          source: (t.mpg_source || "MAP").toUpperCase(),
          idle: mph !== null && mph <= 2.0,
          coast: mpgVal >= 95,
        };
      }
      let dispL = garageByVin[String(t.vin || "").toUpperCase()] || activeGarageEngineL;
      if (!dispL) {
        const vinU = String(t.vin || "").toUpperCase();
        if (/^(1HGES|1HGEM|2HGES|2HGEM|JHMES)/.test(vinU)) dispL = 1.668;
        else if (/^(1HGCM|1HGCP|JHMCM)/.test(vinU)) dispL = 2.354;
        else dispL = 2.0;
      }
      const iatK = typeof t.iat_f === "number" ? ((t.iat_f - 32.0) * 5.0 / 9.0 + 273.15) : 293.15;
      const ve = Math.max(0.60, Math.min(0.90, 0.58 + 0.0032 * t.map_kpa));
      const airGps = (t.map_kpa * dispL * ve * 3.4843 / iatK) * (rpm / 120.0);
      gph = airGps * trimMult * 0.08746;
      const thr = typeof t.throttle_pct === "number" ? t.throttle_pct : null;
      if (mph !== null && mph > 15.0 && rpm > 1200 && thr !== null && thr < 4.0 && t.map_kpa < 24.0) {
        gph = 0.0;
      }
      src = "MAP";
    }
    // Fallback: Bridge-computed est_mpg / fuel_gph
    else if (typeof t.est_mpg === "number" && Number.isFinite(t.est_mpg)) {
      const mpgVal = (mph !== null && mph <= 2.0) ? 0.0 : Math.max(0, Math.min(99.9, t.est_mpg));
      return {
        mpg: mpgVal,
        gph: typeof t.fuel_gph === "number" ? t.fuel_gph : null,
        source: (t.mpg_source || "OBD").toUpperCase(),
        idle: mph !== null && mph <= 2.0,
        coast: mpgVal >= 95,
      };
    }

    if (gph === null) return null;
    if (mph === null) {
      return { mpg: 0.0, gph, source: src, idle: true, coast: false };
    }
    if (mph <= 2.0) {
      return { mpg: 0.0, gph, source: src, idle: true, coast: false };
    }
    if (gph <= 0.04) {
      return { mpg: 99.9, gph: 0.0, source: src, idle: false, coast: true };
    }
    const mpg = Math.max(0.0, Math.min(99.9, mph / gph));
    return { mpg: Math.round(mpg * 10) / 10, gph: Math.round(gph * 100) / 100, source: src, idle: false, coast: mpg >= 95 };
  }

  function buildMpgBarHtml(t, live, metric, compact = false) {
    const SEGMENTS = 16;
    const MAX_MPG = 40.0; // 0 MPG = far left (red/bad), 40+ MPG = far right (green/good)
    const info = live ? computeLiveMpg(t) : null;
    let dispMpg = null;
    if (info && typeof info.mpg === "number") {
      if (info.idle || info.coast || smoothBarMpg === null) {
        smoothBarMpg = info.mpg;
      } else {
        smoothBarMpg = smoothBarMpg * 0.65 + info.mpg * 0.35;
      }
      dispMpg = smoothBarMpg;
    } else if (!live) {
      smoothBarMpg = null;
    }

    let lit = 0;
    let valText = "—";
    let valCls = "";
    let srcTag = "";
    if (info && dispMpg !== null) {
      srcTag = info.source ? `<span class="mpg-bar-src">${escapeHtml(info.source)}</span>` : "";
      if (info.idle) {
        lit = 1; // 1 red segment on far left while burning fuel at idle
        valText = metric ? "Idle · 0 km/L" : "0.0 MPG · Idle";
        valCls = "bad";
      } else if (info.coast) {
        lit = SEGMENTS;
        valText = metric ? "0.0 L/100 · Coast" : "99+ MPG · Coast";
        valCls = "good";
      } else {
        const ratio = Math.max(0, Math.min(1, dispMpg / MAX_MPG));
        lit = Math.max(1, Math.round(ratio * SEGMENTS));
        if (metric) {
          const l100 = dispMpg > 0.5 ? (235.215 / dispMpg) : 99.9;
          valText = `${l100.toFixed(1)} L/100`;
        } else {
          valText = `${dispMpg.toFixed(1)} MPG`;
        }
        valCls = dispMpg < 14 ? "bad" : dispMpg < 24 ? "mid" : "good";
      }
    } else {
      valText = live ? "Waiting…" : "Standby";
    }

    const segs = [];
    for (let i = 0; i < SEGMENTS; i++) {
      let c = "mpg-seg";
      if (i < lit) {
        if (i <= 2) c += " on-r";
        else if (i <= 5) c += " on-o";
        else if (i <= 8) c += " on-y";
        else if (i <= 11) c += " on-lg";
        else c += " on-g";
        if (i === lit - 1) c += " tip";
      }
      segs.push(`<span class="${c}"></span>`);
    }
    const titleStr = info && dispMpg !== null
      ? `Live Fuel Economy: ${valText} (${info.source || "OBD"}) — Left red = poor, Right green = great`
      : "Live MPG Bar — Left red = poor, Right green = great";
    const head = `<div class="mpg-bar-head"><span class="mpg-bar-label">⛽ ${metric ? "ECO" : "MPG"}${srcTag}</span><span class="mpg-bar-val ${valCls}">${escapeHtml(valText)}</span></div>`;
    const track = `<div class="mpg-bar-track">${segs.join("")}</div>`;
    if (compact) {
      return `<div class="mpg-eco-bar compact" title="${escapeHtml(titleStr)}">${head}${track}</div>`;
    }
    return { html: `${head}${track}`, title: titleStr };
  }

  function renderDriveGaugeDeck(t) {
    if (!driveGaugeDeck) return;
    const isDrive = document.body.classList.contains("drive-mode");
    if (!isDrive) return;

    const live = Boolean(obdConnected && t && t.connected);
    const metric = prefs.obdUnits === "metric";
    const data = live ? t : {};

    if (driveDeckTitle) {
      const veh = live ? ([lastObdVehicleLabel || "OBD Live", lastObdProtocol].filter(Boolean).join(" · ")) : "Cockpit · Standby";
      driveDeckTitle.textContent = live ? `🚘 ${veh}` : "🚘 Cockpit · Standby";
    }
    if (driveStandbyNote) {
      driveStandbyNote.style.display = (live || driveDeckStyle === "map") ? "none" : "block";
    }
    if (driveEditBar) {
      driveEditBar.style.display = (driveDeckEditing && driveDeckStyle !== "map") ? "flex" : "none";
    }

    // 16-segment Live MPG Bar (Left = Red/Bad, Right = Green/Good)
    if (driveShiftBar) {
      const bar = buildMpgBarHtml(data, live, metric, false);
      driveShiftBar.innerHTML = bar.html;
      driveShiftBar.title = bar.title;
    }

    const activeIds = cockpitGauges.filter((id) => COCKPIT_GAUGE_CATALOG[id]);
    if (!activeIds.length) activeIds.push(...DEFAULT_COCKPIT_GAUGES);

    const builtList = activeIds.map((id) => {
      const meta = COCKPIT_GAUGE_CATALOG[id];
      const b = meta.build(data, metric);
      return { id, meta, ...b };
    });

    if (driveTabDials) driveTabDials.classList.toggle("active", driveDeckStyle === "dials");
    if (driveTabMap) driveTabMap.classList.toggle("active", driveDeckStyle === "map");
    if (driveTabTiles) driveTabTiles.classList.toggle("active", driveDeckStyle === "tiles");
    if (driveSwipeDots) {
      driveSwipeDots.querySelectorAll(".ds-dot").forEach((d) => {
        d.classList.toggle("active", d.getAttribute("data-deck") === driveDeckStyle);
      });
    }

    if (driveDeckStyle === "map") {
      if (driveDialGrid) driveDialGrid.style.display = "none";
      if (driveTileGrid) driveTileGrid.style.display = "none";
      if (driveStandbyNote) driveStandbyNote.style.display = "none";
      if (driveMapWrap) driveMapWrap.style.display = "flex";
      if (driveMapHudStrip) {
        const stripItems = builtList.slice(0, 4);
        driveMapHudStrip.innerHTML = stripItems
          .map((item) => {
            const cls = item.crit ? "crit" : (item.warn ? "warn" : (item.value !== undefined ? "ok" : ""));
            return `<div class="hud-tile obd-tile ${cls}" data-strip-id="${escapeHtml(item.id)}"><div class="hud-tile-val obd-tile-val">${escapeHtml(item.disp)}</div><div class="hud-tile-lbl obd-tile-lbl">${escapeHtml(item.meta.label.toUpperCase())}</div></div>`;
          })
          .join("");
        driveMapHudStrip.querySelectorAll("[data-strip-id]").forEach((el) => {
          el.addEventListener("click", () => openPidInfoSheet(el.getAttribute("data-strip-id")));
        });
      }
      if (driveGpsSpeed && typeof data.speed_mph === "number") {
        driveGpsSpeed.textContent = metric ? `${Math.round(data.speed_mph * 1.60934)} KM/H` : `${Math.round(data.speed_mph)} MPH`;
      }
      initDriveMap();
      startDriveGpsWatch();
      if (driveMap) setTimeout(() => { try { driveMap.resize(); } catch (_) {} }, 60);
    } else if (driveDeckStyle === "tiles") {
      if (driveMapWrap) driveMapWrap.style.display = "none";
      if (driveDialGrid) driveDialGrid.style.display = "none";
      if (driveTileGrid) {
        driveTileGrid.style.display = "grid";
        const layoutKey = `${activeIds.join(",")}|${driveDeckEditing ? 1 : 0}`;
        if (driveTileGrid.dataset.layoutKey !== layoutKey) {
          driveTileGrid.dataset.layoutKey = layoutKey;
          driveTileGrid.innerHTML = "";
          builtList.forEach((item, idx) => {
            const tile = document.createElement("div");
            tile.className = "hud-tile obd-tile";
            tile.innerHTML = `<div class="hud-tile-val obd-tile-val"></div><div class="hud-tile-lbl obd-tile-lbl"></div>`;
            if (driveDeckEditing) tile.appendChild(buildGaugeEditOverlay(idx, item.id));
            bindGaugeCardGestures(tile, item.id, idx);
            driveTileGrid.appendChild(tile);
          });
          if (cockpitGauges.length < 12) {
            const addC = document.createElement("button");
            addC.type = "button";
            addC.className = "gauge-add-card";
            addC.innerHTML = `<span>＋ Add Gauge</span><small>Tap stat for info · Hold to reorder</small>`;
            addC.addEventListener("click", () => { haptic(10); openAddGaugeModal(); });
            driveTileGrid.appendChild(addC);
          }
        }
        builtList.forEach((item, idx) => {
          const tile = driveTileGrid.children[idx];
          if (!tile) return;
          tile.classList.toggle("crit", !!item.crit);
          tile.classList.toggle("warn", !item.crit && !!item.warn);
          tile.classList.toggle("ok", !item.crit && !item.warn && item.value !== undefined);
          const vEl = tile.querySelector(".hud-tile-val");
          const lEl = tile.querySelector(".hud-tile-lbl");
          if (vEl) vEl.textContent = item.disp;
          if (lEl) lEl.textContent = item.meta.label.toUpperCase();
        });
      }
    } else {
      if (driveMapWrap) driveMapWrap.style.display = "none";
      if (driveTileGrid) driveTileGrid.style.display = "none";
      if (driveDialGrid) {
        driveDialGrid.style.display = "grid";
        const layoutKey = `${activeIds.join(",")}|${driveDeckEditing ? 1 : 0}`;
        if (driveDialGrid.dataset.layoutKey !== layoutKey) {
          driveDialGrid.dataset.layoutKey = layoutKey;
          driveDialGrid.innerHTML = "";
          builtList.forEach((item, idx) => {
            const card = document.createElement("div");
            card.className = "radial-card";
            if (driveDeckEditing) card.appendChild(buildGaugeEditOverlay(idx, item.id));
            const cv = document.createElement("canvas");
            cv.className = "radial-canvas";
            card.appendChild(cv);
            bindGaugeCardGestures(card, item.id, idx);
            driveDialGrid.appendChild(card);
          });
          if (cockpitGauges.length < 12) {
            const addC = document.createElement("button");
            addC.type = "button";
            addC.className = "gauge-add-card";
            addC.innerHTML = `<span>＋ Add Gauge</span><small>Tap dial for info · Hold to reorder</small>`;
            addC.addEventListener("click", () => { haptic(10); openAddGaugeModal(); });
            driveDialGrid.appendChild(addC);
          }
        }
        builtList.forEach((item, idx) => {
          const card = driveDialGrid.children[idx];
          if (!card) return;
          card.classList.toggle("crit", !!item.crit);
          const cv = card.querySelector("canvas");
          if (cv) {
            drawRadialDial(cv, {
              id: `d_${item.id}`,
              label: item.meta.label,
              value: item.value,
              min: item.min,
              max: item.max,
              redline: item.redline,
              unit: item.unit,
              color: item.meta.color,
              warn: item.warn,
              crit: item.crit,
            });
          }
        });
      }
    }
  }

  if (emptyWelcome) {
    emptyWelcome.addEventListener("click", (e) => {
      const card = e.target.closest(".welcome-card");
      if (!card) return;
      unlockAudio();
      haptic(10);
      const p = card.getAttribute("data-prompt");
      if (p === "__IDPART__") {
        autoPromptAfterPhoto = "Identify this part or component and give me key specs.";
        if (photoInput) { photoInput.value = ""; photoInput.click(); }
      } else if (p) {
        sendUserText(p, { fromVoice: false });
      }
    });
  }

  function applyVisualPrefs() {
    const body = document.body;
    body.classList.remove(
      "theme-amoled", "theme-amber", "theme-emerald", "theme-crimson",
      "theme-porsche", "theme-nismo", "theme-raptor", "theme-tesla", "theme-synth80s",
      "text-compact", "text-large"
    );
    const hr = new Date().getHours();
    const useNight = prefs.autoNightTheme && (hr >= 19 || hr < 6);
    const activeTheme = useNight ? "amoled" : (prefs.theme || "cyan");
    if (activeTheme && activeTheme !== "cyan") body.classList.add(`theme-${activeTheme}`);
    if (prefs.textSize === "compact") body.classList.add("text-compact");
    else if (prefs.textSize === "large") body.classList.add("text-large");

    const alpha = Math.max(0.4, Math.min(1.0, (prefs.glassDepth || 80) / 100));
    document.documentElement.style.setProperty("--glass-alpha", String(alpha));
    if (prefs.customAccent) {
      document.documentElement.style.setProperty("--accent", prefs.customAccent);
    } else {
      document.documentElement.style.removeProperty("--accent");
    }

    const themeColors = {
      cyan: "#0b0f17",
      amoled: "#000000",
      amber: "#0c0906",
      emerald: "#06100c",
      crimson: "#0d0709",
      porsche: "#0f1216",
      nismo: "#09090b",
      raptor: "#110c07",
      tesla: "#0f172a",
      synth80s: "#070d0c",
    };
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", themeColors[activeTheme] || "#0b0f17");
  }

  // Expose PinoutAI Android APK mode pill + headphone tap hook when running inside native APK
  if (typeof window !== "undefined" && window.PinoutNative && nativeModePill) {
    nativeModePill.style.display = "inline-block";
    nativeModePill.addEventListener("click", (e) => {
      e.stopPropagation();
      window.PinoutNative.openModeSwitcher();
    });
  }
  window.__pinoutHeadphoneTap = window.__mauriceHeadphoneTap = () => {
    if (liveCallActive && micSleeping) wakeMicFromSleep();
    else if (liveCallActive && muteBtn) muteBtn.click();
    else if (isPlaying && stopBtn) stopBtn.click();
  };

  function startLiveTimer() {
    liveCallStartMs = Date.now();
    clearInterval(liveTimerInterval);
    const tick = () => {
      if (!liveTimerPill || !liveTimerText) return;
      if (!liveCallActive) {
        liveTimerPill.style.display = "none";
        syncStatusRowVisibility();
        return;
      }
      const sec = Math.max(0, Math.floor((Date.now() - liveCallStartMs) / 1000));
      const mm = String(Math.floor(sec / 60)).padStart(2, "0");
      const ss = String(sec % 60).padStart(2, "0");
      liveTimerText.textContent = liveCallPaused ? `${mm}:${ss} · Muted` : `${mm}:${ss}`;
      liveTimerPill.classList.toggle("muted", liveCallPaused);
      liveTimerPill.style.display = "inline-flex";
      syncStatusRowVisibility();
    };
    tick();
    liveTimerInterval = setInterval(tick, 1000);
  }

  function stopLiveTimer() {
    clearInterval(liveTimerInterval);
    liveTimerInterval = null;
    if (liveTimerPill) liveTimerPill.style.display = "none";
    syncStatusRowVisibility();
  }

  // --- Audio-Reactive Horizontal Pill Equalizer Visualizer (60fps when visible, zero-CPU when locked) ---
  function drawOrbFrame(ts) {
    if (document.hidden || !orbCanvas) {
      orbRafId = null;
      return;
    }
    // ~30 fps is plenty for these bars; a 120 Hz screen would redraw four times as often.
    if (ts - orbLastDraw < 32) {
      orbRafId = requestAnimationFrame(drawOrbFrame);
      return;
    }
    orbLastDraw = ts;
    // Stop redrawing 1.5 s after the last activity; setStatus/updateOrbUI start it again.
    const busy = isPlaying || isRecording || isTranscribing || isTurnActive || liveCallActive;
    if (busy || orbBusyAt === null) orbBusyAt = ts;
    if (!busy && ts - orbBusyAt > 1500) {
      orbCanvas.getContext("2d").clearRect(0, 0, orbCanvas.width, orbCanvas.height);
      orbRafId = null;
      return;
    }
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const W = Math.max(120, Math.round(orbCanvas.clientWidth || 260));
    const H = Math.max(40, Math.round(orbCanvas.clientHeight || 54));
    const tw = Math.round(W * dpr), th = Math.round(H * dpr);
    if (orbCanvas.width !== tw || orbCanvas.height !== th) {
      orbCanvas.width = tw;
      orbCanvas.height = th;
    }
    const ctx = orbCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cy = H / 2;
    const t = ts * 0.001;
    const cs = getComputedStyle(document.body);
    const colAccent = (cs.getPropertyValue("--accent") || "#38bdf8").trim();
    const colLive = (cs.getPropertyValue("--live") || "#22c55e").trim();
    const colWarn = (cs.getPropertyValue("--warn") || "#f59e0b").trim();
    const colDanger = (cs.getPropertyValue("--danger") || "#ef4444").trim();

    if (isPlaying && ttsAnalyser && ttsFreqData) {
      ttsAnalyser.getByteFrequencyData(ttsFreqData);
      const bars = 28;
      const step = W / bars;
      ctx.fillStyle = colAccent;
      ctx.globalAlpha = 0.32;
      for (let i = 0; i < bars; i++) {
        const idx = Math.min(ttsFreqData.length - 1, Math.floor((i / bars) * (ttsFreqData.length * 0.55)));
        const amp = (ttsFreqData[idx] || 0) / 255;
        const bh = Math.max(4, amp * (H - 10));
        ctx.fillRect(i * step + 2, cy - bh / 2, Math.max(2, step - 4), bh);
      }
      ctx.globalAlpha = 1;
    } else if (isRecording) {
      const energy = Math.min(1, lastMicRms * 10);
      const bars = 28;
      const step = W / bars;
      ctx.fillStyle = colDanger;
      ctx.globalAlpha = 0.4;
      for (let i = 0; i < bars; i++) {
        const wave = 0.5 + 0.5 * Math.sin(i * 0.65 + t * 9);
        const bh = Math.max(5, (0.25 + energy * 0.85) * wave * (H - 10));
        ctx.fillRect(i * step + 2, cy - bh / 2, Math.max(2, step - 4), bh);
      }
      ctx.globalAlpha = 1;
    } else if (isTranscribing || isTurnActive) {
      const scanX = ((t * 140) % (W + 80)) - 40;
      const grad = ctx.createLinearGradient(scanX - 45, 0, scanX + 45, 0);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(0.5, colAccent);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.3;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    } else if (liveCallActive) {
      const pulse = 0.5 + 0.5 * Math.sin(t * (liveCallPaused ? 1.4 : 2.6));
      ctx.fillStyle = liveCallPaused ? colWarn : colLive;
      ctx.globalAlpha = liveCallPaused ? 0.12 : (0.1 + pulse * 0.16);
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }

    orbRafId = requestAnimationFrame(drawOrbFrame);
  }

  function ensureOrbVisualizerRunning() {
    if (!orbCanvas || document.hidden || orbRafId !== null) return;
    orbRafId = requestAnimationFrame(drawOrbFrame);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Dual-format output: TTS speaks pure plain prose while on-screen text highlights engineering specs & DTCs
  function formatEngineeringHtml(text) {
    let html = escapeHtml(text);
    // Highlight OBD DTC codes (e.g. P0420, U0100, C0035, B1234)
    html = html.replace(/\b([PBCU][0-3][0-9A-F]{3})\b/g, '<span class="spec-pill dtc">$1</span>');
    // Highlight numeric engineering specs + units (e.g. 310 MPa, 4.5 mm, 180 psi, 14.2 V, 210°F, 45 ft-lb)
    html = html.replace(
      /\b(\d+(?:\.\d+)?(?:\s?[-\u2013]\s?\d+(?:\.\d+)?)?\s?(?:ksi|MPa|GPa|kPa|psi|bar|mm|cm|ft-lbs?|Nm|N\u00b7m|RPM|rpm|kHz|MHz|GHz|Hz|mV|mA|kW|MW|\u00b0[FC]|deg|mil|\u00b5m|um|[VA]|W))\b/g,
      '<span class="spec-pill">$1</span>'
    );
    // Highlight common alloys & metric fasteners (304L, 316L, 6061-T6, 7075-T6, 4140, M8, M10)
    html = html.replace(/\b(304L?|316L?|6061-T6|7075-T6|4140|M(?:[3-9]|[12]\d))\b/g, '<span class="spec-pill">$1</span>');
    return html;
  }

  // Rich Markdown + Dual-format engineering/DTC spec highlighter
  function renderMarkdownWithSpecs(rawText) {
    const text = String(rawText || "").replace(/\r\n/g, "\n");
    const codeBlocks = [];
    const withPlaceholders = text.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push({ lang: lang || "code", code: code.replace(/\n$/, "") });
      return `\u0000CODEBLOCK${idx}\u0000`;
    });

    const formatInline = (line) => {
      const inlineCodes = [];
      let s = line.replace(/`([^`]+)`/g, (_, c) => {
        const i = inlineCodes.length;
        inlineCodes.push(`<code class="md-inline-code">${escapeHtml(c)}</code>`);
        return `\u0000INL${i}\u0000`;
      });
      s = formatEngineeringHtml(s);
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?]|$)/g, "$1<em>$2</em>");
      s = s.replace(/\u0000INL(\d+)\u0000/g, (_, i) => inlineCodes[Number(i)] || "");
      return s;
    };

    const lines = withPlaceholders.split("\n");
    const out = [];
    let listType = null;
    const closeList = () => {
      if (listType) {
        out.push(`</${listType}>`);
        listType = null;
      }
    };

    for (const rawLine of lines) {
      const cbMatch = rawLine.trim().match(/^\u0000CODEBLOCK(\d+)\u0000$/);
      if (cbMatch) {
        closeList();
        const blk = codeBlocks[Number(cbMatch[1])];
        out.push(
          `<div class="md-code-wrap"><div class="md-code-head"><span>${escapeHtml(blk.lang)}</span><button type="button" class="md-code-copy">📋 Copy</button></div><pre><code>${escapeHtml(blk.code)}</code></pre></div>`
        );
        continue;
      }
      const ulMatch = rawLine.match(/^\s*[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (listType !== "ul") { closeList(); out.push("<ul>"); listType = "ul"; }
        out.push(`<li>${formatInline(ulMatch[1])}</li>`);
        continue;
      }
      const olMatch = rawLine.match(/^\s*\d+\.\s+(.+)$/);
      if (olMatch) {
        if (listType !== "ol") { closeList(); out.push("<ol>"); listType = "ol"; }
        out.push(`<li>${formatInline(olMatch[1])}</li>`);
        continue;
      }
      closeList();
      const trimmed = rawLine.trim();
      if (!trimmed) continue;
      const hMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
      if (hMatch) {
        out.push(`<p><strong>${formatInline(hMatch[1])}</strong></p>`);
      } else {
        out.push(`<p>${formatInline(trimmed)}</p>`);
      }
    }
    closeList();
    return out.join("");
  }

  async function saveToVault({ title, content, sessionId = "", btn = null }) {
    const prev = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "…"; }
    try {
      const resp = await fetch(apiUrl("api/vault/save"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, session_id: sessionId }),
      });
      const res = await resp.json();
      if (!resp.ok || !res.saved) throw new Error(res.error || `HTTP ${resp.status}`);
      if (btn) {
        btn.textContent = "✓";
        setTimeout(() => { btn.textContent = prev || "📝"; }, 1400);
      }
      haptic([12, 30, 12]);
      showToast(`📝 Saved to Vault: ${res.path}`, "accent", 3200);
      return true;
    } catch (err) {
      showToast(`⚠️ Vault save failed: ${err.message}`, "warn", 3200);
      if (btn) btn.textContent = prev || "📝";
      return false;
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function renderFormattedAssistantBubble(bubble, text, prefixText = "", meta = null) {
    if (!bubble) return;
    const bodySpan = document.createElement("div");
    bodySpan.className = "md-body";
    bodySpan.innerHTML = (prefixText ? `<p><strong>${escapeHtml(prefixText)}</strong></p>` : "") + renderMarkdownWithSpecs(text);
    bodySpan.querySelectorAll(".md-code-copy").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const codeEl = btn.closest(".md-code-wrap")?.querySelector("code");
        if (!codeEl) return;
        try {
          await navigator.clipboard.writeText(codeEl.textContent || "");
          haptic(10);
          btn.textContent = "✓ Copied";
          setTimeout(() => { btn.textContent = "📋 Copy"; }, 1300);
        } catch (_) {}
      });
    });
    bubble.innerHTML = "";
    bubble.appendChild(bodySpan);
    attachAssistantActions(bubble, text, meta);
    smartScrollTranscript(false);
  }

  function attachAssistantActions(bubble, text, meta = null) {
    if (!bubble || !text) return;
    const existing = bubble.querySelector(".msg-asst-actions");
    if (existing) existing.remove();
    const actions = document.createElement("div");
    actions.className = "msg-asst-actions";
    if (meta && (typeof meta.elapsed_s === "number" || typeof meta.tools_used === "number")) {
      const tag = document.createElement("span");
      tag.className = "msg-done-tag";
      const bits = ["✓ Done"];
      if (typeof meta.elapsed_s === "number") bits.push(`${meta.elapsed_s.toFixed(1)}s`);
      if (meta.tools_used > 0) bits.push(`${meta.tools_used} tool${meta.tools_used === 1 ? "" : "s"}`);
      tag.textContent = bits.join(" · ");
      actions.appendChild(tag);
    }

    const replayBtn = document.createElement("button");
    replayBtn.type = "button";
    replayBtn.className = "msg-mini-btn msg-replay-btn";
    replayBtn.title = "Replay & scrub aloud";
    replayBtn.textContent = bubble._voiceNote ? `🔊 ${fmtClock(bubble._voiceNote.duration)}` : "🔊";
    replayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      replayText(text, replayBtn, bubble);
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "msg-mini-btn";
    copyBtn.title = "Copy text";
    copyBtn.textContent = "📋";
    copyBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "✓";
        setTimeout(() => { copyBtn.textContent = "📋"; }, 1200);
      } catch (_) {}
    });

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "msg-mini-btn";
    saveBtn.title = "Save note to PinoutAI Vault (Obsidian)";
    saveBtn.textContent = "📝";
    saveBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const title = text.split(/[.!?\n]/)[0].trim().slice(0, 52) || "PinoutAI Note";
      saveToVault({ title, content: text, sessionId: currentSessionId, btn: saveBtn });
    });

    const bmBtn = document.createElement("button");
    bmBtn.type = "button";
    bmBtn.className = "msg-mini-btn";
    bmBtn.title = "Bookmark reply";
    bmBtn.textContent = "☆";
    bmBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      try {
        const title = text.split(/[.!?\n]/)[0].trim().slice(0, 56) || "Bookmarked Reply";
        const r = await fetch(apiUrl("api/bookmarks"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, text, session_id: currentSessionId, role: "assistant" }),
        });
        const d = await r.json();
        if (d.ok) {
          bmBtn.textContent = "⭐";
          haptic(12);
          showToast("⭐ Bookmarked reply", "accent", 1800);
        }
      } catch (_) {}
    });

    actions.appendChild(replayBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(bmBtn);
    actions.appendChild(saveBtn);
    bubble.appendChild(actions);
  }

  function clearToolGroup() {
    currentToolGroup = null;
    currentToolCount = 0;
  }

  function appendToolActivity(label, preText = "") {
    if (!currentToolGroup) {
      const det = document.createElement("details");
      det.className = "msg system tool-group";
      const sum = document.createElement("summary");
      const body = document.createElement("div");
      body.className = "tool-group-body";
      det.appendChild(sum);
      det.appendChild(body);
      transcriptEl.appendChild(det);
      if (lastTurnCanUndo) lastTurnNodes.push(det);
      currentToolGroup = det;
      currentToolCount = 0;
    }
    const body = currentToolGroup.querySelector(".tool-group-body");
    if (preText && preText.trim()) {
      const note = document.createElement("div");
      note.className = "tool-group-note";
      note.textContent = preText.trim();
      body.appendChild(note);
    }
    currentToolCount++;
    const item = document.createElement("div");
    item.textContent = `• ${label}`;
    body.appendChild(item);
    const sum = currentToolGroup.querySelector("summary");
    sum.textContent =
      currentToolCount === 1
        ? `🔧 ${label} ▾`
        : `🔧 ${currentToolCount} lookups (${label.split(":")[0]}) ▾`;
    transcriptEl.scrollTop = transcriptEl.scrollHeight;
  }

  function addMessage(cls, text, opts = {}) {
    const div = document.createElement("div");
    div.className = `msg ${cls}`;
    const imgUrls = opts.imageUrls || (opts.imageUrl ? [opts.imageUrl] : []);
    if (opts.withUndo || imgUrls.length) {
      if (opts.withUndo) div.classList.add("has-undo");
      if (imgUrls.length) {
        const grid = document.createElement("div");
        grid.className = "msg-photo-grid";
        for (const u of imgUrls) {
          const img = document.createElement("img");
          img.className = "msg-photo";
          img.src = u;
          img.alt = "Attached photo";
          img.addEventListener("click", () => openPhotoLightbox(u));
          grid.appendChild(img);
        }
        div.appendChild(grid);
      }
      const row = document.createElement("div");
      row.className = "msg-user-row";
      const span = document.createElement("span");
      span.className = "msg-text";
      span.textContent = text;
      row.appendChild(span);

      if (opts.withUndo) {
        const group = document.createElement("span");
        group.className = "msg-action-group";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "msg-undo-btn";
        editBtn.title = "Undo & edit transcription before resending";
        editBtn.textContent = "✎";
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const saved = lastVoiceTranscript || text;
          cancelActiveWork({ allowUndoCompleted: true, silentNote: true });
          textInput.value = saved;
          textInput.focus();
          try { textInput.setSelectionRange(saved.length, saved.length); } catch (_) {}
        });

        const undoBtn = document.createElement("button");
        undoBtn.type = "button";
        undoBtn.className = "msg-undo-btn";
        undoBtn.title = "Undo this transcription & reply";
        undoBtn.textContent = "✕ Undo";
        undoBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          cancelActiveWork({ allowUndoCompleted: true });
        });

        group.appendChild(editBtn);
        group.appendChild(undoBtn);
        row.appendChild(group);
        lastTurnActionGroup = group;
      }
      div.appendChild(row);
    } else {
      div.textContent = text;
    }
    transcriptEl.appendChild(div);
    updateEmptyWelcome();
    smartScrollTranscript(cls === "user");
    if (opts.trackTurn) {
      lastTurnNodes.push(div);
    }
    return div;
  }

  // Tell the app when to duck music and when it may let the phone sleep.
  function syncNativeAudio() {
    if (!inApp()) return;
    const M = window.PinoutNative;
    const speaking = isPlaying || (vpAudio && !vpAudio.paused) || (isRecording && mode === "ptt");
    if (speaking) {
      clearTimeout(duckOffTimer);
      duckOffTimer = null;
      if (!duckState) { duckState = true; M.setSpeaking(true); }
      else M.setSpeaking(true);
    } else if (duckState && !duckOffTimer) {
      // Sentences arrive in pieces; wait a moment so music doesn't bob up between them.
      duckOffTimer = setTimeout(() => { duckOffTimer = null; duckState = false; M.setSpeaking(false); }, 900);
    }
    const busy = speaking || isTurnActive || isTranscribing;
    const next = `${busy}|${liveCallActive}`;
    if (next !== activityState) { activityState = next; M.setActivity(busy, liveCallActive); }
    // An open audio output keeps the phone's audio hardware powered; close it when quiet.
    clearTimeout(audioIdleTimer);
    if (!busy) {
      audioIdleTimer = setTimeout(() => {
        if (!isPlaying && !isTurnActive && audioCtx && audioCtx.state === "running" && !activeSources.size) audioCtx.suspend().catch(() => {});
      }, 8000);
    }
  }

  function updateOrbUI() {
    ensureOrbVisualizerRunning();
    syncNativeAudio();
    orbBtn.classList.remove("recording", "live-on", "live-paused", "speaking");
    if (isRecording) {
      orbBtn.classList.add("recording");
      orbIcon.textContent = "🔴";
      orbLabel.textContent = mode === "live" ? "Listening…" : (prefs.tapPtt ? "Tap to Send" : "Listening…");
    } else if (isPlaying) {
      orbBtn.classList.add("speaking");
      orbIcon.textContent = "🔊";
      orbLabel.textContent = "Tap to Interrupt";
    } else if (mode === "live" && liveCallActive && micSleeping) {
      orbBtn.classList.add("live-paused");
      orbIcon.textContent = "🎵";
      orbLabel.textContent = "Music · Tap to Arm";
    } else if (mode === "live" && liveCallActive && liveCallPaused) {
      orbBtn.classList.add("live-paused");
      orbIcon.textContent = "🔇";
      orbLabel.textContent = "Muted · Tap to Resume";
    } else if (mode === "live" && liveCallActive) {
      orbBtn.classList.add("live-on");
      orbIcon.textContent = "📞";
      orbLabel.textContent = "Live · Tap to Hang Up";
    } else if (mode === "live") {
      orbIcon.textContent = "📞";
      orbLabel.textContent = "Tap to Start Call";
    } else {
      orbIcon.textContent = "🎙️";
      orbLabel.textContent = prefs.tapPtt ? "Tap to Talk" : "Hold to Talk";
    }

    if (muteBtn) {
      muteBtn.style.display = (mode === "live" && liveCallActive) ? "inline-flex" : "none";
      muteBtn.classList.toggle("muted", liveCallPaused || micSleeping);
      muteBtn.textContent = (liveCallPaused || micSleeping) ? "🎙️" : "🔇";
      muteBtn.title = micSleeping ? "Arm Mic (Music Playing)" : (liveCallPaused ? "Unmute Live Call" : "Mute Live Call");
    }
    // Floating Live-Call Mini-Bar over any open modal (OBD Graphs / Settings / History)
    if (floatingCallBar) {
      const anyModalOpen = Boolean(
        (obdModal && obdModal.classList.contains("open")) ||
        (settingsModal && settingsModal.classList.contains("open")) ||
        (historyModal && historyModal.classList.contains("open"))
      );
      const callBusy = liveCallActive || isPlaying || isTurnActive;
      floatingCallBar.style.display = (anyModalOpen && callBusy) ? "flex" : "none";
      if (floatingCallText) {
        floatingCallText.textContent = isPlaying
          ? "🔊 Speaking"
          : (isTurnActive ? "⚡ Working…" : (liveCallPaused ? "🔇 Live · Muted" : "🎙️ Live · Listening"));
      }
      if (floatingMuteBtn) {
        floatingMuteBtn.style.display = liveCallActive ? "inline-block" : "none";
        floatingMuteBtn.textContent = liveCallPaused ? "🎙️ Unmute" : "🔇 Mute";
      }
      if (floatingStopBtn) {
        floatingStopBtn.style.display = (isPlaying || isTurnActive) ? "inline-block" : "none";
      }
    }

    const showCancel = isRecording || isTranscribing || isTurnActive || isPlaying;
    cancelBtn.style.display = showCancel ? "inline-flex" : "none";
    cancelBtn.textContent = "✕";
    cancelBtn.title = isRecording ? "Cancel recording" : (isTranscribing ? "Cancel STT" : "Cancel turn");

    stopBtn.style.display = isPlaying ? "inline-flex" : "none";
    stopBtn.textContent = "⏹";
    stopBtn.title = "Stop PinoutAI speaking";

    if (replayLastBtn) {
      const hasReplay = Boolean(activeVoiceNote || lastAssistantText);
      replayLastBtn.style.display = (hasReplay && !isRecording && !isPlaying) ? "inline-flex" : "none";
    }
    const dockLeft = replayLastBtn ? replayLastBtn.parentElement : (muteBtn ? muteBtn.parentElement : null);
    if (dockLeft) {
      const anyLeft = [replayLastBtn, muteBtn, cancelBtn, stopBtn].some((b) => b && b.style.display !== "none");
      dockLeft.classList.toggle("has-btns", anyLeft);
    }
  }

  // --- Lock-Screen Keepalive Audio + MediaSession ---
  function getTinySilentWavUrl() {
    if (tinySilentWavUrl) return tinySilentWavUrl;
    const sampleRate = 8000;
    const numSamples = 160; // 20ms
    const buf = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buf);
    const w = (p, s) => { for (let i = 0; i < s.length; i++) view.setUint8(p + i, s.charCodeAt(i)); };
    w(0, "RIFF"); view.setUint32(4, 36 + numSamples * 2, true); w(8, "WAVE");
    w(12, "fmt "); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    w(36, "data"); view.setUint32(40, numSamples * 2, true);
    tinySilentWavUrl = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    return tinySilentWavUrl;
  }

  function getKeepAliveWavUrl() {
    if (keepAliveBlobUrl) return keepAliveBlobUrl;
    // 10s @ 8kHz mono 16-bit PCM: smooth 18Hz infrasonic sine wave at amplitude 0.012 (-41.4 dBFS).
    // 18Hz * 10s = 180 exact cycles -> zero loop click, completely inaudible on earbuds/speakers,
    // yet ~9 dB ABOVE Chromium's -50 dBFS AudioPowerMonitor silence threshold so Android ALWAYS
    // grants Audio Focus, Foreground Media Service, and Bluetooth Media Button ownership!
    const sampleRate = 8000;
    const durationSec = 10;
    const numSamples = sampleRate * durationSec;
    const buf = new ArrayBuffer(44 + numSamples * 2);
    const view = new DataView(buf);
    const writeStr = (pos, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, numSamples * 2, true);
    let pos = 44;
    const freq = 18; // Hz (exact 180 cycles in 10s)
    const amp = 395; // ~0.012 FS = -41.4 dBFS RMS
    const twoPiFOverSr = (2 * Math.PI * freq) / sampleRate;
    for (let i = 0; i < numSamples; i++) {
      view.setInt16(pos, Math.round(Math.sin(i * twoPiFOverSr) * amp), true);
      pos += 2;
    }
    keepAliveBlobUrl = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    return keepAliveBlobUrl;
  }

  function setMicTracksEnabled(enabled) {
    micEnabled = !!enabled;
    if (!micStream) return;
    try {
      for (const t of micStream.getAudioTracks()) {
        t.enabled = !!enabled;
      }
    } catch (_) {}
  }

  // Inside the app the native service keeps things running, records the mic and ducks
  // music. The browser tricks below (a looping silent track, a fake "playing" media
  // session) took over music players and kept the phone awake, so they are skipped there.
  function startKeepAliveAudio() {
    if (inApp()) { bgKeepAliveActive = false; return; }
    clearTimeout(keepAlivePauseTimer);
    keepAlivePauseTimer = null;
    try {
      if (!keepAliveAudio) {
        keepAliveAudio = document.createElement("audio");
        keepAliveAudio.src = getKeepAliveWavUrl();
        keepAliveAudio.loop = true;
        keepAliveAudio.volume = 1.0;
        keepAliveAudio.muted = false;
        keepAliveAudio.playsInline = true;
        keepAliveAudio.setAttribute("playsinline", "");
        keepAliveAudio.setAttribute("webkit-playsinline", "");
        // Catch OS / Bluetooth headphone button events routed directly to the <audio> element
        keepAliveAudio.addEventListener("pause", () => {
          if (performance.now() < keepAliveProgrammaticUntil) return;
          if (liveCallActive) {
            // Toggle Mute/Listen and immediately restore keepAliveAudio so Android NEVER freezes
            // Brave or lets another media app steal the headphone button!
            handleHeadphoneToggle("toggle");
            setTimeout(() => {
              if (liveCallActive && keepAliveAudio && keepAliveAudio.paused) {
                keepAliveProgrammaticUntil = performance.now() + 400;
                keepAliveAudio.play().catch(() => {});
              }
            }, 90);
          } else {
            // Outside Live Call, respect user pausing (e.g. switching to Tidal)
            bgKeepAliveActive = false;
          }
        });
        keepAliveAudio.addEventListener("play", () => {
          if (performance.now() < keepAliveProgrammaticUntil) return;
          if (liveCallActive && liveCallPaused) {
            handleHeadphoneToggle("toggle");
          }
        });
      }
      bgKeepAliveActive = true;
      keepAliveProgrammaticUntil = performance.now() + 450;
      const p = keepAliveAudio.play();
      if (p && p.catch) p.catch(() => {});
    } catch (_) {}
  }

  function activateBackgroundSession(statusText = "Ready") {
    if (!prefs.keepBgActive && !liveCallActive) return;
    unlockAudio();
    startKeepAliveAudio();
    setupMediaSessionHandlers();
    updateMediaSession(statusText);
  }

  function pauseKeepAliveAudio(resetPos = false) {
    clearTimeout(keepAlivePauseTimer);
    keepAlivePauseTimer = null;
    bgKeepAliveActive = false;
    if (!keepAliveAudio) return;
    try {
      keepAliveProgrammaticUntil = performance.now() + 450;
      if (!keepAliveAudio.paused) keepAliveAudio.pause();
      if (resetPos) keepAliveAudio.currentTime = 0;
    } catch (_) {}
  }

  function stopKeepAliveAudio() {
    pauseKeepAliveAudio(true);
  }

  function updateMediaSession(statusText = "Listening") {
    if (inApp()) { syncNativeAudio(); return; }
    if (!("mediaSession" in navigator)) return;
    try {
      if (!liveCallActive && !bgKeepAliveActive) {
        navigator.mediaSession.playbackState = "none";
        navigator.mediaSession.metadata = null;
        return;
      }
      const titleText = liveCallActive
        ? (liveCallPaused ? "PinoutAI · Muted" : `PinoutAI · ${statusText}`)
        : `PinoutAI · ${statusText}`;
      const artistText = liveCallActive
        ? (liveCallPaused ? "Tap headphone to Listen" : (isPlaying ? "Tap headphone to Stop & Mute" : "Tap headphone to Mute · Next = Cancel"))
        : "Active in Background · Screen-Lock Ready";
      navigator.mediaSession.metadata = new MediaMetadata({
        title: titleText,
        artist: artistText,
        album: prefs.model || "PinoutAI",
        artwork: [
          { src: new URL(apiUrl("icon-192.png"), location.href).href, sizes: "192x192", type: "image/png" },
          { src: new URL(apiUrl("icon-512.png"), location.href).href, sizes: "512x512", type: "image/png" },
        ],
      });
      // CRITICAL: Keep playbackState = "playing" while Live Call or Background Keepalive is active
      // so Android NEVER drops Audio Focus, NEVER freezes Brave, and ALWAYS routes the next
      // headphone Play/Pause tap straight to PinoutAI (where our handler toggles Mute <-> Listen)!
      navigator.mediaSession.playbackState = "playing";
      if (typeof navigator.mediaSession.setMicrophoneActive === "function") {
        navigator.mediaSession.setMicrophoneActive(liveCallActive && !liveCallPaused && !micSleeping);
      }
    } catch (_) {}
  }

  function pauseLiveCall(opts = {}) {
    if (!liveCallActive || liveCallPaused) return;
    const { playCue = true } = opts;
    liveCallPaused = true;
    speechDetected = false;
    speechMs = 0;
    silenceMs = 0;
    bargeInMs = 0;
    preRollChunks.length = 0;
    preRollSamples = 0;
    setMicTracksEnabled(false);
    if (isRecording) stopRecordingClip(true);
    if (isTranscribing && sttAbortController) {
      try { sttAbortController.abort(); } catch (_) {}
      sttAbortController = null;
      isTranscribing = false;
    }
    if (isPlaying || isTurnActive) stopPlayback(true);
    if (playCue) playMuteCue(true);
    haptic([15, 35, 15]);
    if (liveTimerPill) liveTimerPill.classList.add("muted");
    // KEEP keepAliveAudio PLAYING while muted so Android NEVER freezes Brave or hands
    // Bluetooth headphone control to another app while the screen is locked!
    if (keepAliveAudio && keepAliveAudio.paused) {
      startKeepAliveAudio();
    }
    meterFill.style.width = "0%";
    setStatus("idle", "Live · Muted");
    updateOrbUI();
    updateMediaSession("Muted");
  }

  function resumeLiveCall(opts = {}) {
    if (!liveCallActive) return;
    // v285: mic asleep for music — resuming means re-arming
    if (micSleeping) { wakeMicFromSleep(opts); return; }
    const { playCue = true } = opts;
    clearTimeout(keepAlivePauseTimer);
    keepAlivePauseTimer = null;
    liveCallPaused = false;
    speechDetected = false;
    speechMs = 0;
    silenceMs = 0;
    bargeInMs = 0;
    preRollChunks.length = 0;
    preRollSamples = 0;
    // Block earbud tap thump + unmute chime from triggering a phantom VAD clip
    postPlaybackHoldUntil = performance.now() + 450;
    unlockAudio();
    startKeepAliveAudio();
    if (!micStream || !micStream.active) {
      ensureMic().then(() => setMicTracksEnabled(!liveCallPaused)).catch(() => {});
    } else {
      setMicTracksEnabled(true);
    }
    if (!ws || ws.readyState === WebSocket.CLOSED) {
      connectWS();
    }
    setStatus("listening", "Live · Listening");
    updateOrbUI();
    updateMediaSession("Listening");
    haptic(14);
    if (liveTimerPill) liveTimerPill.classList.remove("muted");
    if (playCue) {
      setTimeout(() => {
        if (liveCallActive && !liveCallPaused) playMuteCue(false);
      }, 75);
    }
  }

  function handleHeadphoneToggle(action) {
    if (!liveCallActive) {
      // Outside Live Call: headphone pause stops PinoutAI speaking if he's talking
      if (isPlaying) {
        stopPlayback(true);
        playCancelChime();
      }
      return;
    }
    const now = performance.now();
    if (now - lastHeadphoneToggleMs < 350) return;
    lastHeadphoneToggleMs = now;
    // v285: mic asleep for music — a headphone tap re-arms instead of toggling mute
    if (micSleeping) { wakeMicFromSleep(); return; }
    if (prefs.headphoneMode === "interrupt" && isPlaying && !liveCallPaused) {
      stopPlayback(true);
      postPlaybackHoldUntil = performance.now() + 350;
      preRollChunks.length = 0;
      preRollSamples = 0;
      playMuteCue(false);
      setStatus("listening", "Live · Listening");
      updateMediaSession("Listening");
      return;
    }
    // Always toggle Mute <-> Listen on headphone Play/Pause since keepAliveAudio stays running
    if (liveCallPaused) resumeLiveCall({ playCue: true });
    else pauseLiveCall({ playCue: true });
  }

  function setupMediaSessionHandlers() {
    if (!("mediaSession" in navigator)) return;
    const safeSet = (action, handler) => {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch (_) {}
    };
    safeSet("play", () => handleHeadphoneToggle("toggle"));
    safeSet("pause", () => handleHeadphoneToggle("toggle"));
    safeSet("stop", () => handleHeadphoneToggle("toggle"));
    safeSet("togglemicrophone", () => handleHeadphoneToggle("toggle"));
    safeSet("hangup", () => {
      if (liveCallActive) stopLiveCall();
    });
    // Double-tap / Next or Previous track = Cancel bad transcription / undo turn
    safeSet("nexttrack", () => {
      cancelActiveWork({ playChime: true, allowUndoCompleted: true });
    });
    safeSet("previoustrack", () => {
      cancelActiveWork({ playChime: true, allowUndoCompleted: true });
    });
  }

  function clearMediaSessionHandlers() {
    if (!("mediaSession" in navigator)) return;
    const actions = ["play", "pause", "stop", "togglemicrophone", "hangup", "nexttrack", "previoustrack"];
    for (const a of actions) {
      try { navigator.mediaSession.setActionHandler(a, null); } catch (_) {}
    }
    try {
      navigator.mediaSession.playbackState = "none";
      navigator.mediaSession.metadata = null;
    } catch (_) {}
  }

  function playTone(freqStart, freqEnd, durationSec = 0.08, peakGain = 0.06, force = false) {
    if (!prefs.audioCues && !force) return;
    const schedule = () => {
      try {
        if (!audioCtx || audioCtx.state !== "running") return;
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freqStart, now);
        if (freqEnd !== freqStart) {
          osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);
        }
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.015);
      } catch (_) {}
    };
    try {
      unlockAudio();
      if (!audioCtx) return;
      if (audioCtx.state === "running") {
        schedule();
      } else {
        audioCtx.resume().then(schedule).catch(() => {});
      }
    } catch (_) {}
  }

  function playMuteCue(muted) {
    // Distinct headphone confirmation tones: falling two-tone when muted, crisp rising chirp when listening
    if (muted) {
      playTone(540, 320, 0.11, 0.08, true);
    } else {
      playTone(440, 680, 0.10, 0.08, true);
    }
  }

  function playCancelChime() {
    playTone(520, 310, 0.13, 0.07);
  }

  function playSentTick() {
    // Subtle rising micro-tick so you know PinoutAI caught your speech while screen is locked
    playTone(520, 680, 0.055, 0.045);
  }

  function playCallTone(connected) {
    if (connected) playTone(440, 660, 0.09, 0.05);
    else playTone(480, 320, 0.09, 0.05);
  }

  function ensureTtsOutputNode() {
    if (!audioCtx) return null;
    if (!ttsGainNode || ttsGainNode.context !== audioCtx) {
      ttsGainNode = audioCtx.createGain();
      ttsGainNode.gain.value = prefs.voiceBoost || 1.0;
      ttsLimiterNode = audioCtx.createDynamicsCompressor();
      ttsLimiterNode.threshold.value = -3;
      ttsLimiterNode.knee.value = 6;
      ttsLimiterNode.ratio.value = 12;
      ttsLimiterNode.attack.value = 0.002;
      ttsLimiterNode.release.value = 0.12;
      ttsAnalyser = audioCtx.createAnalyser();
      ttsAnalyser.fftSize = 128;
      ttsAnalyser.smoothingTimeConstant = 0.72;
      ttsFreqData = new Uint8Array(ttsAnalyser.frequencyBinCount);
      ttsGainNode.connect(ttsLimiterNode);
      ttsLimiterNode.connect(ttsAnalyser);
      ttsAnalyser.connect(audioCtx.destination);
    } else {
      ttsGainNode.gain.value = prefs.voiceBoost || 1.0;
    }
    return ttsGainNode;
  }

  function unlockAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        audioCtx.onstatechange = () => {
          if (inApp() && !isPlaying && !isTurnActive) return; // suspended on purpose while quiet
          if (bgKeepAliveActive || liveCallActive || isPlaying || isTurnActive) {
            if (audioCtx && audioCtx.state !== "running") {
              audioCtx.resume().catch(() => {});
            }
          }
        };
      }
    }
    if (audioCtx && audioCtx.state !== "running") {
      audioCtx.resume().catch(() => {});
    }
    // Pre-unlock a single reusable <audio> element inside the user gesture so locked-screen
    // HTML Audio fallback is NEVER blocked by Android autoplay policy!
    if (!ttsFallbackUnlocked) {
      try {
        if (!ttsFallbackAudio) {
          ttsFallbackAudio = document.createElement("audio");
          ttsFallbackAudio.playsInline = true;
          ttsFallbackAudio.setAttribute("playsinline", "");
        }
        ttsFallbackAudio.src = getTinySilentWavUrl();
        const p = ttsFallbackAudio.play();
        if (p && p.then) {
          p.then(() => { ttsFallbackUnlocked = true; }).catch(() => {});
        } else {
          ttsFallbackUnlocked = true;
        }
      } catch (_) {}
    }
  }

  function updateLatencyHUD(metrics) {
    if (!prefs.showLatency || !latencyPill) {
      if (latencyPill) latencyPill.style.display = "none";
      syncStatusRowVisibility();
      return;
    }
    const parts = [];
    if (lastSttMs !== null) {
      const tag = lastSttLabel ? `${lastSttLabel} ` : "STT ";
      parts.push(`${tag}${(lastSttMs / 1000).toFixed(2)}s`);
    }
    if (metrics && typeof metrics.ttfa_ms === "number") {
      parts.push(`1st ${(metrics.ttfa_ms / 1000).toFixed(2)}s`);
    }
    if (parts.length) {
      latencyPill.textContent = `⚡ ${parts.join(" · ")}`;
      latencyPill.style.display = "inline-block";
      syncStatusRowVisibility();
    }
  }

  function stopPlayback(notifyServer = true) {
    pauseVoicePlayer();
    playbackGeneration++;
    nextPlayTime = 0;
    for (const src of activeSources) {
      try { src.stop(); } catch (_) {}
      try { src.disconnect(); } catch (_) {}
    }
    activeSources.clear();
    htmlAudioQueue.length = 0;
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.src = "";
      } catch (_) {}
      currentAudio = null;
    }
    isPlaying = false;
    if (notifyServer && ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "cancel" }));
      isTurnActive = false; syncNativeAudio();
    }
    updateOrbUI();
  }

  function onPlaybackDrained() {
    if (activeSources.size > 0 || currentAudio || htmlAudioQueue.length > 0) return;
    isPlaying = false;
    nextPlayTime = 0;
    // Stitch & cache all streamed WAV chunks of this reply for instant replay & scrubbing!
    if (currentTurnWavChunks.length > 0) {
      finalizeTurnVoiceNote(lastCompletedAssistantBubble || currentAssistantBubble, lastAssistantText);
    }
    // Brief 280ms echo tail guard so car/phone speaker reverb never triggers a phantom VAD clip
    postPlaybackHoldUntil = performance.now() + 280;
    // Open a 14-second natural follow-up window when Wake-Word Gate is enabled
    if (prefs.wakeWordOnly || prefs.musicMicSleep) wakeFollowupUntil = performance.now() + 14000;
    updateOrbUI();
    if (mode === "live" && liveCallActive && !liveCallPaused && !isRecording && !isTranscribing && !isTurnActive) {
      if (prefs.autoMuteAfterReply || prefs.headphoneMode === "walkie") {
        setTimeout(() => {
          if (liveCallActive && !liveCallPaused && !isPlaying && !isRecording && !isTranscribing && !isTurnActive) {
            pauseLiveCall({ playCue: true });
          }
        }, 260);
        return;
      }
      setStatus("listening", "Live · Listening");
    }
  }

  function drainHtmlAudioQueue(gen) {
    if (gen !== playbackGeneration) return;
    if (currentAudio || htmlAudioQueue.length === 0) return;
    const arrayBuffer = htmlAudioQueue.shift();
    const blobUrl = URL.createObjectURL(new Blob([arrayBuffer], { type: "audio/wav" }));
    const audio = ttsFallbackAudio || new Audio();
    audio.playsInline = true;
    audio.src = blobUrl;
    currentAudio = audio;
    isPlaying = true;
    updateOrbUI();
    const done = () => {
      URL.revokeObjectURL(blobUrl);
      if (currentAudio === audio) currentAudio = null;
      if (gen !== playbackGeneration) return;
      if (htmlAudioQueue.length > 0) {
        drainHtmlAudioQueue(gen);
      } else {
        onPlaybackDrained();
      }
    };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(done);
  }

  function enqueueAudioBuffer(arrayBuffer) {
    pauseVoicePlayer();
    const gen = playbackGeneration;
    unlockAudio();
    if (!audioCtx) {
      htmlAudioQueue.push(arrayBuffer);
      drainHtmlAudioQueue(gen);
      return;
    }

    // Chain decodes sequentially so sentences are always scheduled in arrival order
    decodeChain = decodeChain.then(async () => {
      if (gen !== playbackGeneration) return;
      try {
        if (audioCtx.state !== "running") {
          await audioCtx.resume().catch(() => {});
        }
        // Fallback to HTML <audio> queue if OS kept AudioContext suspended while screen-locked
        if (audioCtx.state !== "running") {
          htmlAudioQueue.push(arrayBuffer);
          drainHtmlAudioQueue(gen);
          return;
        }
        const audioBuf = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
        if (gen !== playbackGeneration) return;
        const src = audioCtx.createBufferSource();
        src.buffer = audioBuf;
        src.connect(ensureTtsOutputNode() || audioCtx.destination);
        const now = audioCtx.currentTime;
        const startAt = Math.max(now + 0.015, nextPlayTime);
        nextPlayTime = startAt + audioBuf.duration;
        activeSources.add(src);
        isPlaying = true;
        updateOrbUI();
        src.onended = () => {
          activeSources.delete(src);
          if (gen === playbackGeneration) onPlaybackDrained();
        };
        src.start(startAt);
      } catch (err) {
        console.warn("WebAudio decode/play failed, using HTML Audio fallback:", err);
        if (gen === playbackGeneration) {
          htmlAudioQueue.push(arrayBuffer);
          drainHtmlAudioQueue(gen);
        }
      }
    });
  }

  function enqueueAudio(url) {
    const gen = playbackGeneration;
    fetch(apiUrl(url))
      .then((r) => r.arrayBuffer())
      .then((buf) => {
        if (gen === playbackGeneration) enqueueAudioBuffer(buf);
      })
      .catch(() => {});
  }

  // --- Cancel Recording / STT / Bad Transcription Turn ---
  function cancelActiveWork(opts = {}) {
    const { playChime = false, allowUndoCompleted = false, silentNote = false } = opts;
    let didCancel = false;

    if (pttTailTimer) {
      clearTimeout(pttTailTimer);
      pttTailTimer = null;
    }

    if (isRecording) {
      speechDetected = false;
      speechMs = 0;
      silenceMs = 0;
      stopRecordingClip(true);
      didCancel = true;
    }

    if (isTranscribing && sttAbortController) {
      try { sttAbortController.abort(); } catch (_) {}
      sttAbortController = null;
      isTranscribing = false;
      didCancel = true;
    }

    if (isTurnActive || isPlaying || (allowUndoCompleted && lastTurnCanUndo)) {
      stopPlayback(false);
      isTurnActive = false; syncNativeAudio();
      currentAssistantBubble = null;
      clearToolGroup();
      clearLastTurnUndoButton();
      for (const node of lastTurnNodes) {
        try { node.remove(); } catch (_) {}
      }
      lastTurnNodes = [];
      lastTurnCanUndo = false;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "cancel_turn" }));
      }
      if (!silentNote) {
        addMessage("system", "✕ Cancelled transcription");
      }
      didCancel = true;
    }

    if (didCancel) {
      stopWorkingBanner();
      if (playChime) playCancelChime();
      haptic([20, 30, 20]);
      showTransientCancelStatus(silentNote ? "Editing…" : "Cancelled");
      updateOrbUI();
      updateEmptyWelcome();
    }
    return didCancel;
  }

  // --- WebSocket ---
  function connectWS() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
    connDot.className = "dot";
    setStatus("idle", "Connecting…");
    ws = new WebSocket(wsUrl());
    ws.binaryType = "arraybuffer";

    ws.onopen = () => {
      wsRetryCount = 0;
      offlineStandaloneOffered = false;
      connDot.className = "dot connected";
      if (mode === "live" && liveCallActive) {
        setStatus(liveCallPaused ? "idle" : "listening", liveCallPaused ? "Live · Muted" : "Live · Listening");
      } else {
        setStatus("idle", "Ready");
      }
      ws.send(JSON.stringify({
        type: "init",
        model: prefs.model,
        voice: prefs.voice,
        speed: prefs.speed,
        verbosity: prefs.verbosity,
        temperature: prefs.temperature,
        allow_subagents: prefs.allowSubagents && !subagentsBlocked,
        subagent_model: prefs.subagentModel,
        subagent_timeout_s: prefs.subagentTimeoutS,
        tool_fillers: prefs.toolFillers,
        thinking: prefs.thinking,
        persona_mode: prefs.personaMode,
        auto_model_routing: prefs.autoModelRouting,
        auto_log_drives: prefs.autoLogDrives,
        custom_instructions: prefs.customInstructions,
        voice_replies: !replyAudioMuted,
        session_id: currentSessionId || null,
      }));
      // Flush any offline-queued voice clips or text turns once connected
      setTimeout(flushOfflineQueues, 250);
    };

    ws.onclose = () => {
      connDot.className = "dot error";
      isTurnActive = false; syncNativeAudio();
      stopWorkingBanner();
      updateOrbUI();
      // Exponential backoff 2s -> 30s (with jitter); reset on a successful open
      wsRetryCount = Math.min(wsRetryCount + 1, 8);
      setStatus("idle", wsRetryCount >= 4 ? "Reconnecting… server may be down" : "Reconnecting…");
      if (wsRetryCount >= 4 && !offlineStandaloneOffered && !document.hidden) {
        offlineStandaloneOffered = true;
        try {
          const sysEl = addMessage("system", "📡 Can't reach the server. Still reconnecting…");
          if (window.PinoutNative && typeof window.PinoutNative.goStandalone === "function") {
            const saBtn = document.createElement("button");
            saBtn.type = "button";
            saBtn.className = "msg-undo-btn";
            saBtn.style.marginLeft = "8px";
            saBtn.textContent = "⚡ Switch to Standalone";
            saBtn.addEventListener("click", () => {
              try {
                window.PinoutNative?.goStandalone?.();
              } catch (_) {}
            });
            sysEl.appendChild(saBtn);
          }
        } catch (_) {}
      }
      clearTimeout(reconnectTimer);
      const delay = Math.min(30000, 2000 * Math.pow(1.7, wsRetryCount - 1)) * (0.8 + Math.random() * 0.4);
      reconnectTimer = setTimeout(connectWS, delay);
    };

    ws.onerror = () => {
      connDot.className = "dot error";
    };

    ws.onmessage = (ev) => {
      // Binary frame: raw WAV audio pushed directly over WebSocket
      if (ev.data instanceof ArrayBuffer) {
        pendingAudioMeta = null;
        if (liveCallActive && liveCallPaused) return;
        try { currentTurnWavChunks.push(ev.data.slice(0)); } catch (_) {}
        if (!replyAudioMuted) enqueueAudioBuffer(ev.data);
        return;
      }
      let msg;
      try { msg = JSON.parse(ev.data); } catch (_) { return; }

      if (msg.type === "pong") {
        return;
      } else if (msg.type === "audio_meta") {
        pendingAudioMeta = msg;
      } else if (msg.type === "metrics") {
        updateLatencyHUD(msg);
      } else if (msg.type === "session") {
        currentSessionId = msg.session_id || "";
        sessionSub.textContent = `${msg.session_id ? msg.title : "New Call"} · ${window.paiLocal ? "Saved on this phone" : "Synced to Hermes"}`;
      } else if (msg.type === "session_loaded") {
        currentSessionId = msg.session_id || "";
        sessionSub.textContent = `${msg.title} · ${window.paiLocal ? "Saved on this phone" : "Synced to Hermes"}`;
        transcriptEl.innerHTML = "";
        currentAssistantBubble = null;
        clearToolGroup();
        clearLastTurnUndoButton();
        lastTurnNodes = [];
        lastTurnCanUndo = false;
        isTurnActive = false; syncNativeAudio();
        updateOrbUI();
        for (const m of msg.messages || []) {
          const imgUrls = Array.isArray(m.image_urls)
            ? m.image_urls.map((u) => (u.startsWith("http") ? u : apiUrl(u)))
            : [];
          const b = addMessage(m.role === "user" ? "user" : "assistant", m.content, { imageUrls: imgUrls });
          if (m.role !== "user" && m.content) {
            renderFormattedAssistantBubble(b, m.content);
            lastAssistantText = m.content;
            lastCompletedAssistantBubble = b;
            updateDriveLastReply(m.content);
          }
        }
        if (lastAssistantText) {
          if (replayLastBtn) replayLastBtn.style.display = "inline-flex";
          if (driveReplyReplayBtn) { driveReplyReplayBtn.style.display = "inline-flex"; driveReplyReplayBtn.textContent = "🔊 Replay"; }
        }
        updateEmptyWelcome();
        smartScrollTranscript(true);
        showToast("Resumed session", "accent", 2000);
      } else if (msg.type === "model") {
        showToast(`🧠 Model: ${msg.model}`, "accent", 2200);
      } else if (msg.type === "failover") {
        showToast(`⚡ ${msg.from} unavailable — using ${msg.to}`, "warn", 3200);
      } else if (msg.type === "turn_cancelled") {
        isTurnActive = false; syncNativeAudio();
        stopWorkingBanner();
        currentAssistantBubble = null;
        clearToolGroup();
        updateOrbUI();
      } else if (msg.type === "status") {
        if (liveCallActive && liveCallPaused) {
          if (msg.state === "idle") {
            isTurnActive = false; syncNativeAudio();
            stopWorkingBanner();
          }
          setStatus("idle", "Live · Muted");
          updateOrbUI();
          return;
        }
        if (msg.state === "thinking" || msg.state === "tool" || msg.state === "speaking") {
          isTurnActive = true; syncNativeAudio();
          const badge = msg.state === "tool" ? "TOOL" : msg.state === "speaking" ? "SPEAKING" : "WORKING";
          const detail = msg.detail || msg.state;
          startWorkingBanner(badge, detail);
          setStatus(msg.state, msg.state === "thinking" ? `⚙️ Working · ${detail}` : detail);
        } else if (msg.state === "idle") {
          isTurnActive = false; syncNativeAudio();
          stopWorkingBanner();
          if (msg.detail === "Cancelled") {
            showTransientCancelStatus("Cancelled");
          } else if (mode === "live" && liveCallActive && !isPlaying && !isRecording && !isTranscribing) {
            setStatus(liveCallPaused ? "idle" : "listening", liveCallPaused ? "Live · Muted" : "Live · Listening");
          } else if (!isPlaying && !isRecording && !isTranscribing) {
            setStatus("idle", msg.detail || "Ready");
          }
        } else {
          setStatus(msg.state, msg.detail || msg.state);
        }
        updateOrbUI();
      } else if (msg.type === "assistant_reset") {
        if (currentAssistantBubble) {
          currentAssistantBubble.textContent = "";
        }
      } else if (msg.type === "assistant_delta") {
        if (!currentAssistantBubble) {
          currentAssistantBubble = addMessage("assistant", "", { trackTurn: lastTurnCanUndo });
        }
        currentAssistantBubble.textContent += msg.text;
        updateDriveLastReply(currentAssistantBubble.textContent);
        smartScrollTranscript(false);
      } else if (msg.type === "assistant_done") {
        stopWorkingBanner();
        const doneMeta = (typeof msg.elapsed_s === "number" || typeof msg.tools_used === "number")
          ? { elapsed_s: msg.elapsed_s, tools_used: msg.tools_used || 0 }
          : null;
        let bubble = null;
        if (msg.source === "tower") {
          bubble = addMessage("tower", "");
          renderFormattedAssistantBubble(bubble, msg.text || "", `${msg.model || "Sub-Agent"}: `, doneMeta);
        } else if (currentAssistantBubble) {
          bubble = currentAssistantBubble;
          renderFormattedAssistantBubble(bubble, msg.text || "", "", doneMeta);
        } else {
          bubble = addMessage("assistant", "", { trackTurn: lastTurnCanUndo });
          renderFormattedAssistantBubble(bubble, msg.text || "", "", doneMeta);
        }
        if (msg.text) {
          lastAssistantText = msg.text;
          updateDriveLastReply(msg.text);
          pushContextSnippet(msg.text);
        }
        lastCompletedAssistantBubble = bubble;
        if (currentTurnWavChunks.length > 0) {
          finalizeTurnVoiceNote(bubble, msg.text || lastAssistantText);
        } else if (msg.text && replayLastBtn) {
          replayLastBtn.style.display = "inline-flex";
          if (driveReplyReplayBtn) driveReplyReplayBtn.style.display = "inline-flex";
        }
        currentAssistantBubble = null;
        clearToolGroup();
      } else if (msg.type === "audio") {
        if (liveCallActive && liveCallPaused) return;
        const gen = playbackGeneration;
        fetch(apiUrl(msg.url))
          .then((r) => r.arrayBuffer())
          .then((buf) => {
            if (gen === playbackGeneration) {
              try { currentTurnWavChunks.push(buf.slice(0)); } catch (_) {}
              if (!replyAudioMuted) enqueueAudioBuffer(buf);
            }
          })
          .catch(() => {});
      } else if (msg.type === "nav_start") {
        const dest = (msg.destination || "").trim();
        if (dest) {
          plotCockpitDestination(dest, { openMapView: true, launchGmaps: !!msg.use_google_maps });
        }
      } else if (msg.type === "nav_stop") {
        stopActiveNavigation();
        showToast("Navigation cancelled", "accent", 1600);
      } else if (msg.type === "tool_call") {
        let preText = "";
        if (currentAssistantBubble) {
          preText = (currentAssistantBubble.textContent || "").trim();
          const idx = lastTurnNodes.indexOf(currentAssistantBubble);
          if (idx >= 0) lastTurnNodes.splice(idx, 1);
          try { currentAssistantBubble.remove(); } catch (_) {}
          currentAssistantBubble = null;
        }
        const argHint = msg.args?.query || msg.args?.path || msg.args?.command || msg.args?.url || msg.args?.name || msg.args?.tool_name || msg.args?.signal_query || msg.args?.action || msg.args?.mode || "";
        const shortHint = String(argHint).length > 48 ? String(argHint).slice(0, 46) + "…" : String(argHint);
        const label = `${msg.name}${shortHint ? `: "${shortHint}"` : ""}`;
        appendToolActivity(label, preText);
      } else if (msg.type === "tower_job") {
        const subLbl = msg.model || prefs.subagentModel || "Sub-Agent";
        if (msg.status === "started") {
          activeTowerJobs++;
          towerPill.style.display = "inline-block";
          towerPill.textContent = `${subLbl} (${activeTowerJobs}) working… ✕`;
          syncStatusRowVisibility();
          showToast(`🚀 ${subLbl} started: ${msg.task}`, "accent", 2800);
        } else {
          activeTowerJobs = Math.max(0, activeTowerJobs - 1);
          towerPill.style.display = activeTowerJobs > 0 ? "inline-block" : "none";
          syncStatusRowVisibility();
          if (activeTowerJobs > 0) towerPill.textContent = `${subLbl} (${activeTowerJobs}) working… ✕`;
          if (msg.status === "cancelled") showToast(`⏹ Stopped ${subLbl} sub-agent`, "warn", 2400);
          else if (msg.status === "error") addMessage("system", `⚠️ ${subLbl} error: ${msg.summary}`);
        }
      } else if (msg.type === "error") {
        isTurnActive = false; syncNativeAudio();
        stopWorkingBanner();
        updateOrbUI();
        addMessage("system", `⚠️ ${msg.message}`);
        currentAssistantBubble = null;
        clearToolGroup();
      }
    };
  }

  // --- Multi-Photo & PDF Attachment + Android Share Target ---
  function clearPendingPhoto() {
    pendingAttachments = [];
    renderAttachStrip();
  }

  function renderAttachStrip() {
    if (!attachStrip) return;
    attachStrip.innerHTML = "";
    if (!pendingAttachments.length) {
      attachStrip.style.display = "none";
      if (photoBtn) photoBtn.classList.remove("has-photo");
      return;
    }
    attachStrip.style.display = "flex";
    if (photoBtn) photoBtn.classList.add("has-photo");

    pendingAttachments.forEach((att, idx) => {
      const chip = document.createElement("div");
      chip.className = "attach-chip";
      if (att.preview_url) {
        const img = document.createElement("img");
        img.src = att.preview_url.startsWith("http") || att.preview_url.startsWith("blob:") ? att.preview_url : apiUrl(att.preview_url);
        img.alt = att.filename || "Attachment";
        chip.appendChild(img);
      }
      const lbl = document.createElement("span");
      lbl.className = "attach-chip-label";
      lbl.textContent = att.kind === "pdf" ? `📄 ${att.filename || "PDF"} (${att.pages || 1}p)` : (att.filename || `Photo ${idx + 1}`);
      chip.appendChild(lbl);

      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "attach-chip-rm";
      rm.title = "Remove";
      rm.textContent = "✕";
      rm.addEventListener("click", () => {
        pendingAttachments.splice(idx, 1);
        renderAttachStrip();
      });
      chip.appendChild(rm);
      attachStrip.appendChild(chip);
    });

    const hint = document.createElement("span");
    hint.className = "attach-hint";
    hint.textContent = `${pendingAttachments.length}/4 · speak, type, or Send`;
    attachStrip.appendChild(hint);
  }

  function resizeImageToJpegBlob(file, maxDim = 1280, quality = 0.85) {
    return new Promise((resolve) => {
      const img = new Image();
      const objUrl = URL.createObjectURL(file);
      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(
            (blob) => {
              URL.revokeObjectURL(objUrl);
              resolve(blob || file);
            },
            "image/jpeg",
            quality
          );
        } catch (_) {
          URL.revokeObjectURL(objUrl);
          resolve(file);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      };
      img.src = objUrl;
    });
  }

  async function handleFilesSelected(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length || isUploadingPhoto) return;
    isUploadingPhoto = true;
    const prevStatus = statusPill.textContent;
    setStatus("thinking", `Uploading ${files.length > 1 ? files.length + " files" : "file"}…`);
    try {
      for (const file of files) {
        if (pendingAttachments.length >= 4) break;
        const isPdf = (file.type || "").toLowerCase() === "application/pdf" || (file.name || "").toLowerCase().endsWith(".pdf");
        const uploadBlob = isPdf ? file : await resizeImageToJpegBlob(file, 1280, 0.85);
        const fd = new FormData();
        fd.append("file", uploadBlob, isPdf ? (file.name || "doc.pdf") : (file.name || "photo.jpg"));
        const resp = await fetch(apiUrl("api/upload-attachment"), { method: "POST", body: fd });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
        pendingAttachments.push({
          kind: data.kind || "image",
          filename: data.filename || file.name || "Photo",
          image_ids: data.image_ids || (data.image_id ? [data.image_id] : []),
          urls: data.urls || (data.url ? [data.url] : []),
          preview_url: data.preview_url || data.url || "",
          doc_text: data.doc_text || "",
          pages: data.pages || 0,
        });
        renderAttachStrip();
      }
      if (autoPromptAfterPhoto && pendingAttachments.length) {
        const prompt = autoPromptAfterPhoto;
        autoPromptAfterPhoto = "";
        sendUserText(prompt, { fromVoice: false });
        return;
      }
      setStatus(mode === "live" && liveCallActive && !liveCallPaused ? "listening" : "idle", prevStatus || "Ready");
    } catch (err) {
      autoPromptAfterPhoto = "";
      addMessage("system", `⚠️ Attachment upload failed: ${err.message}`);
      setStatus("idle", "Ready");
    } finally {
      isUploadingPhoto = false;
    }
  }

  async function checkIncomingShare() {
    const params = new URLSearchParams(location.search);
    const shareId = params.get("share");
    if (!shareId) return;
    try {
      history.replaceState({}, "", location.pathname);
      const r = await fetch(apiUrl(`api/share/${encodeURIComponent(shareId)}`));
      if (!r.ok) return;
      const data = await r.json();
      if (Array.isArray(data.attachments) && data.attachments.length) {
        for (const a of data.attachments) {
          if (pendingAttachments.length < 4) pendingAttachments.push(a);
        }
        renderAttachStrip();
      }
      if (data.text) {
        textInput.value = data.text;
        textInput.focus();
      }
      addMessage("system", "📲 Loaded shared item from Android — speak, type, or tap Send.");
    } catch (_) {}
  }

  if (photoBtn && photoInput) {
    photoBtn.addEventListener("click", () => {
      unlockAudio();
      autoPromptAfterPhoto = "";
      photoInput.value = "";
      photoInput.click();
    });
    photoInput.addEventListener("change", () => {
      if (photoInput.files && photoInput.files.length) handleFilesSelected(photoInput.files);
    });
  }

  function updateOfflineBadge() {
    const total = offlineSttQueue.length + offlineTextQueue.length;
    try {
      localStorage.setItem("mv_offline_text_queue", JSON.stringify(offlineTextQueue.slice(0, 12)));
    } catch (_) {}
    if (offlineQueueBar) {
      offlineQueueBar.style.display = total > 0 ? "flex" : "none";
      if (offlineQueueText) {
        offlineQueueText.textContent = `📡 Queued — waiting for signal (${total})`;
      }
    }
    if (total > 0) {
      setStatus("thinking", `📡 Offline · ${total} queued`);
    }
  }
  if (clearOfflineQueueBtn) {
    clearOfflineQueueBtn.addEventListener("click", () => {
      offlineTextQueue.length = 0;
      offlineSttQueue.length = 0;
      try { localStorage.removeItem("mv_offline_text_queue"); } catch (_) {}
      updateOfflineBadge();
      showToast("Cleared offline queue", "accent", 1600);
    });
  }
  try {
    const savedQ = JSON.parse(localStorage.getItem("mv_offline_text_queue") || "[]");
    if (Array.isArray(savedQ) && savedQ.length) {
      for (const item of savedQ) {
        if (item && item.text) offlineTextQueue.push(item);
      }
      updateOfflineBadge();
    }
  } catch (_) {}

  async function flushOfflineQueues() {
    if (flushingOffline) return;
    if (!navigator.onLine) return;
    if (!offlineSttQueue.length && !offlineTextQueue.length) return;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    flushingOffline = true;
    try {
      while (offlineTextQueue.length && ws && ws.readyState === WebSocket.OPEN) {
        const item = offlineTextQueue.shift();
        sendUserText(item.text, item.opts);
      }
      while (offlineSttQueue.length && navigator.onLine && ws && ws.readyState === WebSocket.OPEN) {
        const clip = offlineSttQueue.shift();
        await uploadAndSendStt(clip.blob, { fromQueue: true });
      }
    } finally {
      flushingOffline = false;
    }
  }

  window.addEventListener("online", () => {
    wsRetryCount = 0;
    connectWS();
    setTimeout(flushOfflineQueues, 600);
  });

  function tryHandleVoiceCommand(rawText) {
    if (!prefs.voiceCmds) return false;
    const clean = (rawText || "").trim();
    if (!clean || clean.length > 130) return false;
    const norm = clean
      .toLowerCase()
      .replace(/[.!?,]+$/g, "")
      .replace(new RegExp("^(?:hey (?:" + wakeWords().map(escRe).join("|") + ")|" + wakeWords().map(escRe).join("|") + "|please|can you|could you|hey)\\s+", "g"), "")
      .replace(/^(?:please|can you|could you)\s+/g, "")
      .trim();

    // Voice-triggered Navigation commands (in-app 3D Turn-by-Turn by default, Google Maps on request)
    const gmapsMatch = norm.match(/^(?:google maps to|open google maps to) (.+)$/);
    if (gmapsMatch && gmapsMatch[1].trim().length >= 2) {
      const dest = gmapsMatch[1].trim();
      addMessage("system", `🧭 Launching Google Maps → ${dest}…`);
      plotCockpitDestination(dest, { openMapView: true, launchGmaps: true });
      playTone(540, 780, 0.09, 0.05);
      return true;
    }
    const navMatch = norm.match(/^(?:navigate(?: me)? to|take me to|directions to|get directions to|drive(?: me)? to|route(?: me)? to|head to|go to) (.+)$/);
    if (navMatch && navMatch[1].trim().length >= 2) {
      const dest = navMatch[1].trim();
      addMessage("system", `🧭 Starting 3D Turn-by-Turn Navigation → ${dest}…`);
      plotCockpitDestination(dest, { openMapView: true, launchGmaps: false });
      playTone(540, 780, 0.09, 0.05);
      return true;
    }
    if (/^(end navigation|stop navigation|cancel navigation|cancel route|stop route|end route|clear route)$/.test(norm)) {
      stopActiveNavigation();
      addMessage("system", "🧭 Navigation ended.");
      playTone(420, 300, 0.08, 0.05);
      return true;
    }
    const mapShowMatch = norm.match(/^(?:show|find|map) (.+?)(?: on (?:the )?map)?$/);
    if (mapShowMatch && /on (?:the )?map$/.test(norm)) {
      const dest = mapShowMatch[1].trim();
      addMessage("system", `🗺️ Plotting ${dest} on Cockpit Map…`);
      plotCockpitDestination(dest, { openMapView: true, launchGmaps: false });
      playTone(520, 720, 0.08, 0.05);
      return true;
    }
    if (/^(open map|show map|cockpit map|drive map)$/.test(norm)) {
      if (!document.body.classList.contains("drive-mode") && driveViewBtn) driveViewBtn.click();
      driveDeckStyle = "map";
      localStorage.setItem("mv_drive_deck_style", "map");
      renderDriveGaugeDeck(lastObdTelemetry);
      playTone(520, 700, 0.08, 0.05);
      return true;
    }

    if (/^(cancel that|scratch that|undo that|never ?mind|forget that)$/.test(norm)) {
      cancelActiveWork({ playChime: true, allowUndoCompleted: true });
      return true;
    }
    if (/^(repeat that|say that again|replay that)$/.test(norm)) {
      if (lastAssistantText) {
        replayText(lastAssistantText, null);
      } else {
        addMessage("system", "Nothing to repeat yet.");
      }
      return true;
    }
    if (/^(save that|save that to( the)? vault|save note)$/.test(norm)) {
      if (lastAssistantText) {
        const title = lastAssistantText.split(/[.!?\n]/)[0].trim().slice(0, 52) || "PinoutAI Note";
        saveToVault({ title, content: lastAssistantText, sessionId: currentSessionId });
        playTone(620, 820, 0.08, 0.05);
      }
      return true;
    }
    if (/^(mute|mute mic|pause call|pause listening)$/.test(norm)) {
      if (liveCallActive) pauseLiveCall();
      return true;
    }
    const obdMatch = norm.match(/^(start|turn on|enable|stop|turn off|disable) (?:car )?obd$/);
    if (obdMatch) {
      const enable = /^(start|turn on|enable)$/.test(obdMatch[1]);
      setObdEnabled(enable);
      playTone(enable ? 500 : 420, enable ? 700 : 320, 0.08, 0.05);
      return true;
    }
    const mdlMatch = norm.match(/^(?:switch to|use) ()$/);
    if (mdlMatch) {
      const map = {
        
        
        
        
        
        
        
        
        
        
      };
      const target = map[mdlMatch[1]];
      if (target) {
        selectModelById(target);
        playTone(540, 740, 0.08, 0.05);
        return true;
      }
    }
    return false;
  }

  function sendUserText(text, opts = {}) {
    const clean = (text || "").trim();
    const attached = pendingAttachments.slice();
    if (!clean && !attached.length) return;
    // Ensure background keepalive + MediaSession are active BEFORE sending so locking
    // the screen right after a prompt NEVER freezes the tab or drops PinoutAI's reply!
    activateBackgroundSession("Thinking…");
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      if (offlineTextQueue.length < 5) {
        offlineTextQueue.push({ text: clean, opts });
        updateOfflineBadge();
      }
      addMessage("system", "📡 Connection dropped — queued your message and reconnecting…");
      connectWS();
      return;
    }
    if (attached.length) {
      pendingAttachments = [];
      renderAttachStrip();
    }
    clearLastTurnUndoButton();
    lastTurnNodes = [];
    lastTurnCanUndo = true;
    lastVoiceTranscript = clean;
    isTurnActive = true; syncNativeAudio();
    currentAssistantBubble = null;
    clearToolGroup();

    const imageIds = [];
    const imageUrls = [];
    const docParts = [];
    for (const a of attached) {
      for (const id of (a.image_ids || [])) {
        if (imageIds.length < 4) imageIds.push(id);
      }
      for (const u of (a.urls || [])) {
        imageUrls.push(u.startsWith("http") ? u : apiUrl(u));
      }
      if (a.doc_text) docParts.push(`[${a.filename || "PDF"}]\n${a.doc_text}`);
    }

    const displayText = opts.displayText || clean || (docParts.length ? "Analyze attached PDF" : imageUrls.length > 1 ? "Analyze these photos" : "Analyze this photo");
    addMessage("user", displayText, {
      withUndo: !!opts.fromVoice,
      trackTurn: true,
      imageUrls,
    });
    if (clean) pushContextSnippet(clean);
    const payload = { type: "user_text", text: clean };
    if (imageIds.length) payload.image_ids = imageIds;
    if (docParts.length) payload.doc_text = docParts.join("\n\n");
    currentTurnWavChunks = [];
    ws.send(JSON.stringify(payload));
    const initDetail = imageIds.length ? "👁️ Analyzing visual…" : (prefs.model || "Thinking…");
    startWorkingBanner("WORKING", initDetail);
    setStatus("thinking", `⚙️ Working · ${initDetail}`);
    updateOrbUI();
  }

  // --- Mic + Pre-Roll PCM Capture + Anti-Aliased 16kHz Resampler + Audio-Thread VAD + STT ---
  function encodeWav16k(chunks, inputRate) {
    let totalLen = 0;
    for (const c of chunks) totalLen += c.length;
    if (totalLen === 0) return null;

    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.length;
    }

    // Anti-aliased Blackman-windowed sinc resampling to 16kHz mono Int16 PCM
    // (eliminates high-frequency aliasing that mangled consonants & technical words)
    const targetRate = 16000;
    const ratio = inputRate / targetRate;
    const outLen = Math.max(1, Math.floor(merged.length / ratio));
    const buf = new ArrayBuffer(44 + outLen * 2);
    const view = new DataView(buf);

    const writeStr = (pos, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + outLen * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // mono
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, outLen * 2, true);

    let pos = 44;
    if (Math.abs(ratio - 1.0) < 1e-4) {
      for (let i = 0; i < outLen; i++) {
        const s = Math.max(-1, Math.min(1, merged[i]));
        view.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        pos += 2;
      }
    } else {
      // Cutoff at 7200 Hz (0.45 * 16kHz) relative to inputRate
      const fc = 0.45 / Math.max(1.0, ratio);
      const halfWidth = Math.max(4, Math.min(16, Math.ceil(4 * ratio)));
      const invTwoHalf = 1 / (2 * halfWidth);
      const twoPi = 2 * Math.PI;
      const fourPi = 4 * Math.PI;

      for (let i = 0; i < outLen; i++) {
        const center = i * ratio;
        const centerFloor = Math.floor(center);
        const start = Math.max(0, centerFloor - halfWidth);
        const end = Math.min(merged.length - 1, centerFloor + halfWidth);
        let acc = 0;
        let wSum = 0;
        for (let j = start; j <= end; j++) {
          const dx = j - center;
          const x = 2 * fc * dx;
          const sinc = Math.abs(x) < 1e-6 ? 1.0 : Math.sin(Math.PI * x) / (Math.PI * x);
          const t = (dx + halfWidth) * invTwoHalf;
          const win = 0.42 - 0.5 * Math.cos(twoPi * t) + 0.08 * Math.cos(fourPi * t);
          const w = sinc * win;
          acc += merged[j] * w;
          wSum += w;
        }
        const rawSample = wSum > 1e-6 ? acc / wSum : 0;
        const s = Math.max(-1, Math.min(1, rawSample));
        view.setInt16(pos, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        pos += 2;
      }
    }
    return new Blob([buf], { type: "audio/wav" });
  }

  function beginPcmCaptureSync(includePreRoll) {
    isRecording = true;
    setStatus("listening", "Listening…");
    updateOrbUI();
    pcmCaptureChunks = includePreRoll ? preRollChunks.slice() : [];
    preRollChunks.length = 0;
    preRollSamples = 0;
    pcmCapturing = true;
  }

  function handleAudioFrame(pcmChunk, rms) {
    lastMicRms = rms;
    // Live calibration & Settings meter preview
    if (isCalibrating) {
      calSamples.push(rms);
    }
    if (!document.hidden && settingsModal && settingsModal.classList.contains("open") && calLevelFill) {
      const baseT = VAD_THRESHOLDS[prefs.vadLevel] || 0.022;
      const multC = ADAPTIVE_MULTS[prefs.vadLevel] || 2.8;
      const curThresh = prefs.adaptiveVad ? Math.max(baseT * 0.55, noiseFloorRms * multC) : baseT;
      const toPct = (v) => Math.max(1, Math.min(99, (v / 0.12) * 100));
      calLevelFill.style.width = `${toPct(rms)}%`;
      if (calFloorMark) calFloorMark.style.left = `${toPct(noiseFloorRms)}%`;
      if (calThreshMark) calThreshMark.style.left = `${toPct(curThresh)}%`;
      if (calReadout && !isCalibrating) {
        calReadout.textContent = `Mic ${(rms * 1000).toFixed(0)} · Floor ${(noiseFloorRms * 1000).toFixed(0)} · Trig ${(curThresh * 1000).toFixed(0)}`;
      }
    }

    // Keep WebSocket alive even while Live Call is muted/paused!
    if (liveCallActive) {
      pingFrameCounter++;
      if (pingFrameCounter >= WS_PING_FRAMES) {
        pingFrameCounter = 0;
        if (keepAliveAudio && keepAliveAudio.paused && performance.now() > keepAliveProgrammaticUntil) {
          keepAliveProgrammaticUntil = performance.now() + 450;
          keepAliveAudio.play().catch(() => {});
        }
        if (ws && ws.readyState === WebSocket.OPEN) {
          try { ws.send(JSON.stringify({ type: "ping" })); } catch (_) {}
        } else if (!ws || ws.readyState === WebSocket.CLOSED) {
          connectWS();
        }
      }
    }

    if (liveCallActive && liveCallPaused) return;

    const maxPreRollSamples = Math.ceil((PRE_ROLL_MS / 1000) * micSampleRate);
    if (pcmCapturing) {
      pcmCaptureChunks.push(pcmChunk);
    } else {
      preRollChunks.push(pcmChunk);
      preRollSamples += pcmChunk.length;
      while (preRollSamples > maxPreRollSamples && preRollChunks.length > 1) {
        const dropped = preRollChunks.shift();
        preRollSamples -= dropped.length;
      }
    }

    // Update meter only while screen is visible (avoid wasted DOM work when locked)
    if (!document.hidden && (isRecording || (liveCallActive && !liveCallPaused))) {
      meterFill.style.width = `${Math.min(100, rms * 900)}%`;
    }

    if (!liveCallActive) return;

    // Audio-clock Adaptive Noise-Floor VAD (no requestAnimationFrame dependency — works with screen locked!)
    const chunkMs = (pcmChunk.length / micSampleRate) * 1000;
    const baseThresh = VAD_THRESHOLDS[prefs.vadLevel] || 0.022;
    if (!isPlaying && !isRecording && !isTranscribing) {
      const alpha = rms < noiseFloorRms ? 0.08 : 0.015;
      noiseFloorRms = Math.max(0.0025, Math.min(0.055, noiseFloorRms * (1 - alpha) + rms * alpha));
    }
    const mult = ADAPTIVE_MULTS[prefs.vadLevel] || 2.8;
    const thresh = prefs.adaptiveVad ? Math.max(baseThresh * 0.55, noiseFloorRms * mult) : baseThresh;

    // Without echo cancelling, what's buffered during a reply is mostly the reply itself.
    if (isPlaying && nativeMicOn) {
      preRollChunks.length = 0;
      preRollSamples = 0;
    }
    if (isPlaying) {
      if (prefs.bargeIn && !nativeMicOn && rms >= thresh * 1.8) {
        bargeInMs += chunkMs;
        if (bargeInMs >= BARGE_IN_HOLD_MS) {
          bargeInMs = 0;
          stopPlayback(true);
          speechMs = chunkMs;
          silenceMs = 0;
          speechDetected = true;
          beginPcmCaptureSync(true);
        }
      } else {
        bargeInMs = 0;
      }
      return;
    }

    bargeInMs = 0;
    if (isTranscribing || performance.now() < postPlaybackHoldUntil) return;

    if (rms >= thresh) {
      silenceMs = 0;
      if (!isRecording) {
        speechMs = chunkMs;
        speechDetected = true;
        beginPcmCaptureSync(true);
      } else {
        speechMs += chunkMs;
      }
    } else if (isRecording && speechDetected) {
      silenceMs += chunkMs;
      speechMs += chunkMs;
      const pauseLimit = Math.max(600, prefs.silenceMs || 1100);
      if (silenceMs >= pauseLimit) {
        const dur = speechMs - silenceMs;
        speechDetected = false;
        silenceMs = 0;
        speechMs = 0;
        if (dur >= MIN_SPEECH_MS) {
          stopRecordingClip(false);
        } else {
          // Too brief (cough/bump) — discard
          stopRecordingClip(true);
        }
      }
    }
  }

  function releaseMic() {
    if (nativeMicOn) { nativeMicOn = false; window.PinoutNative.stopMic(); }
    pcmCapturing = false;
    pcmCaptureChunks = [];
    preRollChunks.length = 0;
    preRollSamples = 0;
    hasPcmTap = false;
    if (vadWorkletNode) {
      try { vadWorkletNode.port.onmessage = null; vadWorkletNode.disconnect(); } catch (_) {}
      vadWorkletNode = null;
    }
    if (pcmProcessor) {
      try { pcmProcessor.onaudioprocess = null; pcmProcessor.disconnect(); } catch (_) {}
      pcmProcessor = null;
    }
    if (pcmMuteGain) {
      try { pcmMuteGain.disconnect(); } catch (_) {}
      pcmMuteGain = null;
    }
    if (analyser) {
      try { analyser.disconnect(); } catch (_) {}
      analyser = null;
    }
    if (micSourceNode) {
      try { micSourceNode.disconnect(); } catch (_) {}
      micSourceNode = null;
    }
    if (micStream) {
      try {
        for (const t of micStream.getTracks()) t.stop();
      } catch (_) {}
      micStream = null;
    }
    notifyNativeMic(false);
  }

  // --- v285: music-aware mic sleep + native audio-focus discipline ---
  // While another app plays music the mic sleeps: getUserMedia closes, the core
  // service releases its audio focus, and Bluetooth stays on A2DP instead of
  // flipping to the headset profile (the "music through a phone" muffle). A tap
  // on the orb, the mute button, or a headphone-button press re-arms; the mic
  // also wakes itself once the music ends. A 14s follow-up window keeps the mic
  // open through natural conversation. Toggle: Settings → "Mic sleeps during music".
  function notifyNativeMic(active) {
    if (inApp()) return; // the native mic needs no focus; music is only ducked while speaking
    const M = window.PinoutNative;
    if (!M || typeof M.setMicActive !== "function") return;
    active = !!active;
    if (active === nativeMicActiveState) return;
    nativeMicActiveState = active;
    try { M.setMicActive(active); } catch (_) {}
  }

  function nativeMusicActive() {
    return new Promise((resolve) => {
      const M = window.PinoutNative;
      if (!M || typeof M.musicActive !== "function" || mode !== "live" || !liveCallActive) {
        resolve(false);
        return;
      }
      // Briefly pause our own keepalive stream so AudioService only reports
      // OTHER apps' music (our 18Hz keepalive would otherwise always count).
      const hadKeepAlive = !!(keepAliveAudio && !keepAliveAudio.paused);
      if (hadKeepAlive) {
        try {
          keepAliveProgrammaticUntil = performance.now() + 900;
          keepAliveAudio.pause();
        } catch (_) {}
      }
      setTimeout(() => {
        let active = false;
        try { active = !!M.musicActive(); } catch (_) { active = false; }
        if (hadKeepAlive) {
          try {
            keepAliveProgrammaticUntil = performance.now() + 900;
            keepAliveAudio.play().catch(() => {});
          } catch (_) {}
        }
        resolve(active);
      }, 340);
    });
  }

  function beginMicSleepState() {
    micSleeping = true;
    musicQuietTicks = 0;
    if (isRecording) stopRecordingClip(true);
    meterFill.style.width = "0%";
    setStatus("idle", "Live · 🎵 Music");
    updateOrbUI();
    updateMediaSession("Music");
  }

  function enterMicSleep(opts = {}) {
    if (micSleeping || !liveCallActive || liveCallPaused) return;
    beginMicSleepState();
    // Closes getUserMedia + releases native audio focus → music back to full volume
    releaseMic();
    if (opts.cue) playMuteCue(true);
    haptic([10, 30, 10]);
    showToast("🎵 Music playing — mic asleep. Tap to arm.", "accent", 3000);
  }

  function wakeMicFromSleep(opts = {}) {
    if (!micSleeping || !liveCallActive) return;
    const { playCue = true } = opts;
    micSleeping = false;
    musicQuietTicks = 0;
    liveCallPaused = false;
    // Open the 14s follow-up window so gate/keep-alive logic treats this as a conversation start
    wakeFollowupUntil = performance.now() + 14000;
    // Thump guard for the tap/earbud contact itself
    postPlaybackHoldUntil = performance.now() + 450;
    if (liveTimerPill) liveTimerPill.classList.remove("muted");
    unlockAudio();
    startKeepAliveAudio();
    ensureMic().then(() => {
      if (micSleeping) return; // hung up while opening
      setMicTracksEnabled(true);
      notifyNativeMic(true);
      setStatus("listening", "Live · Listening");
      updateOrbUI();
      updateMediaSession("Listening");
      haptic(14);
      if (playCue) playMuteCue(false);
    }).catch(() => {
      setStatus("listening", "Live · Listening");
      updateOrbUI();
    });
  }

  function startMicWatch() {
    endMicWatch();
    micWatchTimer = setInterval(micWatchTick, 4000);
  }

  function endMicWatch() {
    if (micWatchTimer) { clearInterval(micWatchTimer); micWatchTimer = null; }
  }

  async function micWatchTick() {
    if (!liveCallActive) { endMicWatch(); return; }
    if (micSleeping) {
      // No audio frames arrive while the mic sleeps, so keep the socket warm here
      if (ws && ws.readyState === WebSocket.OPEN) {
        try { ws.send(JSON.stringify({ type: "ping" })); } catch (_) {}
      } else if (!ws || ws.readyState === WebSocket.CLOSED) {
        connectWS();
      }
      if (!prefs.musicMicSleep) return;
      const active = await nativeMusicActive();
      if (!active) {
        musicQuietTicks++;
        // Two quiet ticks (~8s) before auto re-arm, so brief gaps don't flap
        if (musicQuietTicks >= 2) wakeMicFromSleep({ playCue: false });
      } else {
        musicQuietTicks = 0;
      }
      return;
    }
    if (liveCallPaused || isPlaying || isTurnActive || isTranscribing) return;
    if (performance.now() < wakeFollowupUntil) return; // conversation window open
    if (!prefs.musicMicSleep) return;
    const active = await nativeMusicActive();
    if (active) enterMicSleep();
  }

  // Native service reports audio-focus loss while the mic was open — let the
  // page decide whether that means music took over and the mic should sleep.
  window.__pinoutFocusLost = window.__mauriceFocusLost = () => {
    if (mode !== "live" || !liveCallActive || liveCallPaused || micSleeping) return;
    if (!prefs.musicMicSleep) return;
    nativeMusicActive().then((active) => { if (active) enterMicSleep(); });
  };

  async function ensureMic() {
    const stream = await ensureMicInner();
    if (stream) notifyNativeMic(liveCallActive && !micSleeping);
    return stream;
  }

  // 16-bit samples from the app's recorder, fed to the same speech detector as before.
  window.__mvPcm = (b64) => {
    if (!nativeMicOn || !micEnabled || !hasPcmTap) return;
    const bytes = atob(b64);
    const pcm = new Float32Array(bytes.length >> 1);
    let sum = 0;
    for (let i = 0; i < pcm.length; i++) {
      let v = bytes.charCodeAt(i * 2) | (bytes.charCodeAt(i * 2 + 1) << 8);
      if (v >= 32768) v -= 65536;
      pcm[i] = v / 32768;
      sum += pcm[i] * pcm[i];
    }
    handleAudioFrame(pcm, Math.sqrt(sum / (pcm.length || 1)));
  };

  async function ensureMicInner() {
    if (nativeMicOn && mode === "live") releaseMic();
    if (inApp() && mode !== "live") {
      if (nativeMicOn && micStream) return micStream;
      releaseMic();
      if (!window.PinoutNative.startMic()) throw new Error("Allow the microphone for PinoutAI, then try again.");
      nativeMicOn = true;
      micEnabled = true;
      micSampleRate = 16000;
      hasPcmTap = true;
      micStream = { active: true, getTracks: () => [], getAudioTracks: () => [] };
      return micStream;
    }
    unlockAudio();
    if (micStream && micStream.active && hasPcmTap) return micStream;
    releaseMic();

    micStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    const audioTrack = micStream.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.onended = () => {
        if (liveCallActive && !liveCallPaused && !document.hidden) {
          ensureMic().catch(() => {});
        }
      };
    }

    unlockAudio();
    micSampleRate = audioCtx.sampleRate || 48000;
    micSourceNode = audioCtx.createMediaStreamSource(micStream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    rmsBuf = new Float32Array(analyser.fftSize);
    micSourceNode.connect(analyser);

    pcmMuteGain = audioCtx.createGain();
    pcmMuteGain.gain.value = 0;

    // Prefer AudioWorkletNode (runs on dedicated audio thread; reliable on locked Android screens)
    if (audioCtx.audioWorklet && typeof AudioWorkletNode !== "undefined") {
      try {
        if (workletLoadedCtx !== audioCtx) {
          await audioCtx.audioWorklet.addModule(apiUrl("static/vad-worklet.js?v=3"));
          workletLoadedCtx = audioCtx;
        }
        vadWorkletNode = new AudioWorkletNode(audioCtx, "maurice-vad-processor");
        vadWorkletNode.port.onmessage = (ev) => {
          const data = ev.data;
          if (data && data.pcm) {
            handleAudioFrame(data.pcm, data.rms || 0);
          }
        };
        micSourceNode.connect(vadWorkletNode);
        vadWorkletNode.connect(pcmMuteGain);
        pcmMuteGain.connect(audioCtx.destination);
        hasPcmTap = true;
        return micStream;
      } catch (err) {
        console.warn("AudioWorklet unavailable, falling back to ScriptProcessor:", err);
      }
    }

    // Fallback: ScriptProcessorNode (still driven by Web Audio clock, not requestAnimationFrame)
    if (audioCtx.createScriptProcessor) {
      pcmProcessor = audioCtx.createScriptProcessor(2048, 1, 1);
      pcmProcessor.onaudioprocess = (ev) => {
        const input = ev.inputBuffer.getChannelData(0);
        const copy = new Float32Array(input.length);
        let sum = 0;
        for (let i = 0; i < input.length; i++) {
          const s = input[i];
          copy[i] = s;
          sum += s * s;
        }
        const rms = Math.sqrt(sum / input.length);
        handleAudioFrame(copy, rms);
      };
      micSourceNode.connect(pcmProcessor);
      pcmProcessor.connect(pcmMuteGain);
      pcmMuteGain.connect(audioCtx.destination);
      hasPcmTap = true;
    }
    return micStream;
  }

  function pickMimeType() {
    const cands = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
    for (const c of cands) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(c)) return c;
    }
    return "";
  }

  async function startRecordingClip(includePreRoll = false) {
    if (isRecording) return;
    const stream = await ensureMic();
    if (hasPcmTap) {
      beginPcmCaptureSync(includePreRoll);
      return;
    }

    // Fallback to MediaRecorder if neither AudioWorklet nor ScriptProcessor is available
    isRecording = true;
    setStatus("listening", "Listening…");
    updateOrbUI();
    recChunks = [];
    const mime = pickMimeType();
    mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recChunks.push(e.data);
    };
    mediaRecorder.onstop = async () => {
      const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
      recChunks = [];
      if (blob.size < 600) {
        if (mode === "live" && liveCallActive && !liveCallPaused) setStatus("listening", "Live · Listening");
        else setStatus("idle", "Ready");
        return;
      }
      await uploadAndSendStt(blob);
    };
    mediaRecorder.start();
  }

  function stopRecordingClip(discard = false) {
    if (!isRecording) return;
    isRecording = false;
    if (!liveCallActive) meterFill.style.width = "0%";
    updateOrbUI();

    if (hasPcmTap) {
      pcmCapturing = false;
      const chunks = pcmCaptureChunks;
      pcmCaptureChunks = [];
      if (mode !== "live" && !liveCallActive) releaseMic();
      if (discard || !chunks.length) {
        if (mode === "live" && liveCallActive) setStatus(liveCallPaused ? "idle" : "listening", liveCallPaused ? "Live · Paused" : "Live · Listening");
        else setStatus("idle", "Ready");
        return;
      }
      const wavBlob = encodeWav16k(chunks, micSampleRate);
      if (!wavBlob || wavBlob.size < 2000) {
        if (mode === "live" && liveCallActive) setStatus(liveCallPaused ? "idle" : "listening", liveCallPaused ? "Live · Paused" : "Live · Listening");
        else setStatus("idle", "Ready");
        return;
      }
      uploadAndSendStt(wavBlob);
      return;
    }

    if (!mediaRecorder) return;
    if (discard) recChunks = [];
    try {
      if (mediaRecorder.state !== "inactive") mediaRecorder.stop();
    } catch (_) {}
  }

  async function uploadAndSendStt(blob, opts = {}) {
    if (!navigator.onLine) {
      if (offlineSttQueue.length < 5) {
        offlineSttQueue.push({ blob });
        updateOfflineBadge();
      }
      addMessage("system", "📡 Offline — saved voice clip and will auto-send when signal returns.");
      return;
    }
    if (sttAbortController) {
      try { sttAbortController.abort(); } catch (_) {}
    }
    const controller = new AbortController();
    sttAbortController = controller;
    isTranscribing = true;
    if (mode === "live" && liveCallActive && !opts.fromQueue) playSentTick();
    startWorkingBanner("STT", opts.fromQueue ? "Transcribing queued clip…" : "Transcribing speech…");
    setStatus("thinking", opts.fromQueue ? "Transcribing queued clip…" : "Transcribing…");
    updateOrbUI();

    const fd = new FormData();
    const ext = blob.type.includes("wav") ? "wav" : blob.type.includes("mp4") ? "m4a" : blob.type.includes("ogg") ? "ogg" : "webm";
    fd.append("audio", blob, `speech.${ext}`);
    fd.append("stt_model", prefs.sttModel || "small.en");
    if (prefs.sttVocab) fd.append("vocab", prefs.sttVocab);
    if (recentContextSnippets.length) fd.append("context", recentContextSnippets.join(" "));
    try {
      const resp = await fetch(apiUrl("api/stt"), {
        method: "POST",
        body: fd,
        signal: controller.signal,
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (controller.signal.aborted) return;
      if (sttAbortController === controller) sttAbortController = null;
      isTranscribing = false;
      updateOrbUI();
      if (liveCallActive && liveCallPaused) {
        stopWorkingBanner();
        setStatus("idle", "Live · Muted");
        return;
      }

      if (typeof data.ms === "number") {
        lastSttMs = data.ms;
        const eng = String(data.engine || "");
        lastSttLabel = eng.includes("medium") ? "med" : eng.includes("small") ? "small" : eng.includes("base") ? "base" : "STT";
        updateLatencyHUD(null);
      }
      const heard = (data.text || "").trim();
      if (heard) {
        if (tryHandleVoiceCommand(heard)) {
          stopWorkingBanner();
          setStatus(
            mode === "live" && liveCallActive && !liveCallPaused ? "listening" : "idle",
            mode === "live" && liveCallActive && !liveCallPaused ? "Live · Listening" : "Ready"
          );
          return;
        }
        // Optional "Hey PinoutAI" Wake-Word Gate in Live Call (ignores ambient passengers/radio)
        if (prefs.wakeWordOnly && mode === "live" && liveCallActive) {
          const hasWake = new RegExp("\\b(" + wakeWords().map(escRe).join("|") + ")\\b", "i").test(heard);
          if (!hasWake && performance.now() > wakeFollowupUntil) {
            stopWorkingBanner();
            setStatus("listening", "Live · Say 'PinoutAI'…");
            return;
          }
          wakeFollowupUntil = performance.now() + 14000;
        }
        if (prefs.reviewBeforeSend && !document.hidden) {
          stopWorkingBanner();
          textInput.value = heard;
          textInput.focus();
          setStatus("idle", "Review & tap Send");
          return;
        }
        sendUserText(heard, { fromVoice: true });
      } else {
        stopWorkingBanner();
        setStatus(
          mode === "live" && liveCallActive && !liveCallPaused ? "listening" : "idle",
          mode === "live" && liveCallActive && !liveCallPaused ? "Live · Listening" : "Didn't catch that"
        );
      }
    } catch (err) {
      if (sttAbortController === controller) sttAbortController = null;
      isTranscribing = false;
      stopWorkingBanner();
      updateOrbUI();
      if (err && err.name === "AbortError") {
        return;
      }
      // Queue clip for automatic retry if network/Tailscale blipped (e.g. tunnel or dead zone)
      if ((!navigator.onLine || err instanceof TypeError) && offlineSttQueue.length < 5) {
        offlineSttQueue.push({ blob });
        updateOfflineBadge();
        addMessage("system", "📡 Network blip — queued voice clip to auto-send when back online.");
        return;
      }
      addMessage("system", `⚠️ STT failed: ${err.message}`);
      setStatus(
        mode === "live" && liveCallActive && !liveCallPaused ? "listening" : "idle",
        mode === "live" && liveCallActive && !liveCallPaused ? "Live · Listening" : "Ready"
      );
    }
  }

  // --- Hands-Free Live Call (Screen-Lock Ready) ---
  async function requestWakeLockIfDesired() {
    if (!prefs.keepScreenOn || !("wakeLock" in navigator)) return;
    try {
      if (wakeLock) return;
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    } catch (_) {}
  }

  function releaseWakeLock() {
    if (wakeLock) {
      wakeLock.release().catch(() => {});
      wakeLock = null;
    }
  }

  async function startLiveCall() {
    // Start keepalive <audio> and AudioContext synchronously inside user gesture
    // so Android Chrome immediately grants Audio Focus & lock-screen MediaSession!
    unlockAudio();
    startKeepAliveAudio();

    // v285: if music is already playing (toggle on), start the call with the
    // mic asleep so music plays at full quality over Bluetooth. Tap to arm.
    let sleepOnStart = false;
    if (prefs.musicMicSleep) sleepOnStart = await nativeMusicActive();

    if (!sleepOnStart) {
      try {
        await ensureMic();
      } catch (err) {
        stopKeepAliveAudio();
        addMessage("system", `⚠️ Mic permission denied: ${err.message}`);
        return;
      }
    }

    liveCallActive = true;
    liveCallPaused = false;
    speechDetected = false;
    speechMs = 0;
    silenceMs = 0;
    bargeInMs = 0;
    pingFrameCounter = 0;

    setupMediaSessionHandlers();
    startLiveTimer();
    startMicWatch();
    if (sleepOnStart) {
      beginMicSleepState();
      showToast("🎵 Music playing — mic asleep. Tap to arm.", "accent", 3000);
    } else {
      setMicTracksEnabled(true);
      notifyNativeMic(true);
      setStatus("listening", "Live · Listening");
      updateOrbUI();
      updateMediaSession("Listening");
    }
    playCallTone(true);
    haptic([15, 25, 15]);
    requestWakeLockIfDesired();
  }

  function stopLiveCall() {
    const wasActive = liveCallActive;
    liveCallActive = false;
    liveCallPaused = false;
    micSleeping = false;
    musicQuietTicks = 0;
    endMicWatch();
    stopLiveTimer();
    speechDetected = false;
    speechMs = 0;
    silenceMs = 0;
    bargeInMs = 0;
    if (isRecording) stopRecordingClip(true);
    if (isTranscribing && sttAbortController) {
      try { sttAbortController.abort(); } catch (_) {}
      sttAbortController = null;
      isTranscribing = false;
    }
    stopPlayback(true);
    if (wasActive) playCallTone(false);
    stopKeepAliveAudio();
    clearMediaSessionHandlers();
    releaseWakeLock();
    releaseMic();
    meterFill.style.width = "0%";
    setStatus("idle", "Ready");
    updateOrbUI();
  }

  // Maintain Live Call & Background Keepalive audio + connection across screen lock / unlock
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (!activeNav) stopDriveGpsWatch();
    } else if (document.body.classList.contains("drive-mode") && driveDeckStyle === "map") {
      startDriveGpsWatch();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (liveCallActive || bgKeepAliveActive || isTurnActive || isPlaying) {
        if (keepAliveAudio && keepAliveAudio.paused && (liveCallActive || prefs.keepBgActive)) {
          startKeepAliveAudio();
        }
        if (audioCtx && audioCtx.state !== "running") {
          audioCtx.resume().catch(() => {});
        }
        updateMediaSession(
          liveCallActive
            ? (liveCallPaused ? "Muted" : (isPlaying ? "Speaking" : isRecording ? "Listening…" : "Listening"))
            : (isPlaying ? "Speaking" : isTurnActive ? "Thinking…" : "Ready")
        );
      }
    } else {
      if (!ws || ws.readyState === WebSocket.CLOSED) {
        connectWS();
      }
      if (liveCallActive) {
        if (audioCtx && audioCtx.state !== "running") {
          audioCtx.resume().catch(() => {});
        }
        if (keepAliveAudio && keepAliveAudio.paused) {
          startKeepAliveAudio();
        }
        if (!liveCallPaused && (!micStream || !micStream.active)) {
          ensureMic().then(() => setMicTracksEnabled(!liveCallPaused)).catch(() => {});
        }
        requestWakeLockIfDesired();
      } else if (bgKeepAliveActive && prefs.keepBgActive && keepAliveAudio && keepAliveAudio.paused) {
        startKeepAliveAudio();
      }
      ensureOrbVisualizerRunning();
    }
  });

  // --- Mode & Orb Controls ---
  function setMode(next) {
    if (mode === next) return;
    if (liveCallActive) stopLiveCall();
    if (isRecording) stopRecordingClip(true);
    mode = next;
    modePttBtn.classList.toggle("active", mode === "ptt");
    modeLiveBtn.classList.toggle("active", mode === "live");
    updateOrbUI();
  }

  modePttBtn.addEventListener("click", () => setMode("ptt"));
  modeLiveBtn.addEventListener("click", () => setMode("live"));

  // Orb interaction
  orbBtn.addEventListener("pointerdown", async (e) => {
    e.preventDefault();
    unlockAudio();
    if (prefs.keepBgActive && mode === "ptt") {
      activateBackgroundSession("Listening…");
    }
    if (isPlaying) {
      stopPlayback(true);
      if (mode === "live" && liveCallActive && !liveCallPaused) {
        setStatus("listening", "Live · Listening");
      }
      return;
    }
    if (mode === "live") {
      if (liveCallActive && micSleeping) wakeMicFromSleep();
      else if (liveCallActive && liveCallPaused) resumeLiveCall();
      else if (liveCallActive) stopLiveCall();
      else await startLiveCall();
      return;
    }
    // PTT mode
    if (pttTailTimer) {
      clearTimeout(pttTailTimer);
      pttTailTimer = null;
    }
    if (prefs.tapPtt) {
      if (isRecording) { haptic(10); stopRecordingClip(); }
      else { haptic(14); await startRecordingClip(true).catch((err) => addMessage("system", `⚠️ Mic error: ${err.message}`)); }
    } else {
      haptic(14);
      await startRecordingClip(true).catch((err) => addMessage("system", `⚠️ Mic error: ${err.message}`));
    }
  });

  const endHoldPtt = (e) => {
    if (mode === "ptt" && !prefs.tapPtt && isRecording && !pttTailTimer) {
      e.preventDefault();
      haptic(8);
      // Keep capturing 180ms after thumb release so final syllables are never clipped
      pttTailTimer = setTimeout(() => {
        pttTailTimer = null;
        if (isRecording) stopRecordingClip(false);
      }, PTT_TAIL_GRACE_MS);
    }
  };
  orbBtn.addEventListener("pointerup", endHoldPtt);
  orbBtn.addEventListener("pointercancel", endHoldPtt);
  orbBtn.addEventListener("pointerleave", endHoldPtt);

  // Desktop Spacebar PTT + Escape to cancel + Hardware Media Keys
  window.addEventListener("keydown", (e) => {
    if (liveCallActive && (e.key === "MediaPlayPause" || e.key === "MediaPause" || e.key === "MediaPlay" || e.key === "MediaStop")) {
      e.preventDefault();
      if (e.key === "MediaPlay") handleHeadphoneToggle("play");
      else if (e.key === "MediaPause" || e.key === "MediaStop") handleHeadphoneToggle("pause");
      else handleHeadphoneToggle("toggle");
      return;
    }
    if (e.code === "Escape" && (isRecording || isTranscribing || isTurnActive || isPlaying)) {
      e.preventDefault();
      cancelActiveWork();
      return;
    }
    if (e.code === "Space" && !e.repeat && document.activeElement !== textInput && mode === "ptt") {
      e.preventDefault();
      if (isPlaying) stopPlayback(true);
      startRecordingClip().catch(() => {});
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space" && document.activeElement !== textInput && mode === "ptt" && isRecording) {
      e.preventDefault();
      stopRecordingClip();
    }
  });

  if (muteBtn) {
    muteBtn.addEventListener("click", () => {
      if (!liveCallActive) return;
      if (micSleeping) wakeMicFromSleep();
      else if (liveCallPaused) resumeLiveCall();
      else pauseLiveCall();
    });
  }

  cancelBtn.addEventListener("click", () => cancelActiveWork());
  stopBtn.addEventListener("click", () => {
    stopPlayback(true);
    if (mode === "live" && liveCallActive && !liveCallPaused) {
      setStatus("listening", "Live · Listening");
    }
  });

  newCallBtn.addEventListener("click", () => {
    stopPlayback(true);
    clearPendingPhoto();
    recentContextSnippets.length = 0;
    currentSessionId = "";
    transcriptEl.innerHTML = "";
    currentAssistantBubble = null;
    clearToolGroup();
    clearLastTurnUndoButton();
    lastTurnNodes = [];
    lastTurnCanUndo = false;
    isTurnActive = false; syncNativeAudio();
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "new_session" }));
    }
    updateEmptyWelcome();
    updateDriveLastReply("Ready — tap your headphone or the orb to talk.");
    showToast("Started a fresh voice session", "accent", 2000);
    updateOrbUI();
  });

  async function loadBookmarksList(query = "") {
    const q = (query || (historySearchInput ? historySearchInput.value : "") || "").trim().toLowerCase();
    historyList.innerHTML = '<div class="history-note">Loading bookmarks…</div>';
    try {
      const resp = await fetch(apiUrl("api/bookmarks"));
      const data = await resp.json();
      let items = Array.isArray(data.bookmarks) ? data.bookmarks : [];
      if (q) {
        items = items.filter((b) => (b.title || "").toLowerCase().includes(q) || (b.text || "").toLowerCase().includes(q));
      }
      if (!items.length) {
        historyList.innerHTML = '<div class="history-note">No bookmarked replies yet. Tap ☆ on any PinoutAI reply to save it here.</div>';
        return;
      }
      historyList.innerHTML = "";
      for (const b of items) {
        const row = document.createElement("div");
        row.className = "history-item";
        const main = document.createElement("div");
        main.className = "history-main";
        const dt = b.created_at ? b.created_at.replace("T", " ").slice(0, 16) : "";
        main.innerHTML = `<div class="history-title"></div><div class="history-meta">${escapeHtml(dt)}</div><div class="history-preview"></div>`;
        main.querySelector(".history-title").textContent = "⭐ " + (b.title || "Bookmark");
        main.querySelector(".history-preview").textContent = (b.text || "").slice(0, 180);
        main.addEventListener("click", () => {
          if (b.session_id && ws && ws.readyState === WebSocket.OPEN) {
            stopPlayback(true);
            historyModal.classList.remove("open");
            ws.send(JSON.stringify({ type: "load_session", session_id: b.session_id }));
          } else {
            navigator.clipboard?.writeText(b.text || "").catch(() => {});
            showToast("📋 Copied bookmark text", "accent", 1800);
          }
        });
        const del = document.createElement("button");
        del.className = "del-btn";
        del.title = "Remove bookmark";
        del.textContent = "🗑️";
        del.addEventListener("click", async (e) => {
          e.stopPropagation();
          await fetch(apiUrl(`api/bookmarks/${encodeURIComponent(b.id)}`), { method: "DELETE" });
          loadBookmarksList();
        });
        row.appendChild(main);
        row.appendChild(del);
        historyList.appendChild(row);
      }
    } catch (err) {
      historyList.innerHTML = `<div class="history-note">Failed to load bookmarks: ${escapeHtml(err.message)}</div>`;
    }
  }

  if (historyTabBar) {
    historyTabBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".htab-btn");
      if (!btn) return;
      activeHistoryTab = btn.getAttribute("data-htab") || "sessions";
      historyTabBar.querySelectorAll(".htab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      loadHistoryList();
    });
  }

  // --- Session History (Full-Text Searchable & Bookmarks) & Permanent Delete ---
  let historySearchTimer = null;
  async function loadHistoryList(query = "") {
    if (activeHistoryTab === "bookmarks") {
      return loadBookmarksList(query);
    }
    const q = (query || (historySearchInput ? historySearchInput.value : "") || "").trim();
    historyList.innerHTML = '<div class="history-note">Loading…</div>';
    try {
      const url = q ? apiUrl(`api/sessions/search?q=${encodeURIComponent(q)}`) : apiUrl("api/sessions");
      const resp = await fetch(url);
      const data = await resp.json();
      const sessions = (data.sessions || []).slice();
      if (!sessions.length) {
        historyList.innerHTML = q
          ? `<div class="history-note">No messages matched "${escapeHtml(q)}".</div>`
          : '<div class="history-note">No saved voice sessions yet.</div>';
        return;
      }
      const pinnedSet = new Set(Array.isArray(prefs.pinnedSessions) ? prefs.pinnedSessions : []);
      sessions.sort((a, b) => {
        const pa = pinnedSet.has(a.id) ? 1 : 0;
        const pb = pinnedSet.has(b.id) ? 1 : 0;
        if (pa !== pb) return pb - pa;
        return (b.last_activity_at || 0) - (a.last_activity_at || 0);
      });
      historyList.innerHTML = "";
      for (const s of sessions) {
        const isPinned = pinnedSet.has(s.id);
        const row = document.createElement("div");
        row.className = "history-item" + (s.id === currentSessionId ? " active" : "") + (isPinned ? " pinned" : "");

        const pinBtn = document.createElement("button");
        pinBtn.type = "button";
        pinBtn.className = "pin-btn" + (isPinned ? " pinned" : "");
        pinBtn.title = isPinned ? "Unpin session" : "Pin session to top";
        pinBtn.textContent = isPinned ? "⭐" : "☆";
        pinBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cur = new Set(Array.isArray(prefs.pinnedSessions) ? prefs.pinnedSessions : []);
          if (cur.has(s.id)) cur.delete(s.id);
          else cur.add(s.id);
          prefs.pinnedSessions = Array.from(cur);
          localStorage.setItem("mv_pinned_sessions", JSON.stringify(prefs.pinnedSessions));
          loadHistoryList();
        });

        const main = document.createElement("div");
        main.className = "history-main";
        const dt = s.last_activity_at ? new Date(s.last_activity_at * 1000).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "";
        const previewTxt = s.snippet || s.preview || "";
        main.innerHTML =
          `<div class="history-title"></div>` +
          `<div class="history-meta">${dt} · ${s.message_count} msgs</div>` +
          (previewTxt ? `<div class="history-preview"></div>` : "");
        main.querySelector(".history-title").textContent = (isPinned ? "⭐ " : "") + s.title;
        if (previewTxt) main.querySelector(".history-preview").textContent = previewTxt;
        main.addEventListener("click", () => {
          stopPlayback(true);
          historyModal.classList.remove("open");
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "load_session", session_id: s.id }));
          }
        });

        const del = document.createElement("button");
        del.className = "del-btn";
        del.title = "Delete from PinoutAI DB & memories";
        del.textContent = "🗑️";
        del.addEventListener("click", async (e) => {
          e.stopPropagation();
          if (!confirm(`Permanently delete "${s.title}" from PinoutAI's session DB and memories?`)) return;
          del.disabled = true;
          try {
            const r = await fetch(apiUrl(`api/sessions/${encodeURIComponent(s.id)}`), { method: "DELETE" });
            const res = await r.json();
            if (res.deleted) {
              if (s.id === currentSessionId) {
                stopPlayback(true);
                currentSessionId = "";
                transcriptEl.innerHTML = "";
                clearLastTurnUndoButton();
                lastTurnNodes = [];
                lastTurnCanUndo = false;
                if (ws && ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({ type: "new_session" }));
                }
              }
              addMessage("system", `🗑️ Deleted session (${res.messages_deleted} msgs, ${res.memories_removed} memories erased).`);
              loadHistoryList();
            } else {
              alert("Delete failed: " + (res.error || "unknown error"));
              del.disabled = false;
            }
          } catch (err) {
            alert("Delete failed: " + err.message);
            del.disabled = false;
          }
        });

        row.appendChild(pinBtn);
        row.appendChild(main);
        row.appendChild(del);
        historyList.appendChild(row);
      }
    } catch (err) {
      historyList.innerHTML = `<div class="history-note">Failed to load history: ${err.message}</div>`;
    }
  }

  historyBtn.addEventListener("click", () => {
    historyModal.classList.add("open");
    if (historySearchInput) historySearchInput.value = "";
    loadHistoryList("");
  });
  if (historySearchInput) {
    historySearchInput.addEventListener("input", () => {
      clearTimeout(historySearchTimer);
      historySearchTimer = setTimeout(() => loadHistoryList(historySearchInput.value), 220);
    });
  }
  closeHistoryBtn.addEventListener("click", () => historyModal.classList.remove("open"));
  historyModal.addEventListener("click", (e) => {
    if (e.target === historyModal) historyModal.classList.remove("open");
  });

  textForm.addEventListener("submit", (e) => {
    e.preventDefault();
    unlockAudio();
    const val = textInput.value;
    textInput.value = "";
    sendUserText(val, { fromVoice: false });
  });

  let availableModels = [];

  function renderModelPickerButton() {
    const cur = availableModels.find((m) => m.id === prefs.model);
    if (modelPickerLabel) modelPickerLabel.textContent = cur ? cur.label : (prefs.model || "default");
    if (modelPickerDot) modelPickerDot.classList.toggle("unloaded", !(!cur || cur.status === "loaded"));
  }

  function renderModelModalList() {
    if (!modelList) return;
    if (!availableModels.length) {
      modelList.innerHTML = '<div class="history-note">Loading models…</div>';
      return;
    }
    modelList.innerHTML = "";
    for (const m of availableModels) {
      const btn = document.createElement("button");
      btn.type = "button";
      const isActive = m.id === prefs.model;
      const isLoaded = m.status === "loaded";
      btn.className = "model-option" + (isActive ? " active" : "");
      btn.innerHTML =
        `<div class="model-opt-left">` +
        `<span class="model-dot ${isLoaded ? "" : "unloaded"}"></span>` +
        `<div><div class="model-opt-name">${escapeHtml(m.label)}</div><div class="model-opt-sub">${escapeHtml(m.proxy_id || m.id)}</div></div>` +
        `</div>` +
        `<span class="model-opt-badge ${isLoaded ? "loaded" : "unloaded"}">${isLoaded ? "● Loaded" : "On-Demand"}</span>`;
      btn.addEventListener("click", () => {
        haptic(12);
        selectModelById(m.id);
        if (modelModal) modelModal.classList.remove("open");
      });
      modelList.appendChild(btn);
    }
  }

  function selectModelById(modelId) {
    prefs.model = modelId;
    localStorage.setItem("mv_model", prefs.model);
    renderModelPickerButton();
    renderModelModalList();
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "set_model", model: prefs.model }));
    }
    if (liveCallActive) updateMediaSession(statusPill.textContent);
  }

  async function loadModels() {
    try {
      const resp = await fetch(apiUrl("api/models"));
      const data = await resp.json();
      availableModels = Array.isArray(data.models) ? data.models : [];
      renderModelPickerButton();
      renderModelModalList();
    } catch (_) {
      renderModelPickerButton();
    }
  }

  if (modelPickerBtn && modelModal) {
    modelPickerBtn.addEventListener("click", () => {
      haptic(8);
      modelModal.classList.add("open");
      renderModelModalList();
      loadModels();
    });
  }
  if (closeModelModalBtn && modelModal) {
    closeModelModalBtn.addEventListener("click", () => modelModal.classList.remove("open"));
  }
  if (modelModal) {
    modelModal.addEventListener("click", (e) => {
      if (e.target === modelModal) modelModal.classList.remove("open");
    });
  }
  if (refreshModelsBtn) {
    refreshModelsBtn.addEventListener("click", () => loadModels());
  }

  // --- Settings ---
  async function loadVoices() {
    try {
      const resp = await fetch(apiUrl("api/voices"));
      const data = await resp.json();
      allVoicesCatalog = Array.isArray(data.voices) ? data.voices : [];
      voiceSelect.innerHTML = "";
      const groups = new Map();
      for (const v of allVoicesCatalog) {
        const g = v.group || "Voices";
        if (!groups.has(g)) groups.set(g, []);
        groups.get(g).push(v);
      }
      for (const [groupName, items] of groups.entries()) {
        const og = document.createElement("optgroup");
        og.label = groupName;
        for (const v of items) {
          const opt = document.createElement("option");
          opt.value = v.id;
          opt.textContent = v.label;
          if (v.id === prefs.voice) opt.selected = true;
          og.appendChild(opt);
        }
        voiceSelect.appendChild(og);
      }
      updateVoicePickerLabel();
    } catch (_) {}
  }

  function updateVoicePickerLabel() {
    if (!voicePickerLabel) return;
    const found = allVoicesCatalog.find((v) => v.id === prefs.voice);
    voicePickerLabel.textContent = found ? found.label : (prefs.voice || "George");
  }

  function renderVoicePickerList(filter = "") {
    if (!voicePickerList) return;
    const q = (filter || (voiceSearchInput ? voiceSearchInput.value : "") || "").trim().toLowerCase();
    const favSet = new Set(favoriteVoices || []);
    const filtered = allVoicesCatalog.filter(
      (v) => !q || (v.label || "").toLowerCase().includes(q) || (v.group || "").toLowerCase().includes(q) || (v.id || "").toLowerCase().includes(q)
    );
    voicePickerList.innerHTML = "";
    if (!filtered.length) {
      voicePickerList.innerHTML = '<div class="history-note">No matching voices found.</div>';
      return;
    }
    const orderedGroups = [];
    const favItems = filtered.filter((v) => favSet.has(v.id));
    if (favItems.length) orderedGroups.push(["★ Favorites", favItems]);
    const map = new Map();
    for (const v of filtered) {
      const g = v.group || "Voices";
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(v);
    }
    for (const entry of map.entries()) orderedGroups.push(entry);

    for (const [gName, items] of orderedGroups) {
      const gh = document.createElement("div");
      gh.className = "vp-group";
      gh.textContent = `${gName} (${items.length})`;
      voicePickerList.appendChild(gh);
      for (const v of items) {
        const row = document.createElement("div");
        row.className = "vp-row" + (v.id === prefs.voice ? " active" : "");
        const lbl = document.createElement("span");
        lbl.className = "vp-label";
        lbl.textContent = v.label;
        const playBtn = document.createElement("button");
        playBtn.type = "button";
        playBtn.className = "vp-mini-btn";
        playBtn.title = "Preview voice";
        playBtn.textContent = "▶";
        playBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          playBtn.textContent = "⏳";
          try {
            const r = await fetch(apiUrl("api/tts"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: "Hey, testing this voice right now.", voice: v.id, speed: prefs.speed }),
            });
            if (r.ok) {
              const buf = await r.arrayBuffer();
              enqueueAudioBuffer(buf);
            }
          } catch (_) {}
          playBtn.textContent = "▶";
        });
        const favBtn = document.createElement("button");
        favBtn.type = "button";
        favBtn.className = "vp-mini-btn";
        favBtn.title = favSet.has(v.id) ? "Remove favorite" : "Pin to Favorites";
        favBtn.textContent = favSet.has(v.id) ? "★" : "☆";
        favBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const cur = new Set(favoriteVoices || []);
          if (cur.has(v.id)) cur.delete(v.id);
          else cur.add(v.id);
          favoriteVoices = Array.from(cur);
          localStorage.setItem("mv_fav_voices", JSON.stringify(favoriteVoices));
          renderVoicePickerList();
        });
        row.addEventListener("click", () => {
          prefs.voice = v.id;
          localStorage.setItem("mv_voice", prefs.voice);
          if (voiceSelect) voiceSelect.value = prefs.voice;
          updateVoicePickerLabel();
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "set_voice", voice: prefs.voice, speed: prefs.speed, persona_mode: prefs.personaMode }));
          }
          if (voiceModal) voiceModal.classList.remove("open");
          showToast(`🎙️ Voice: ${v.label}`, "accent", 1800);
        });
        row.appendChild(lbl);
        row.appendChild(playBtn);
        row.appendChild(favBtn);
        voicePickerList.appendChild(row);
      }
    }
  }

  if (voicePickerBtn && voiceModal) {
    voicePickerBtn.addEventListener("click", () => {
      if (voiceSearchInput) voiceSearchInput.value = "";
      renderVoicePickerList("");
      voiceModal.classList.add("open");
    });
  }
  if (closeVoiceModalBtn && voiceModal) {
    closeVoiceModalBtn.addEventListener("click", () => voiceModal.classList.remove("open"));
  }
  if (voiceSearchInput) {
    voiceSearchInput.addEventListener("input", () => renderVoicePickerList(voiceSearchInput.value));
  }
  if (floatingMuteBtn) {
    floatingMuteBtn.addEventListener("click", () => {
      if (muteBtn) muteBtn.click();
    });
  }
  if (floatingStopBtn) {
    floatingStopBtn.addEventListener("click", () => {
      if (stopBtn) stopBtn.click();
    });
  }

  // --- BYOK AI Providers ---
  async function loadProviders() {
    if (!providerList) return;
    try {
      const r = await fetch(apiUrl("api/providers"));
      const d = await r.json();
      const provs = Array.isArray(d.providers) ? d.providers : [];
      const activeId = d.active_id || "farm";
      providerList.innerHTML = "";
      for (const p of provs) {
        const row = document.createElement("div");
        row.className = "garage-item" + (p.id === activeId ? " active" : "");
        const main = document.createElement("div");
        main.className = "garage-item-main";
        main.innerHTML = `<div class="garage-item-title"></div><div class="garage-item-sub"></div>`;
        main.querySelector(".garage-item-title").textContent = (p.id === activeId ? "✓ " : "") + (p.name || p.id);
        main.querySelector(".garage-item-sub").textContent = p.builtin
          ? "Local Tower / Lenny / Backpack / Dell Farm"
          : `${p.model || "default"} · ${p.base_url || ""}${p.has_key ? " · key set" : ""}`;
        main.addEventListener("click", async () => {
          await fetch(apiUrl("api/providers/active"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: p.id }),
          });
          showToast(`🔌 Active Provider: ${p.name}`, "accent", 2200);
          loadProviders();
        });
        row.appendChild(main);
        if (!p.builtin) {
          const del = document.createElement("button");
          del.type = "button";
          del.className = "del-btn";
          del.textContent = "✕";
          del.addEventListener("click", async (e) => {
            e.stopPropagation();
            await fetch(apiUrl(`api/providers/${encodeURIComponent(p.id)}`), { method: "DELETE" });
            loadProviders();
          });
          row.appendChild(del);
        }
        providerList.appendChild(row);
      }
    } catch (_) {}
  }

  document.querySelectorAll(".byok-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (byokName) byokName.value = btn.getAttribute("data-name") || "";
      if (byokUrl) byokUrl.value = btn.getAttribute("data-url") || "";
      if (byokModel) byokModel.value = btn.getAttribute("data-model") || "";
    });
  });
  if (byokTestBtn) {
    byokTestBtn.addEventListener("click", async () => {
      if (byokStatus) byokStatus.textContent = "⏳ Testing endpoint…";
      try {
        const r = await fetch(apiUrl("api/providers/test"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            base_url: byokUrl ? byokUrl.value.trim() : "",
            api_key: byokKey ? byokKey.value.trim() : "",
          }),
        });
        const d = await r.json();
        if (byokStatus) {
          byokStatus.textContent = d.ok
            ? `✅ Connected (${d.ms} ms · ${(d.models || []).length} models)`
            : `❌ Failed (${d.error || "HTTP " + d.status})`;
        }
      } catch (err) {
        if (byokStatus) byokStatus.textContent = `❌ ${err.message}`;
      }
    });
  }
  if (byokSaveBtn) {
    byokSaveBtn.addEventListener("click", async () => {
      const base_url = (byokUrl ? byokUrl.value : "").trim();
      const name = (byokName ? byokName.value : "").trim() || "Custom BYOK";
      const model = (byokModel ? byokModel.value : "").trim();
      const api_key = (byokKey ? byokKey.value : "").trim();
      if (!base_url) {
        showToast("Enter a Base URL (e.g. https://api.openai.com/v1)", "warn", 2200);
        return;
      }
      await fetch(apiUrl("api/providers"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, base_url, model, api_key, set_active: true }),
      });
      if (byokKey) byokKey.value = "";
      if (byokStatus) byokStatus.textContent = `✅ Saved & activated ${name}`;
      showToast(`🔌 Switched to ${name}`, "accent", 2200);
      loadProviders();
    });
  }

  // --- Standalone IndexedDB Mirror & Full Exportable Bundle ---
  function mvOpenIdb() {
    return new Promise((resolve) => {
      if (typeof indexedDB === "undefined") return resolve(null);
      try {
        const req = indexedDB.open("mv_standalone_db", 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("kv")) db.createObjectStore("kv");
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }
  async function mvIdbSaveSnapshot(key, value) {
    const db = await mvOpenIdb();
    if (!db) return;
    try {
      const tx = db.transaction("kv", "readwrite");
      tx.objectStore("kv").put({ updated_at: Date.now(), value }, key);
    } catch (_) {}
  }
  if (exportStandaloneBtn) {
    exportStandaloneBtn.addEventListener("click", async () => {
      try {
        const [garage, bookmarks, providers] = await Promise.all([
          fetch(apiUrl("api/obd/garage")).then((r) => r.json()).catch(() => ({})),
          fetch(apiUrl("api/bookmarks")).then((r) => r.json()).catch(() => ({})),
          fetch(apiUrl("api/providers")).then((r) => r.json()).catch(() => ({})),
        ]);
        const bundle = { exported_at: new Date().toISOString(), prefs, favoriteVoices, garage, bookmarks, providers };
        await mvIdbSaveSnapshot("latest_bundle", bundle);
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
        saveBlob(blob, `pinoutai-standalone-bundle-${new Date().toISOString().slice(0, 10)}.json`);
        showToast("📦 Exported & mirrored standalone bundle", "accent", 2400);
      } catch (err) {
        showToast(`Bundle export failed: ${err.message}`, "warn", 2400);
      }
    });
  }

  // --- 3-Step First-Run Setup Wizard ---
  function renderWizardStep() {
    if (!wizardModal) return;
    wizardModal.querySelectorAll(".wiz-step").forEach((el) => {
      el.classList.toggle("active", Number(el.getAttribute("data-step")) === wizardStep);
    });
    if (wizBackBtn) wizBackBtn.style.visibility = wizardStep > 1 ? "visible" : "hidden";
    if (wizNextBtn) wizNextBtn.textContent = wizardStep < 3 ? "Next →" : "✓ Finish Setup";
  }
  if (openWizardBtn && wizardModal) {
    openWizardBtn.addEventListener("click", () => {
      wizardStep = 1;
      wizardSelectedVoice = prefs.voice;
      renderWizardStep();
      wizardModal.classList.add("open");
    });
  }
  if (closeWizardBtn && wizardModal) {
    closeWizardBtn.addEventListener("click", () => wizardModal.classList.remove("open"));
  }
  if (wizProviderPreset && wizByokFields) {
    wizProviderPreset.addEventListener("change", () => {
      const v = wizProviderPreset.value;
      wizByokFields.style.display = v === "farm" ? "none" : "block";
      if (wizModelId) {
        if (v === "openai") wizModelId.value = "gpt-4o-mini";
        else if (v === "openrouter") wizModelId.value = "anthropic/claude-3.5-sonnet";
        else if (v === "ollama") wizModelId.value = "qwen2.5:14b";
      }
    });
  }
  document.querySelectorAll(".wiz-vbtn").forEach((b) => {
    b.addEventListener("click", () => {
      wizardSelectedVoice = b.getAttribute("data-voice") || "bm_george";
      document.querySelectorAll(".wiz-vbtn").forEach((x) => x.classList.toggle("obd-act-accent", x === b));
    });
  });
  if (wizBackBtn) {
    wizBackBtn.addEventListener("click", () => {
      if (wizardStep > 1) { wizardStep--; renderWizardStep(); }
    });
  }
  if (wizNextBtn) {
    wizNextBtn.addEventListener("click", async () => {
      if (wizardStep < 3) {
        wizardStep++;
        renderWizardStep();
        return;
      }
      // Save wizard config cleanly
      try {
        await fetch(apiUrl("api/app-config"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assistant_name: (wizAsstName ? wizAsstName.value : "PinoutAI").trim() || "PinoutAI",
            user_name: (wizUserName ? wizUserName.value : "Driver").trim() || "Driver",
            onboarded: true,
          }),
        });
        const prov = wizProviderPreset ? wizProviderPreset.value : "farm";
        if (prov !== "farm") {
          const urls = { openai: "https://api.openai.com/v1", openrouter: "https://openrouter.ai/api/v1", ollama: "http://127.0.0.1:11434/v1" };
          await fetch(apiUrl("api/providers"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: prov.toUpperCase(),
              base_url: urls[prov] || "",
              api_key: (wizApiKey ? wizApiKey.value : "").trim(),
              model: (wizModelId ? wizModelId.value : "").trim(),
              set_active: true,
            }),
          });
          loadProviders();
        }
        if (wizardSelectedVoice) {
          prefs.voice = wizardSelectedVoice;
          localStorage.setItem("mv_voice", prefs.voice);
          updateVoicePickerLabel();
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "set_voice", voice: prefs.voice, speed: prefs.speed }));
          }
        }
        const mk = (wizCarMake ? wizCarMake.value : "").trim();
        if (mk) {
          await fetch(apiUrl("api/obd/garage"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              year: (wizCarYear ? wizCarYear.value : "").trim(),
              make: mk,
              model: (wizCarModel ? wizCarModel.value : "").trim(),
              engine_l: (wizCarEng ? wizCarEng.value : "").trim(),
              set_active: true,
            }),
          });
          loadGarage();
        }
      } catch (_) {}
      if (wizardModal) wizardModal.classList.remove("open");
      showToast("✨ Setup complete!", "accent", 2200);
    });
  }

  if (testVoiceBtn) {
    testVoiceBtn.addEventListener("click", () => {
      replayText("Hey, PinoutAI here. Testing this voice for our live call.", testVoiceBtn);
    });
  }

  function persistAllPrefs() {
    localStorage.setItem("mv_model", prefs.model);
    localStorage.setItem("mv_voice", prefs.voice);
    localStorage.setItem("mv_speed", String(prefs.speed));
    localStorage.setItem("mv_voice_boost", String(prefs.voiceBoost));
    localStorage.setItem("mv_verbosity", prefs.verbosity);
    localStorage.setItem("mv_temp", String(prefs.temperature));
    localStorage.setItem("mv_allow_subagents", prefs.allowSubagents ? "1" : "0");
    localStorage.setItem("mv_subagent_model", prefs.subagentModel || "default");
    localStorage.setItem("mv_subagent_timeout", String(prefs.subagentTimeoutS));
    localStorage.setItem("mv_tool_fillers", prefs.toolFillers ? "1" : "0");
    localStorage.setItem("mv_thinking", prefs.thinking ? "1" : "0");
    localStorage.setItem("mv_persona_mode", prefs.personaMode ? "1" : "0");
    localStorage.setItem("mv_auto_model_routing", prefs.autoModelRouting ? "1" : "0");
    localStorage.setItem("mv_auto_log_drives", prefs.autoLogDrives ? "1" : "0");
    localStorage.setItem("mv_custom_instr", prefs.customInstructions || "");
    localStorage.setItem("mv_hp_mode", prefs.headphoneMode);
    localStorage.setItem("mv_keep_bg", prefs.keepBgActive ? "1" : "0");
    localStorage.setItem("mv_auto_mute", prefs.autoMuteAfterReply ? "1" : "0");
    localStorage.setItem("mv_wake_word", prefs.wakeWordOnly ? "1" : "0");
    localStorage.setItem("mv_stt_model", prefs.sttModel);
    localStorage.setItem("mv_stt_vocab", prefs.sttVocab || "");
    localStorage.setItem("mv_vad", String(prefs.vadLevel));
    localStorage.setItem("mv_silence_ms", String(prefs.silenceMs));
    localStorage.setItem("mv_tap_ptt", prefs.tapPtt ? "1" : "0");
    localStorage.setItem("mv_barge_in", prefs.bargeIn ? "1" : "0");
    localStorage.setItem("mv_keep_screen_on", prefs.keepScreenOn ? "1" : "0");
    localStorage.setItem("mv_adaptive_vad", prefs.adaptiveVad ? "1" : "0");
    localStorage.setItem("mv_voice_cmds", prefs.voiceCmds ? "1" : "0");
    localStorage.setItem("mv_review_send", prefs.reviewBeforeSend ? "1" : "0");
    localStorage.setItem("mv_obd_alerts", prefs.obdAlerts ? "1" : "0");
    localStorage.setItem("mv_obd_units", prefs.obdUnits);
    localStorage.setItem("mv_coolant_alert", String(prefs.coolantAlertF));
    localStorage.setItem("mv_oil_alert", String(prefs.oilAlertF));
    localStorage.setItem("mv_volt_alert", String(prefs.voltAlertV));
    localStorage.setItem("mv_hud_tiles", JSON.stringify(prefs.hudTiles || DEFAULT_HUD_TILES));
    localStorage.setItem("mv_quick_bar", prefs.showQuickBar ? "1" : "0");
    localStorage.setItem("mv_theme", prefs.theme || "cyan");
    localStorage.setItem("mv_custom_accent", prefs.customAccent || "");
    localStorage.setItem("mv_glass_depth", String(prefs.glassDepth || 80));
    localStorage.setItem("mv_auto_night", prefs.autoNightTheme ? "1" : "0");
    localStorage.setItem("mv_shift_rpm", String(prefs.shiftRpm || 5500));
    localStorage.setItem("mv_hud_fx", prefs.hudFx ? "1" : "0");
    localStorage.setItem("mv_obd_gauge_mode", prefs.obdGaugeMode ? "1" : "0");
    localStorage.setItem("mv_chart_order", JSON.stringify(prefs.chartOrder || []));
    localStorage.setItem("mv_hidden_charts", JSON.stringify(prefs.hiddenCharts || []));
    localStorage.setItem("mv_text_size", prefs.textSize || "normal");
    localStorage.setItem("mv_haptics", prefs.haptics ? "1" : "0");
    localStorage.setItem("mv_audio_cues", prefs.audioCues ? "1" : "0");
    localStorage.setItem("mv_show_latency", prefs.showLatency ? "1" : "0");
    localStorage.setItem("mv_pinned_sessions", JSON.stringify(prefs.pinnedSessions || []));
  }

  function pushBrainToServer() {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: "set_brain",
        temperature: prefs.temperature,
        allow_subagents: prefs.allowSubagents,
        subagent_model: prefs.subagentModel,
        subagent_timeout_s: prefs.subagentTimeoutS,
        tool_fillers: prefs.toolFillers,
        thinking: prefs.thinking,
        persona_mode: prefs.personaMode,
        auto_model_routing: prefs.autoModelRouting,
        auto_log_drives: prefs.autoLogDrives,
        custom_instructions: prefs.customInstructions,
      }));
    }
  }

  function fmtAlertTemp(f) {
    if (prefs.obdUnits === "metric") return `${Math.round((f - 32) * 5 / 9)}°C`;
    return `${Math.round(f)}°F`;
  }

  function renderHudTilePicker() {
    if (!hudTilePicker) return;
    hudTilePicker.innerHTML = "";
    const selected = Array.isArray(prefs.hudTiles) && prefs.hudTiles.length ? prefs.hudTiles : DEFAULT_HUD_TILES;
    for (const opt of HUD_TILE_OPTIONS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hud-pick-chip" + (selected.includes(opt.id) ? " selected" : "");
      btn.textContent = opt.label;
      btn.addEventListener("click", () => {
        const cur = Array.isArray(prefs.hudTiles) ? prefs.hudTiles.slice() : DEFAULT_HUD_TILES.slice();
        const idx = cur.indexOf(opt.id);
        if (idx >= 0) {
          if (cur.length > 1) cur.splice(idx, 1);
        } else {
          if (cur.length >= 4) cur.shift();
          cur.push(opt.id);
        }
        prefs.hudTiles = cur;
        localStorage.setItem("mv_hud_tiles", JSON.stringify(prefs.hudTiles));
        localStorage.setItem("mv_hud_dash_v3", "1");
        renderHudTilePicker();
        if (lastObdTelemetry) renderObdHud(lastObdTelemetry);
      });
      hudTilePicker.appendChild(btn);
    }
  }

  function syncSettingsUIFromPrefs() {
    renderModelPickerButton();
    if (voiceSelect && voiceSelect.options.length) voiceSelect.value = prefs.voice;
    speedRange.value = String(prefs.speed);
    speedVal.textContent = `${prefs.speed.toFixed(2)}x`;
    if (boostRange && boostVal) {
      boostRange.value = String(prefs.voiceBoost);
      boostVal.textContent = `${prefs.voiceBoost.toFixed(1)}x`;
      if (ttsGainNode) ttsGainNode.gain.value = prefs.voiceBoost;
    }
    if (verbositySelect) verbositySelect.value = prefs.verbosity;
    if (tempRange && tempVal) {
      tempRange.value = String(prefs.temperature);
      tempVal.textContent = prefs.temperature.toFixed(2);
    }
    if (allowSubagentsCheck) allowSubagentsCheck.checked = prefs.allowSubagents;
    if (subagentModelSelect) subagentModelSelect.value = prefs.subagentModel || "default";
    if (subagentTimeoutSelect) subagentTimeoutSelect.value = String(prefs.subagentTimeoutS || 900);
    if (toolFillersCheck) toolFillersCheck.checked = prefs.toolFillers;
    if (thinkingCheck) thinkingCheck.checked = prefs.thinking;
    if (customInstrInput) customInstrInput.value = prefs.customInstructions || "";
    if (headphoneModeSelect) headphoneModeSelect.value = prefs.headphoneMode;
    if (keepBgCheck) keepBgCheck.checked = prefs.keepBgActive;
    if (autoMuteCheck) autoMuteCheck.checked = prefs.autoMuteAfterReply;
    if (wakeWordCheck) wakeWordCheck.checked = prefs.wakeWordOnly;
    if (musicSleepCheck) musicSleepCheck.checked = prefs.musicMicSleep;
    if (sttModelSelect) sttModelSelect.value = prefs.sttModel;
    if (sttVocabInput) sttVocabInput.value = prefs.sttVocab || "";
    vadRange.value = String(prefs.vadLevel);
    vadVal.textContent = VAD_LABELS[prefs.vadLevel] || "Normal";
    if (silenceRange && silenceVal) {
      silenceRange.value = String(prefs.silenceMs);
      silenceVal.textContent = `${(prefs.silenceMs / 1000).toFixed(1)}s`;
    }
    tapPttCheck.checked = prefs.tapPtt;
    if (bargeInCheck) bargeInCheck.checked = prefs.bargeIn;
    if (keepScreenOnCheck) keepScreenOnCheck.checked = prefs.keepScreenOn;
    if (adaptiveVadCheck) adaptiveVadCheck.checked = prefs.adaptiveVad;
    if (voiceCmdCheck) voiceCmdCheck.checked = prefs.voiceCmds;
    if (reviewSendCheck) reviewSendCheck.checked = prefs.reviewBeforeSend;
    if (obdAlertsCheck) obdAlertsCheck.checked = prefs.obdAlerts;
    if (autoLogDrivesCheck) autoLogDrivesCheck.checked = prefs.autoLogDrives;
    if (personaModeCheck) personaModeCheck.checked = prefs.personaMode;
    if (autoModelRoutingCheck) autoModelRoutingCheck.checked = prefs.autoModelRouting;
    if (obdUnitsSelect) obdUnitsSelect.value = prefs.obdUnits;
    if (coolantAlertRange && coolantAlertVal) {
      coolantAlertRange.value = String(prefs.coolantAlertF);
      coolantAlertVal.textContent = fmtAlertTemp(prefs.coolantAlertF);
    }
    if (oilAlertRange && oilAlertVal) {
      oilAlertRange.value = String(prefs.oilAlertF);
      oilAlertVal.textContent = fmtAlertTemp(prefs.oilAlertF);
    }
    if (voltAlertRange && voltAlertVal) {
      voltAlertRange.value = String(prefs.voltAlertV);
      voltAlertVal.textContent = `${prefs.voltAlertV.toFixed(1)}V`;
    }
    if (quickBarCheck) quickBarCheck.checked = prefs.showQuickBar;
    if (quickBar) quickBar.style.display = prefs.showQuickBar ? "flex" : "none";
    if (themeSelect) themeSelect.value = prefs.theme || "cyan";
    if (customAccentInput) customAccentInput.value = prefs.customAccent || "#38bdf8";
    if (glassRange && glassVal) {
      glassRange.value = String(prefs.glassDepth || 80);
      glassVal.textContent = `${prefs.glassDepth || 80}%`;
    }
    if (autoNightThemeCheck) autoNightThemeCheck.checked = !!prefs.autoNightTheme;
    if (shiftRpmRange && shiftRpmVal) {
      shiftRpmRange.value = String(prefs.shiftRpm || 5500);
      shiftRpmVal.textContent = String(prefs.shiftRpm || 5500);
    }
    if (hudFxCheck) hudFxCheck.checked = prefs.hudFx !== false;
    if (obdGaugeModeBtn) {
      obdGaugeModeBtn.textContent = prefs.obdGaugeMode ? "📈 Graphs" : "🎛️ Gauges";
      obdGaugeModeBtn.classList.toggle("obd-act-accent", !!prefs.obdGaugeMode);
    }
    if (textSizeSelect) textSizeSelect.value = prefs.textSize || "normal";
    if (hapticsCheck) hapticsCheck.checked = prefs.haptics;
    if (audioCuesCheck) audioCuesCheck.checked = prefs.audioCues;
    if (latencyCheck) latencyCheck.checked = prefs.showLatency;
    if (!prefs.showLatency && latencyPill) latencyPill.style.display = "none";
    applyVisualPrefs();
    renderHudTilePicker();
    updateOrbUI();
    if (lastObdTelemetry) renderObdHud(lastObdTelemetry);
    if (obdModalOpen && lastObdSeries) renderObdCharts(lastObdSeries);
  }

  function applySettingsObject(obj, announce = "") {
    if (!obj || typeof obj !== "object") return;
    for (const key of Object.keys(DEFAULT_PREFS)) {
      if (obj[key] !== undefined) {
        prefs[key] = Array.isArray(obj[key]) ? obj[key].slice() : obj[key];
      }
    }
    persistAllPrefs();
    syncSettingsUIFromPrefs();
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "set_voice", voice: prefs.voice, speed: prefs.speed }));
      ws.send(JSON.stringify({ type: "set_verbosity", verbosity: prefs.verbosity }));
      pushBrainToServer();
    }
    if (announce) showToast(announce, "accent", 2400);
  }

  // Tab switching inside Settings
  if (settingsTabs) {
    settingsTabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".stab-btn");
      if (!btn) return;
      const target = btn.getAttribute("data-tab");
      settingsTabs.querySelectorAll(".stab-btn").forEach((b) => b.classList.toggle("active", b === btn));
      settingsModal.querySelectorAll(".stab-panel").forEach((p) => p.classList.toggle("active", p.getAttribute("data-panel") === target));
    });
  }

  // One-tap Driving / Shop / Quiet Presets
  const PRESET_PROFILES = {
    driving: {
      voiceBoost: 1.5,
      vadLevel: 1,
      adaptiveVad: true,
      bargeIn: false,
      headphoneMode: "toggle",
      obdAlerts: true,
      verbosity: "short",
      sttModel: "small.en",
      reviewBeforeSend: false,
      audioCues: true,
    },
    shop: {
      voiceBoost: 1.3,
      vadLevel: 2,
      adaptiveVad: true,
      bargeIn: false,
      sttModel: "medium.en",
      reviewBeforeSend: true,
      verbosity: "balanced",
      temperature: 0.3,
      audioCues: true,
    },
    quiet: {
      voiceBoost: 1.0,
      vadLevel: 3,
      adaptiveVad: true,
      bargeIn: true,
      headphoneMode: "toggle",
      autoMuteAfterReply: false,
      wakeWordOnly: false,
      musicMicSleep: false,
      sttModel: "small.en",
      reviewBeforeSend: false,
      verbosity: "short",
      temperature: 0.5,
    },
  };

  if (presetBar) {
    presetBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".preset-btn");
      if (!btn) return;
      const name = btn.getAttribute("data-preset");
      const prof = PRESET_PROFILES[name];
      if (!prof) return;
      presetBar.querySelectorAll(".preset-btn").forEach((b) => b.classList.toggle("active", b === btn));
      applySettingsObject(prof, `🎛️ Applied ${btn.textContent.trim()} preset`);
    });
  }

  // Live 2-Second Ambient Noise Calibrator
  if (calBtn) {
    calBtn.addEventListener("click", async () => {
      if (isCalibrating) return;
      const prevTxt = calBtn.textContent;
      calBtn.disabled = true;
      calBtn.textContent = "⏳ Stay quiet (2s)…";
      if (calReadout) calReadout.textContent = "Sampling room/car noise…";
      calSamples = [];
      calTemporaryMic = !micStream || !micStream.active;
      try {
        await ensureMic();
        setMicTracksEnabled(true);
        isCalibrating = true;
        await new Promise((r) => setTimeout(r, 2000));
        isCalibrating = false;
        if (calSamples.length) {
          calSamples.sort((a, b) => a - b);
          const p90 = calSamples[Math.min(calSamples.length - 1, Math.floor(calSamples.length * 0.9))];
          noiseFloorRms = Math.max(0.0025, Math.min(0.055, p90));
          let recommended = 3;
          if (p90 >= 0.024) recommended = 1;
          else if (p90 >= 0.015) recommended = 2;
          else if (p90 >= 0.008) recommended = 3;
          else if (p90 >= 0.004) recommended = 4;
          else recommended = 5;
          prefs.vadLevel = recommended;
          prefs.adaptiveVad = true;
          persistAllPrefs();
          syncSettingsUIFromPrefs();
          if (calReadout) calReadout.textContent = `Calibrated → ${VAD_LABELS[recommended]} (floor ${(p90 * 1000).toFixed(0)})`;
        } else if (calReadout) {
          calReadout.textContent = "No mic signal detected";
        }
      } catch (err) {
        isCalibrating = false;
        if (calReadout) calReadout.textContent = `Mic error: ${err.message}`;
      } finally {
        if (calTemporaryMic && !liveCallActive && !isRecording) {
          releaseMic();
        }
        calBtn.disabled = false;
        calBtn.textContent = prevTxt;
      }
    });
  }

  // New Settings Controls Listeners
  if (boostRange && boostVal) {
    boostRange.addEventListener("input", () => {
      prefs.voiceBoost = Math.max(1.0, Math.min(2.0, parseFloat(boostRange.value) || 1.0));
      boostVal.textContent = `${prefs.voiceBoost.toFixed(1)}x`;
      localStorage.setItem("mv_voice_boost", String(prefs.voiceBoost));
      if (ttsGainNode) ttsGainNode.gain.value = prefs.voiceBoost;
    });
  }
  if (headphoneModeSelect) {
    headphoneModeSelect.addEventListener("change", () => {
      prefs.headphoneMode = headphoneModeSelect.value;
      localStorage.setItem("mv_hp_mode", prefs.headphoneMode);
      if (prefs.headphoneMode === "walkie") {
        prefs.autoMuteAfterReply = true;
        localStorage.setItem("mv_auto_mute", "1");
        if (autoMuteCheck) autoMuteCheck.checked = true;
      }
    });
  }
  if (keepBgCheck) {
    keepBgCheck.addEventListener("change", () => {
      prefs.keepBgActive = keepBgCheck.checked;
      localStorage.setItem("mv_keep_bg", prefs.keepBgActive ? "1" : "0");
      if (prefs.keepBgActive) {
        activateBackgroundSession(statusPill.textContent || "Ready");
      } else if (!liveCallActive) {
        stopKeepAliveAudio();
        clearMediaSessionHandlers();
      }
    });
  }
  if (autoMuteCheck) {
    autoMuteCheck.addEventListener("change", () => {
      prefs.autoMuteAfterReply = autoMuteCheck.checked;
      localStorage.setItem("mv_auto_mute", prefs.autoMuteAfterReply ? "1" : "0");
    });
  }
  if (wakeWordCheck) {
    wakeWordCheck.addEventListener("change", () => {
      prefs.wakeWordOnly = wakeWordCheck.checked;
      localStorage.setItem("mv_wake_word", prefs.wakeWordOnly ? "1" : "0");
    });
  }
  if (musicSleepCheck) {
    musicSleepCheck.addEventListener("change", () => {
      prefs.musicMicSleep = musicSleepCheck.checked;
      localStorage.setItem("mv_music_sleep", prefs.musicMicSleep ? "1" : "0");
      // Turning the toggle off while the mic is asleep wakes it immediately
      if (!musicSleepCheck.checked && micSleeping) wakeMicFromSleep();
    });
  }
  if (tempRange && tempVal) {
    tempRange.addEventListener("input", () => {
      prefs.temperature = Math.max(0.1, Math.min(0.9, parseFloat(tempRange.value) || 0.5));
      tempVal.textContent = prefs.temperature.toFixed(2);
      localStorage.setItem("mv_temp", String(prefs.temperature));
      pushBrainToServer();
    });
  }

  // ---- Sub-agents only work with a PinoutAI-compatible home agent; grey them out (with the reason) when not available ----
  let subagentsBlocked = false;
  async function applySubagentCapabilities() {
    const ctl = [allowSubagentsCheck, subagentModelSelect, subagentTimeoutSelect].filter(Boolean);
    const whyEl = document.getElementById("subagentWhy");
    if (!ctl.length) return;
    let caps = null;
    try { const r = await fetch(apiUrl("api/capabilities"), { cache: "no-store" }); if (r.ok) caps = await r.json(); } catch (_) {}
    const sub = caps && caps.subagents;
    const why = !caps ? "Sub-agents need a PinoutAI-compatible home agent (such as Hermes). None is connected right now."
      : (!sub || !sub.available ? ((sub && sub.reason) || "This server has no sub-agent models.") : "");
    subagentsBlocked = !!why;
    for (const el of ctl) {
      el.disabled = !!why;
      el.title = why;
      const holder = el.closest("label");
      if (holder) { holder.style.opacity = why ? "0.45" : ""; holder.title = why; }
    }
    if (whyEl) { whyEl.textContent = why ? "Unavailable: " + why : ""; whyEl.style.display = why ? "block" : "none"; }
    if (!why && subagentModelSelect && sub && Array.isArray(sub.models)) {
      for (const opt of subagentModelSelect.options) {
        const m = sub.models.find((x) => x.id === opt.value);
        opt.hidden = !m;
        opt.disabled = !m || !m.usable;
        opt.title = !m ? "Not offered by this server" : (m.usable ? "" : m.reason);
      }
      const cur = subagentModelSelect.options[subagentModelSelect.selectedIndex];
      if (cur && cur.disabled) {
        const first = [...subagentModelSelect.options].find((o) => !o.disabled);
        if (first) { subagentModelSelect.value = first.value; prefs.subagentModel = first.value; }
      }
    }
  }
  applySubagentCapabilities();
  document.addEventListener("visibilitychange", () => { if (!document.hidden) applySubagentCapabilities(); });

  if (allowSubagentsCheck) {
    allowSubagentsCheck.addEventListener("change", () => {
      prefs.allowSubagents = allowSubagentsCheck.checked;
      localStorage.setItem("mv_allow_subagents", prefs.allowSubagents ? "1" : "0");
      pushBrainToServer();
      showToast(prefs.allowSubagents ? `🚀 Sub-Agents ON (${prefs.subagentModel})` : "🛑 Sub-Agents OFF (stopped any active jobs)", "accent", 2400);
    });
  }
  if (subagentModelSelect) {
    subagentModelSelect.addEventListener("change", () => {
      prefs.subagentModel = subagentModelSelect.value || "default";
      localStorage.setItem("mv_subagent_model", prefs.subagentModel);
      pushBrainToServer();
      showToast(`🧠 Sub-Agent Model: ${prefs.subagentModel}`, "accent", 2200);
    });
  }
  if (subagentTimeoutSelect) {
    subagentTimeoutSelect.addEventListener("change", () => {
      prefs.subagentTimeoutS = parseInt(subagentTimeoutSelect.value, 10) || 900;
      localStorage.setItem("mv_subagent_timeout", String(prefs.subagentTimeoutS));
      pushBrainToServer();
    });
  }
  if (towerPill) {
    towerPill.addEventListener("click", () => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "cancel_subagents" }));
        haptic(18);
        showToast("⏹ Stopping background sub-agent…", "warn", 2000);
      }
    });
  }
  if (customAccentInput) {
    customAccentInput.addEventListener("input", () => {
      prefs.customAccent = customAccentInput.value;
      localStorage.setItem("mv_custom_accent", prefs.customAccent);
      applyVisualPrefs();
    });
  }
  if (resetAccentBtn) {
    resetAccentBtn.addEventListener("click", () => {
      prefs.customAccent = "";
      localStorage.setItem("mv_custom_accent", "");
      applyVisualPrefs();
      showToast("Accent reset to theme default", "accent", 1600);
    });
  }
  if (glassRange && glassVal) {
    glassRange.addEventListener("input", () => {
      prefs.glassDepth = parseInt(glassRange.value, 10) || 80;
      glassVal.textContent = `${prefs.glassDepth}%`;
      localStorage.setItem("mv_glass_depth", String(prefs.glassDepth));
      applyVisualPrefs();
    });
  }
  if (autoNightThemeCheck) {
    autoNightThemeCheck.addEventListener("change", () => {
      prefs.autoNightTheme = autoNightThemeCheck.checked;
      localStorage.setItem("mv_auto_night", prefs.autoNightTheme ? "1" : "0");
      applyVisualPrefs();
    });
  }
  if (shiftRpmRange && shiftRpmVal) {
    shiftRpmRange.addEventListener("input", () => {
      prefs.shiftRpm = parseInt(shiftRpmRange.value, 10) || 5500;
      shiftRpmVal.textContent = String(prefs.shiftRpm);
      localStorage.setItem("mv_shift_rpm", String(prefs.shiftRpm));
    });
  }
  if (hudFxCheck) {
    hudFxCheck.addEventListener("change", () => {
      prefs.hudFx = hudFxCheck.checked;
      localStorage.setItem("mv_hud_fx", prefs.hudFx ? "1" : "0");
      if (lastObdTelemetry) renderObdHud(lastObdTelemetry);
    });
  }
  if (obdGaugeModeBtn) {
    obdGaugeModeBtn.addEventListener("click", () => {
      prefs.obdGaugeMode = !prefs.obdGaugeMode;
      localStorage.setItem("mv_obd_gauge_mode", prefs.obdGaugeMode ? "1" : "0");
      obdGaugeModeBtn.textContent = prefs.obdGaugeMode ? "📈 Graphs" : "🎛️ Gauges";
      obdGaugeModeBtn.classList.toggle("obd-act-accent", prefs.obdGaugeMode);
      if (lastObdSeries) renderObdCharts(lastObdSeries);
    });
  }

  // --- Analog Radial Dial Gauge Renderer (with Peak-Hold & Redline Arc) ---
  function drawRadialDial(canvas, cfg) {
    const dpr = window.devicePixelRatio || 1;
    const W = 150, H = 126;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cx = W / 2, cy = 74, r = 52;
    const aStart = 0.78 * Math.PI, aEnd = 2.22 * Math.PI;
    const span = aEnd - aStart;
    const val = typeof cfg.value === "number" ? cfg.value : cfg.min;
    const pct = Math.max(0, Math.min(1, (val - cfg.min) / Math.max(0.001, cfg.max - cfg.min)));

    if (typeof cfg.value === "number") {
      radialPeakHold[cfg.id] = radialPeakHold[cfg.id] === undefined ? cfg.value : Math.max(radialPeakHold[cfg.id], cfg.value);
    }
    const peakPct = radialPeakHold[cfg.id] !== undefined
      ? Math.max(0, Math.min(1, (radialPeakHold[cfg.id] - cfg.min) / Math.max(0.001, cfg.max - cfg.min)))
      : null;

    // Background track
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(148,163,184,0.18)";
    ctx.beginPath();
    ctx.arc(cx, cy, r, aStart, aEnd);
    ctx.stroke();

    // Redline arc
    if (typeof cfg.redline === "number") {
      const rPct = Math.max(0, Math.min(1, (cfg.redline - cfg.min) / Math.max(0.001, cfg.max - cfg.min)));
      ctx.strokeStyle = "rgba(239,68,68,0.55)";
      ctx.beginPath();
      ctx.arc(cx, cy, r, aStart + rPct * span, aEnd);
      ctx.stroke();
    }

    // Active value arc
    ctx.strokeStyle = cfg.crit ? "#ef4444" : (cfg.warn ? "#f59e0b" : (cfg.color || "#38bdf8"));
    ctx.beginPath();
    ctx.arc(cx, cy, r, aStart, aStart + pct * span);
    ctx.stroke();

    // Tick marks
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(226,232,240,0.35)";
    for (let i = 0; i <= 8; i++) {
      const a = aStart + (i / 8) * span;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
      ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      ctx.stroke();
    }

    // Peak-hold dot
    if (peakPct !== null) {
      const pa = aStart + peakPct * span;
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(pa) * r, cy + Math.sin(pa) * r, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing needle
    const na = aStart + pct * span;
    ctx.strokeStyle = cfg.crit ? "#f87171" : "#ffffff";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(na) * (r - 10), cy + Math.sin(na) * (r - 10));
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Value + label
    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    const disp = typeof cfg.value === "number" ? (Math.abs(cfg.value) >= 100 ? String(Math.round(cfg.value)) : cfg.value.toFixed(1)) : "—";
    ctx.fillText(`${disp}${cfg.unit || ""}`, cx, cy + 28);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.fillText(cfg.label.toUpperCase(), cx, cy + 43);
  }

  function renderObdHealthBars(latestPt) {
    if (!obdHealthBars || !latestPt) return;
    const bars = [];
    if (typeof latestPt.ltft_b1_pct === "number") {
      const v = latestPt.ltft_b1_pct;
      const pct = Math.max(2, Math.min(98, ((v + 25) / 50) * 100));
      bars.push(
        `<div class="hbar-card"><div class="hbar-head"><span>Fuel Trim B1 (LTFT)</span><span>${v >= 0 ? "+" : ""}${v.toFixed(1)}%</span></div>` +
        `<div class="hbar-track"><div class="hbar-pin" style="left:${pct}%;"></div></div></div>`
      );
    }
    if (typeof latestPt.voltage_v === "number") {
      const v = latestPt.voltage_v;
      const pct = Math.max(2, Math.min(98, ((v - 11.2) / (15.2 - 11.2)) * 100));
      bars.push(
        `<div class="hbar-card"><div class="hbar-head"><span>Battery / Charging</span><span>${v.toFixed(1)}V</span></div>` +
        `<div class="hbar-track volt"><div class="hbar-pin" style="left:${pct}%;"></div></div></div>`
      );
    }
    if (bars.length) {
      obdHealthBars.innerHTML = bars.join("");
      obdHealthBars.style.display = "grid";
    } else {
      obdHealthBars.style.display = "none";
    }
  }

  function renderObdRadialGauges(pts, metric) {
    if (!obdRadialGrid) return;
    if (!prefs.obdGaugeMode || !pts.length) {
      obdRadialGrid.style.display = "none";
      return;
    }
    const last = pts[pts.length - 1] || {};
    const tUnit = metric ? "°C" : "°F";
    const dials = [
      { id: "rpm", label: "RPM", value: last.rpm, min: 0, max: 7000, redline: prefs.shiftRpm || 5500, unit: "", color: "#a78bfa", warn: last.rpm >= (prefs.shiftRpm || 5500) * 0.88, crit: last.rpm >= (prefs.shiftRpm || 5500) },
      { id: "coolant", label: "Coolant", value: last.coolant_f, min: metric ? 40 : 100, max: metric ? 125 : 260, redline: metric ? ((prefs.coolantAlertF - 32) * 5 / 9) : prefs.coolantAlertF, unit: tUnit, color: "#38bdf8", crit: typeof last.coolant_f === "number" && last.coolant_f >= (metric ? ((prefs.coolantAlertF - 32) * 5 / 9) : prefs.coolantAlertF) },
      { id: "volts", label: "Voltage", value: last.voltage_v, min: 11.0, max: 15.5, redline: 14.9, unit: "V", color: "#eab308", crit: typeof last.voltage_v === "number" && last.voltage_v < (prefs.voltAlertV || 12.0) },
      { id: "load", label: typeof last.boost_psi === "number" && last.boost_psi >= 0.8 ? "Boost" : "Load", value: typeof last.boost_psi === "number" && last.boost_psi >= 0.8 ? last.boost_psi : last.load_pct, min: 0, max: typeof last.boost_psi === "number" && last.boost_psi >= 0.8 ? (metric ? 2.0 : 25) : 100, redline: typeof last.boost_psi === "number" && last.boost_psi >= 0.8 ? (metric ? 1.6 : 20) : 90, unit: typeof last.boost_psi === "number" && last.boost_psi >= 0.8 ? (metric ? "bar" : "psi") : "%", color: "#22c55e" },
    ];
    obdRadialGrid.style.display = "grid";
    if (obdRadialGrid.children.length !== dials.length) {
      obdRadialGrid.innerHTML = "";
      for (const d of dials) {
        const card = document.createElement("div");
        card.className = "radial-card";
        const cv = document.createElement("canvas");
        cv.className = "radial-canvas";
        card.appendChild(cv);
        obdRadialGrid.appendChild(card);
      }
    }
    dials.forEach((d, idx) => {
      const card = obdRadialGrid.children[idx];
      if (!card) return;
      card.classList.toggle("crit", !!d.crit);
      const cv = card.querySelector("canvas");
      if (cv) drawRadialDial(cv, d);
    });
  }

  if (toolFillersCheck) {
    toolFillersCheck.addEventListener("change", () => {
      prefs.toolFillers = toolFillersCheck.checked;
      localStorage.setItem("mv_tool_fillers", prefs.toolFillers ? "1" : "0");
      pushBrainToServer();
    });
  }
  if (thinkingCheck) {
    thinkingCheck.addEventListener("change", () => {
      prefs.thinking = thinkingCheck.checked;
      localStorage.setItem("mv_thinking", prefs.thinking ? "1" : "0");
      pushBrainToServer();
      showToast(prefs.thinking ? "🧠 Deep Thinking ON — sharper diagnostics, slower first reply" : "🧠 Deep Thinking OFF", "accent", 2400);
    });
  }
  if (personaModeCheck) {
    personaModeCheck.addEventListener("change", () => {
      prefs.personaMode = personaModeCheck.checked;
      localStorage.setItem("mv_persona_mode", prefs.personaMode ? "1" : "0");
      pushBrainToServer();
      showToast(prefs.personaMode ? "🎭 Persona Mode ON — speaks in character!" : "🎙️ Voice Only mode", "accent", 2200);
    });
  }
  if (autoModelRoutingCheck) {
    autoModelRoutingCheck.addEventListener("change", () => {
      prefs.autoModelRouting = autoModelRoutingCheck.checked;
      localStorage.setItem("mv_auto_model_routing", prefs.autoModelRouting ? "1" : "0");
      pushBrainToServer();
      showToast(prefs.autoModelRouting ? "⚡ Smart Auto-Model Routing ON" : "Manual model selection", "accent", 2200);
    });
  }
  if (autoLogDrivesCheck) {
    autoLogDrivesCheck.addEventListener("change", () => {
      prefs.autoLogDrives = autoLogDrivesCheck.checked;
      localStorage.setItem("mv_auto_log_drives", prefs.autoLogDrives ? "1" : "0");
      pushBrainToServer();
      showToast(prefs.autoLogDrives ? "📓 Auto-Log Drives to Vault ON" : "Auto-Log Drives OFF", "accent", 2200);
    });
  }

  // --- 1-Tap Custom Voice Cloner (Record 8s or Upload Audio) ---
  async function uploadClonedVoiceFile(blob, filename) {
    const rawName = (cloneVoiceName ? cloneVoiceName.value : "").trim();
    if (!rawName) {
      showToast("Enter a voice name first", "warn", 2200);
      if (cloneVoiceName) cloneVoiceName.focus();
      return;
    }
    if (cloneStatus) cloneStatus.textContent = "⏳ Converting & saving voice clip…";
    try {
      const fd = new FormData();
      fd.append("name", rawName);
      fd.append("file", blob, filename || "clip.webm");
      const r = await fetch(apiUrl("api/voices/clone"), { method: "POST", body: fd });
      const d = await r.json();
      if (!r.ok || !d.ok) throw new Error(d.error || `HTTP ${r.status}`);
      if (cloneStatus) cloneStatus.textContent = `✅ Saved "${d.label}" — ready to speak!`;
      if (cloneVoiceName) cloneVoiceName.value = "";
      prefs.voice = d.voice_id;
      localStorage.setItem("mv_voice", prefs.voice);
      await loadVoices();
      if (voiceSelect) voiceSelect.value = prefs.voice;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "set_voice", voice: prefs.voice, speed: prefs.speed }));
      }
      showToast(`🎙️ Cloned voice "${d.label}" ready!`, "accent", 2600);
    } catch (err) {
      if (cloneStatus) cloneStatus.textContent = `❌ ${err.message}`;
      showToast(`Clone failed: ${err.message}`, "warn", 2800);
    }
  }
  if (cloneUploadBtn && cloneFileInput) {
    cloneUploadBtn.addEventListener("click", () => cloneFileInput.click());
    cloneFileInput.addEventListener("change", () => {
      const f = cloneFileInput.files && cloneFileInput.files[0];
      if (f) uploadClonedVoiceFile(f, f.name);
      cloneFileInput.value = "";
    });
  }
  if (cloneRecBtn) {
    cloneRecBtn.addEventListener("click", async () => {
      if (cloneRecording && cloneRecorder) {
        try { cloneRecorder.stop(); } catch (_) {}
        return;
      }
      const rawName = (cloneVoiceName ? cloneVoiceName.value : "").trim();
      if (!rawName) {
        showToast("Enter a voice name first", "warn", 2200);
        if (cloneVoiceName) cloneVoiceName.focus();
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const chunks = [];
        cloneRecorder = new MediaRecorder(stream);
        cloneRecording = true;
        let secs = 8;
        cloneRecBtn.textContent = `⏹ Stop (${secs}s)`;
        if (cloneStatus) cloneStatus.textContent = "🔴 Speak clearly for 8 seconds…";
        const tick = setInterval(() => {
          secs--;
          if (secs > 0 && cloneRecording) cloneRecBtn.textContent = `⏹ Stop (${secs}s)`;
        }, 1000);
        const autoStop = setTimeout(() => {
          if (cloneRecording && cloneRecorder && cloneRecorder.state === "recording") {
            cloneRecorder.stop();
          }
        }, 8200);
        cloneRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size) chunks.push(ev.data); };
        cloneRecorder.onstop = () => {
          clearInterval(tick);
          clearTimeout(autoStop);
          cloneRecording = false;
          cloneRecBtn.textContent = "🔴 Record 8s";
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunks, { type: cloneRecorder.mimeType || "audio/webm" });
          uploadClonedVoiceFile(blob, "recorded_voice.webm");
        };
        cloneRecorder.start();
      } catch (err) {
        cloneRecording = false;
        cloneRecBtn.textContent = "🔴 Record 8s";
        if (cloneStatus) cloneStatus.textContent = `Mic error: ${err.message}`;
      }
    });
  }

  // --- Saved Vehicle Garage (Settings -> OBD & Car) ---
  async function loadGarage() {
    if (!garageList) return;
    try {
      const r = await fetch(apiUrl("api/obd/garage"));
      const d = await r.json();
      const vehicles = Array.isArray(d.vehicles) ? d.vehicles : [];
      const activeId = d.active_id || "";
      const activeVeh = vehicles.find((v) => v.id === activeId) || null;
      activeGarageEngineL = activeVeh ? parseDisplacementL(activeVeh.engine_l) : null;
      garageByVin = Object.fromEntries(vehicles.filter((v) => v.vin && v.engine_l).map((v) => [String(v.vin).toUpperCase(), parseDisplacementL(v.engine_l)]));
      garageList.innerHTML = "";
      if (!vehicles.length) {
        garageList.innerHTML = '<div class="clone-status">No vehicles saved yet.</div>';
        return;
      }
      for (const v of vehicles) {
        const row = document.createElement("div");
        row.className = "garage-item" + (v.id === activeId ? " active" : "");
        const main = document.createElement("div");
        main.className = "garage-item-main";
        const subBits = [];
        if (v.vin) subBits.push(v.vin);
        else subBits.push("Legacy / Manual Profile");
        if (v.notes) subBits.push(v.notes);
        main.innerHTML = `<div class="garage-item-title"></div><div class="garage-item-sub"></div>`;
        main.querySelector(".garage-item-title").textContent = (v.id === activeId ? "✓ " : "") + (v.name || `${v.year || ""} ${v.make || ""} ${v.model || ""}`.trim());
        main.querySelector(".garage-item-sub").textContent = subBits.join(" · ");
        main.addEventListener("click", async () => {
          await fetch(apiUrl("api/obd/garage/active"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: v.id }),
          });
          showToast(`🚘 Active vehicle: ${v.name}`, "accent", 2000);
          loadGarage();
        });
        const del = document.createElement("button");
        del.type = "button";
        del.className = "del-btn";
        del.title = "Remove from Garage";
        del.textContent = "✕";
        del.addEventListener("click", async (e) => {
          e.stopPropagation();
          await fetch(apiUrl(`api/obd/garage/${encodeURIComponent(v.id)}`), { method: "DELETE" });
          loadGarage();
        });
        row.appendChild(main);
        row.appendChild(del);
        garageList.appendChild(row);
      }
    } catch (_) {}
  }
  if (garageAddBtn) {
    garageAddBtn.addEventListener("click", async () => {
      const make = (garageMake ? garageMake.value : "").trim();
      const model = (garageModel ? garageModel.value : "").trim();
      const year = (garageYear ? garageYear.value : "").trim();
      const engine_l = (garageEngine ? garageEngine.value : "").trim();
      if (!make) {
        showToast("Enter at least a Make (e.g. Lincoln, Ford, BMW)", "warn", 2200);
        return;
      }
      await fetch(apiUrl("api/obd/garage"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ year, make, model, engine_l, set_active: true }),
      });
      if (garageYear) garageYear.value = "";
      if (garageMake) garageMake.value = "";
      if (garageModel) garageModel.value = "";
      if (garageEngine) garageEngine.value = "";
      showToast(`🚘 Saved ${year} ${make} ${model} to Garage`, "accent", 2200);
      loadGarage();
    });
  }
  let customInstrTimer = null;
  if (customInstrInput) {
    customInstrInput.addEventListener("input", () => {
      prefs.customInstructions = customInstrInput.value.slice(0, 1000);
      localStorage.setItem("mv_custom_instr", prefs.customInstructions);
      clearTimeout(customInstrTimer);
      customInstrTimer = setTimeout(pushBrainToServer, 450);
    });
  }
  if (obdUnitsSelect) {
    obdUnitsSelect.addEventListener("change", () => {
      prefs.obdUnits = obdUnitsSelect.value === "metric" ? "metric" : "imperial";
      localStorage.setItem("mv_obd_units", prefs.obdUnits);
      syncSettingsUIFromPrefs();
    });
  }
  if (coolantAlertRange && coolantAlertVal) {
    coolantAlertRange.addEventListener("input", () => {
      prefs.coolantAlertF = parseInt(coolantAlertRange.value, 10) || 230;
      coolantAlertVal.textContent = fmtAlertTemp(prefs.coolantAlertF);
      localStorage.setItem("mv_coolant_alert", String(prefs.coolantAlertF));
      if (lastObdTelemetry) renderObdHud(lastObdTelemetry);
    });
  }
  if (oilAlertRange && oilAlertVal) {
    oilAlertRange.addEventListener("input", () => {
      prefs.oilAlertF = parseInt(oilAlertRange.value, 10) || 260;
      oilAlertVal.textContent = fmtAlertTemp(prefs.oilAlertF);
      localStorage.setItem("mv_oil_alert", String(prefs.oilAlertF));
      if (lastObdTelemetry) renderObdHud(lastObdTelemetry);
    });
  }
  if (voltAlertRange && voltAlertVal) {
    voltAlertRange.addEventListener("input", () => {
      prefs.voltAlertV = parseFloat(voltAlertRange.value) || 12.0;
      voltAlertVal.textContent = `${prefs.voltAlertV.toFixed(1)}V`;
      localStorage.setItem("mv_volt_alert", String(prefs.voltAlertV));
      if (lastObdTelemetry) renderObdHud(lastObdTelemetry);
    });
  }

  if (themeSelect) {
    themeSelect.addEventListener("change", () => {
      prefs.theme = themeSelect.value || "cyan";
      localStorage.setItem("mv_theme", prefs.theme);
      applyVisualPrefs();
      haptic(10);
    });
  }
  if (textSizeSelect) {
    textSizeSelect.addEventListener("change", () => {
      prefs.textSize = textSizeSelect.value || "normal";
      localStorage.setItem("mv_text_size", prefs.textSize);
      applyVisualPrefs();
    });
  }
  if (hapticsCheck) {
    hapticsCheck.addEventListener("change", () => {
      prefs.haptics = hapticsCheck.checked;
      localStorage.setItem("mv_haptics", prefs.haptics ? "1" : "0");
      if (prefs.haptics) haptic(14);
    });
  }

  // Backup / Sync / Import / Export / Reset
  if (syncSaveBtn) {
    syncSaveBtn.addEventListener("click", async () => {
      const prev = syncSaveBtn.textContent;
      syncSaveBtn.disabled = true;
      syncSaveBtn.textContent = "⏳ Saving…";
      try {
        const r = await fetch(apiUrl("api/settings"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ settings: prefs }),
        });
        const data = await r.json();
        if (!r.ok || !data.saved) throw new Error(data.error || `HTTP ${r.status}`);
        syncSaveBtn.textContent = "✓ Saved";
        showToast("💾 Saved settings to PinoutAI Vault", "accent", 2200);
        setTimeout(() => { syncSaveBtn.textContent = prev; }, 1400);
      } catch (err) {
        showToast(`⚠️ Save to Vault failed: ${err.message}`, "warn", 3000);
        syncSaveBtn.textContent = prev;
      } finally {
        syncSaveBtn.disabled = false;
      }
    });
  }
  if (syncLoadBtn) {
    syncLoadBtn.addEventListener("click", async () => {
      const prev = syncLoadBtn.textContent;
      syncLoadBtn.disabled = true;
      syncLoadBtn.textContent = "⏳ Loading…";
      try {
        const r = await fetch(apiUrl("api/settings"));
        const data = await r.json();
        if (!data.exists || !data.settings) {
          showToast("📂 No settings saved in PinoutAI Vault yet.", "warn", 2400);
          syncLoadBtn.textContent = prev;
          return;
        }
        applySettingsObject(data.settings, "📂 Restored settings from PinoutAI Vault.");
        syncLoadBtn.textContent = "✓ Loaded";
        setTimeout(() => { syncLoadBtn.textContent = prev; }, 1400);
      } catch (err) {
        showToast(`⚠️ Load from Vault failed: ${err.message}`, "warn", 3000);
        syncLoadBtn.textContent = prev;
      } finally {
        syncLoadBtn.disabled = false;
      }
    });
  }
  if (exportSettingsBtn) {
    exportSettingsBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(prefs, null, 2)], { type: "application/json" });
      saveBlob(blob, `pinout-ai-settings-${new Date().toISOString().slice(0, 10)}.json`);
    });
  }
  if (importSettingsBtn && importSettingsInput) {
    importSettingsBtn.addEventListener("click", () => {
      importSettingsInput.value = "";
      importSettingsInput.click();
    });
    importSettingsInput.addEventListener("change", async () => {
      const f = importSettingsInput.files && importSettingsInput.files[0];
      if (!f) return;
      try {
        const parsed = JSON.parse(await f.text());
        applySettingsObject(parsed, "⬆️ Imported settings backup.");
      } catch (err) {
        addMessage("system", `⚠️ Invalid settings JSON: ${err.message}`);
      }
    });
  }
  if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener("click", () => {
      if (!confirm("Reset all PinoutAI settings back to defaults?")) return;
      applySettingsObject(DEFAULT_PREFS, "↺ Reset all settings to defaults.");
    });
  }

  syncSettingsUIFromPrefs();

  if (adaptiveVadCheck) {
    adaptiveVadCheck.addEventListener("change", () => {
      prefs.adaptiveVad = adaptiveVadCheck.checked;
      localStorage.setItem("mv_adaptive_vad", prefs.adaptiveVad ? "1" : "0");
    });
  }
  if (voiceCmdCheck) {
    voiceCmdCheck.addEventListener("change", () => {
      prefs.voiceCmds = voiceCmdCheck.checked;
      localStorage.setItem("mv_voice_cmds", prefs.voiceCmds ? "1" : "0");
    });
  }
  if (reviewSendCheck) {
    reviewSendCheck.addEventListener("change", () => {
      prefs.reviewBeforeSend = reviewSendCheck.checked;
      localStorage.setItem("mv_review_send", prefs.reviewBeforeSend ? "1" : "0");
    });
  }
  if (obdAlertsCheck) {
    obdAlertsCheck.addEventListener("change", () => {
      prefs.obdAlerts = obdAlertsCheck.checked;
      localStorage.setItem("mv_obd_alerts", prefs.obdAlerts ? "1" : "0");
    });
  }
  if (quickBarCheck) {
    quickBarCheck.addEventListener("change", () => {
      prefs.showQuickBar = quickBarCheck.checked;
      localStorage.setItem("mv_quick_bar", prefs.showQuickBar ? "1" : "0");
      if (quickBar) quickBar.style.display = prefs.showQuickBar ? "flex" : "none";
    });
  }

  // Quick-action preset chips
  if (quickBar) {
    quickBar.addEventListener("click", (e) => {
      const chip = e.target.closest(".quick-chip");
      if (!chip) return;
      unlockAudio();
      const action = chip.getAttribute("data-quick");
      if (action === "car") {
        sendUserText("Give me a quick car health check from OBD.", { fromVoice: false });
      } else if (action === "farm") {
        sendUserText("Check farm status and tell me which models are loaded.", { fromVoice: false });
      } else if (action === "idpart") {
        autoPromptAfterPhoto = "Identify this part or component and give me key specs.";
        if (photoInput) { photoInput.value = ""; photoInput.click(); }
      } else if (action === "weather") {
        sendUserText("What's the weather and traffic looking like right now?", { fromVoice: false });
      } else if (action === "savecall") {
        if (!currentSessionId && !lastAssistantText) {
          addMessage("system", "Nothing in this call to save yet.");
          return;
        }
        saveToVault({
          title: sessionSub.textContent.split("·")[0].trim() || "Voice Call",
          content: currentSessionId ? "" : lastAssistantText,
          sessionId: currentSessionId,
          btn: chip,
        });
      }
    });
  }

  if (verbositySelect) {
    verbositySelect.addEventListener("change", () => {
      prefs.verbosity = verbositySelect.value;
      localStorage.setItem("mv_verbosity", prefs.verbosity);
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "set_verbosity", verbosity: prefs.verbosity }));
      }
    });
  }

  if (audioCuesCheck) {
    audioCuesCheck.addEventListener("change", () => {
      prefs.audioCues = audioCuesCheck.checked;
      localStorage.setItem("mv_audio_cues", prefs.audioCues ? "1" : "0");
    });
  }

  if (sttModelSelect) {
    sttModelSelect.addEventListener("change", () => {
      prefs.sttModel = sttModelSelect.value;
      localStorage.setItem("mv_stt_model", prefs.sttModel);
    });
  }

  if (sttVocabInput) {
    sttVocabInput.addEventListener("input", () => {
      prefs.sttVocab = sttVocabInput.value.trim();
      localStorage.setItem("mv_stt_vocab", prefs.sttVocab);
    });
  }

  if (silenceRange && silenceVal) {
    silenceRange.addEventListener("input", () => {
      prefs.silenceMs = parseInt(silenceRange.value, 10);
      silenceVal.textContent = `${(prefs.silenceMs / 1000).toFixed(1)}s`;
      localStorage.setItem("mv_silence_ms", String(prefs.silenceMs));
    });
  }

  voiceSelect.addEventListener("change", () => {
    prefs.voice = voiceSelect.value;
    localStorage.setItem("mv_voice", prefs.voice);
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "set_voice", voice: prefs.voice, speed: prefs.speed }));
    }
  });

  speedRange.addEventListener("input", () => {
    prefs.speed = parseFloat(speedRange.value);
    speedVal.textContent = `${prefs.speed.toFixed(2)}x`;
    localStorage.setItem("mv_speed", String(prefs.speed));
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "set_voice", voice: prefs.voice, speed: prefs.speed }));
    }
  });

  vadRange.addEventListener("input", () => {
    prefs.vadLevel = parseInt(vadRange.value, 10);
    vadVal.textContent = VAD_LABELS[prefs.vadLevel] || "Normal";
    localStorage.setItem("mv_vad", String(prefs.vadLevel));
  });

  tapPttCheck.addEventListener("change", () => {
    prefs.tapPtt = tapPttCheck.checked;
    localStorage.setItem("mv_tap_ptt", prefs.tapPtt ? "1" : "0");
    updateOrbUI();
  });

  if (bargeInCheck) {
    bargeInCheck.addEventListener("change", () => {
      prefs.bargeIn = bargeInCheck.checked;
      localStorage.setItem("mv_barge_in", prefs.bargeIn ? "1" : "0");
    });
  }

  if (keepScreenOnCheck) {
    keepScreenOnCheck.addEventListener("change", () => {
      prefs.keepScreenOn = keepScreenOnCheck.checked;
      localStorage.setItem("mv_keep_screen_on", prefs.keepScreenOn ? "1" : "0");
      if (liveCallActive) {
        if (prefs.keepScreenOn) requestWakeLockIfDesired();
        else releaseWakeLock();
      }
    });
  }

  if (latencyCheck) {
    latencyCheck.addEventListener("change", () => {
      prefs.showLatency = latencyCheck.checked;
      localStorage.setItem("mv_show_latency", prefs.showLatency ? "1" : "0");
      if (!prefs.showLatency && latencyPill) latencyPill.style.display = "none";
    });
  }

  settingsBtn.addEventListener("click", () => {
    syncSettingsUIFromPrefs();
    settingsModal.classList.add("open");
  });
  closeSettingsBtn.addEventListener("click", () => settingsModal.classList.remove("open"));
  if (closeSettingsTopBtn) closeSettingsTopBtn.addEventListener("click", () => settingsModal.classList.remove("open"));
  settingsModal.addEventListener("click", (e) => {
    if (e.target === settingsModal) settingsModal.classList.remove("open");
  });

  // Register Service Worker for Android Pixel home-screen install
  if ("serviceWorker" in navigator) {
    if (window.PinoutNative) {
      // The app carries the page itself; drop any copy an older version cached.
      navigator.serviceWorker.getRegistrations().then((all) => all.forEach((r) => r.unregister())).catch(() => {});
      window.caches?.keys().then((keys) => keys.forEach((k) => window.caches.delete(k))).catch(() => {});
    } else {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  }

  function maybeSpeakObdAlert(key, spokenMsg) {
    if (!prefs.obdAlerts) return;
    const now = Date.now();
    if (obdAlertCooldowns[key] && now - obdAlertCooldowns[key] < 5 * 60 * 1000) return;
    obdAlertCooldowns[key] = now;
    haptic([40, 60, 40, 60, 80]);
    showToast(`🚨 ${spokenMsg}`, "warn", 4500);
    addMessage("system", `🚨 OBD Alert: ${spokenMsg}`);
    if (!isPlaying && !isRecording && !replyAudioMuted) {
      replayText(spokenMsg, null, null, { showBar: false });
    }
  }

  // Trip average MPG comes from the trip the phone is recording, so the top bar
  // and the Trips screen always agree.
  let tripMpg = null;
  let lastPhoneDtcCount = 0;
  let tripMpgFetchMs = 0;

  async function refreshTripMpg() {
    if (!window.PinoutNative || Date.now() - tripMpgFetchMs < 10000) return;
    tripMpgFetchMs = Date.now();
    try {
      const r = await fetch("http://127.0.0.1:8765/trips?current=1", { cache: "no-store" });
      const t = (await r.json()).current;
      tripMpg = t && t.fuel_miles >= 0.2 && t.gallons > 0 ? { mpg: t.fuel_miles / t.gallons, miles: t.fuel_miles } : null;
    } catch (_) {}
  }

  // The car answers about two requests a second, so only speed/RPM/MAP are asked
  // for every round; everything else is read now and then.
  function applyDashPolling() {
    if (!window.PinoutNative || localStorage.getItem("mv_obd_custom_tune") === "1") return;
    fetch("http://127.0.0.1:8765/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cycle_ms: 0, focused_mode: false,
        pid_intervals: {
          speed_mph: 100, rpm: 100, map_kpa: 100, maf_gps: 100,
          throttle_pct: 6000, coolant_f: 8000, iat_f: 8000, stft_b1_pct: 15000,
          ltft_b1_pct: 20000, load_pct: 3000, voltage_v: 20000, stft_b2_pct: 30000,
          ltft_b2_pct: 30000, fuel_rail_psi: 30000, cmd_lambda: 30000, oil_temp_f: 30000,
          mil_on: 60000, baro_kpa: 60000, fuel_level_pct: 60000, dist_since_clear_mi: 60000,
        },
      }),
    }).catch(() => {});
  }

  // The car's name is looked up by the server; keep it on the phone for when it's out of reach.
  let garageAsked = false;
  function carNames() {
    try { return JSON.parse(localStorage.getItem("mv_car_names")) || {}; } catch (_) { return {}; }
  }
  function rememberCarName(vin, label) {
    if (!vin || !label || carNames()[vin] === label) return;
    localStorage.setItem("mv_car_names", JSON.stringify({ ...carNames(), [vin]: label }));
  }
  function carName(vin) {
    if (!vin) return "";
    const known = carNames()[vin];
    if (!known && !garageAsked) {
      garageAsked = true;
      fetch(apiUrl("api/obd/garage")).then((r) => r.json()).then((g) => {
        const car = (g.vehicles || []).find((v) => v.vin === vin);
        if (car) rememberCarName(vin, car.name);
      }).catch(() => {});
    }
    return known || "";
  }

  function renderObdHud(t) {
    if (!obdHud) return;
    if (!obdConnected || !t || !t.connected) {
      obdHud.style.display = "none";
      if (obdGraphsBtn) obdGraphsBtn.style.display = "none";
      renderDriveGaugeDeck(null);
      return;
    }
    lastObdTelemetry = t;
    window.mvObdVin = t.vin || "";
    if (obdGraphsBtn) obdGraphsBtn.style.display = "inline-flex";
    if (t.vehicle_label) lastObdVehicleLabel = t.vehicle_label;
    rememberCarName(t.vin, t.vehicle_label);
    if (!lastObdVehicleLabel) lastObdVehicleLabel = carName(t.vin);
    if (t.protocol) lastObdProtocol = t.protocol;

    const metric = prefs.obdUnits === "metric";
    const fToC = (f) => (f - 32) * 5 / 9;
    const coolantCrit = prefs.coolantAlertF || 230;
    const coolantWarn = coolantCrit - 15;
    const oilCrit = prefs.oilAlertF || 260;
    const oilWarn = oilCrit - 15;
    const voltCrit = prefs.voltAlertV || 12.0;

    // Proactive alerts (run regardless of which 4 tiles are selected!)
    if (typeof t.coolant_f === "number" && t.coolant_f >= coolantCrit) {
      const spoken = metric ? `${Math.round(fToC(t.coolant_f))} degrees Celsius` : `${Math.round(t.coolant_f)} degrees Fahrenheit`;
      maybeSpeakObdAlert("coolant", `Heads up, coolant temperature hit ${spoken}.`);
    }
    if (typeof t.rpm === "number" && t.rpm > 500 && typeof t.voltage_v === "number" && t.voltage_v < voltCrit) {
      maybeSpeakObdAlert("voltage", `Heads up, battery voltage dropped to ${t.voltage_v.toFixed(1)} volts with the engine running.`);
    }
    if (typeof t.oil_temp_f === "number" && t.oil_temp_f >= oilCrit) {
      const spoken = metric ? `${Math.round(fToC(t.oil_temp_f))} degrees Celsius` : `${Math.round(t.oil_temp_f)} degrees Fahrenheit`;
      maybeSpeakObdAlert("oil_temp", `Heads up, engine oil temperature hit ${spoken}.`);
    }
    if (!Array.isArray(t.active_dtcs) && typeof t.dtc_count === "number" && t.dtc_count > lastPhoneDtcCount) {
      fetchPhoneJson("/dtcs", 15000).then((d) => {
        for (const code of (d && d.connected && d.active) || []) {
          if (!seenActiveDtcs.has(code)) {
            seenActiveDtcs.add(code);
            maybeSpeakObdAlert(`dtc_${code}`, `New check engine code detected: ${code}.`);
          }
        }
      });
    }
    if (typeof t.dtc_count === "number") lastPhoneDtcCount = t.dtc_count;
    if (Array.isArray(t.active_dtcs)) {
      for (const code of t.active_dtcs) {
        if (!seenActiveDtcs.has(code)) {
          seenActiveDtcs.add(code);
          maybeSpeakObdAlert(`dtc_${code}`, `New check engine code detected: ${code}.`);
        }
      }
    }

    refreshTripMpg(t.vin);

    const tileBuilders = {
      iat: () => {
        if (typeof t.iat_f !== "number") return null;
        return { val: metric ? `${Math.round(fToC(t.iat_f))}°C` : `${Math.round(t.iat_f)}°`, lbl: "INTAKE AIR", cls: "" };
      },
      trip_mpg: () => {
        if (!tripMpg) return { val: "—", lbl: "AVG MPG", cls: "" };
        return metric
          ? { val: (235.215 / tripMpg.mpg).toFixed(1), lbl: "TRIP L/100", cls: "ok" }
          : { val: tripMpg.mpg.toFixed(1), lbl: "AVG MPG", cls: "ok" };
      },
      coolant: () => {
        if (typeof t.coolant_f !== "number") return null;
        const cls = t.coolant_f >= coolantCrit ? "crit" : t.coolant_f >= coolantWarn ? "warn" : "ok";
        const val = metric ? `${Math.round(fToC(t.coolant_f))}°C` : `${Math.round(t.coolant_f)}°`;
        return { val, lbl: "COOLANT", cls };
      },
      econ_boost: () => {
        if (typeof t.boost_psi === "number" && t.boost_psi >= 1.0) {
          return metric
            ? { val: `+${(t.boost_psi * 0.06895).toFixed(2)}`, lbl: "BOOST BAR", cls: "ok" }
            : { val: `+${t.boost_psi.toFixed(1)}`, lbl: "BOOST PSI", cls: "ok" };
        }
        if (typeof t.est_mpg === "number" && t.est_mpg > 1) {
          return metric
            ? { val: (235.215 / t.est_mpg).toFixed(1), lbl: "L/100KM", cls: "ok" }
            : { val: t.est_mpg.toFixed(1), lbl: "EST MPG", cls: "ok" };
        }
        if (typeof t.map_kpa === "number") return { val: `${Math.round(t.map_kpa)}`, lbl: "MAP KPA", cls: "" };
        if (typeof t.load_pct === "number") return { val: `${Math.round(t.load_pct)}%`, lbl: "LOAD", cls: "" };
        return null;
      },
      rpm: () => {
        if (typeof t.rpm !== "number") return null;
        return { val: `${Math.round(t.rpm)}`, lbl: "RPM", cls: t.rpm >= 5500 ? "warn" : "" };
      },
      volts: () => {
        if (typeof t.voltage_v !== "number") return null;
        const running = typeof t.rpm === "number" && t.rpm > 500;
        const cls = running && t.voltage_v < voltCrit ? "crit" : (running && t.voltage_v < voltCrit + 0.6) || t.voltage_v < 11.9 ? "warn" : "ok";
        return { val: `${t.voltage_v.toFixed(1)}V`, lbl: "VOLTS", cls };
      },
      oil: () => {
        if (typeof t.oil_temp_f !== "number") return null;
        const cls = t.oil_temp_f >= oilCrit ? "crit" : t.oil_temp_f >= oilWarn ? "warn" : "ok";
        const val = metric ? `${Math.round(fToC(t.oil_temp_f))}°C` : `${Math.round(t.oil_temp_f)}°`;
        return { val, lbl: "OIL TEMP", cls };
      },
      ltft: () => {
        if (typeof t.ltft_b1_pct !== "number") return null;
        const sign = t.ltft_b1_pct >= 0 ? "+" : "";
        const cls = Math.abs(t.ltft_b1_pct) >= 15 ? "crit" : Math.abs(t.ltft_b1_pct) >= 10 ? "warn" : "ok";
        return { val: `${sign}${t.ltft_b1_pct.toFixed(1)}%`, lbl: "LTFT B1", cls };
      },
      map: () => (typeof t.map_kpa === "number" ? { val: `${Math.round(t.map_kpa)}`, lbl: "MAP KPA", cls: "" } : null),
      speed: () => {
        if (typeof t.speed_mph !== "number") return null;
        return metric
          ? { val: `${Math.round(t.speed_mph * 1.60934)}`, lbl: "KM/H", cls: "" }
          : { val: `${Math.round(t.speed_mph)}`, lbl: "MPH", cls: "" };
      },
      load: () => (typeof t.load_pct === "number" ? { val: `${Math.round(t.load_pct)}%`, lbl: "LOAD", cls: "" } : null),
    };

    const chosenOrder = Array.isArray(prefs.hudTiles) && prefs.hudTiles.length ? prefs.hudTiles : DEFAULT_HUD_TILES;
    const shown = [];
    for (const id of chosenOrder) {
      if (shown.length >= 4) break;
      const built = tileBuilders[id] ? tileBuilders[id]() : null;
      if (built) shown.push(built);
    }
    // Fall back to any available tiles if car is accessory/idle and selected PIDs aren't reporting yet
    if (!shown.length) {
      for (const id of ["coolant", "volts", "rpm", "econ_boost", "oil"]) {
        if (shown.length >= 4) break;
        const built = tileBuilders[id]();
        if (built) shown.push(built);
      }
    }

    const activeCount = Array.isArray(t.active_dtcs) ? t.active_dtcs.length : (typeof t.dtc_count === "number" ? t.dtc_count : 0);
    const celText = (t.mil_on === 1 || activeCount > 0) ? `⚠️ ${activeCount > 0 ? activeCount + " code" + (activeCount === 1 ? "" : "s") : "CEL"} · ` : "";

    if (!shown.length) {
      obdHud.style.display = "none";
      return;
    }

    // Track rolling 20-pt sparkline micro-history for HUD tiles
    const pushSpark = (k, v) => {
      if (typeof v !== "number" || !Number.isFinite(v)) return;
      if (!hudSparkHistory[k]) hudSparkHistory[k] = [];
      hudSparkHistory[k].push(v);
      if (hudSparkHistory[k].length > 20) hudSparkHistory[k].shift();
    };
    pushSpark("COOLANT", t.coolant_f);
    pushSpark("RPM", t.rpm);
    pushSpark("VOLTS", t.voltage_v);
    pushSpark("OIL TEMP", t.oil_temp_f);
    pushSpark("LTFT B1", t.ltft_b1_pct);
    pushSpark("MAP KPA", t.map_kpa);
    pushSpark("LOAD", t.load_pct);
    pushSpark("BOOST PSI", t.boost_psi);
    pushSpark("EST MPG", t.est_mpg);

    const buildSparkSvg = (lbl) => {
      const arr = hudSparkHistory[lbl];
      if (!prefs.hudFx || !arr || arr.length < 3) return "";
      const mn = Math.min(...arr), mx = Math.max(...arr);
      const span = Math.max(0.001, mx - mn);
      const pts = arr.map((v, i) => `${((i / (arr.length - 1)) * 100).toFixed(1)},${(38 - ((v - mn) / span) * 30).toFixed(1)}`).join(" ");
      return `<svg class="obd-tile-spark" viewBox="0 0 100 40" preserveAspectRatio="none"><polyline fill="none" stroke="currentColor" stroke-width="2.2" points="${pts}"/></svg>`;
    };

    const shiftHtml = buildMpgBarHtml(t, Boolean(t && t.connected), metric, true);

    const vehText = lastObdVehicleLabel || ["OBD Live", lastObdProtocol].filter(Boolean).join(" · ");
    const tileHtml = shown
      .map((item) => `<div class="hud-tile obd-tile ${item.cls}">${buildSparkSvg(item.lbl)}<div class="hud-tile-val obd-tile-val">${escapeHtml(item.val)}</div><div class="hud-tile-lbl obd-tile-lbl">${escapeHtml(item.lbl)}</div></div>`)
      .join("");
    obdHud.innerHTML =
      `<div class="obd-hud-head"><span class="obd-hud-vehicle">${celText}🚗 ${escapeHtml(vehText)}</span><span class="obd-hud-link">📊 Graphs ›</span></div>` +
      shiftHtml +
      `<div class="obd-hud-tiles" style="grid-template-columns:repeat(${shown.length},minmax(0,1fr));">${tileHtml}</div>`;
    obdHud.style.display = "flex";
    renderDriveGaugeDeck(t);
  }

  // --- v31: High-Speed OBD Polling Loop + Direct On-Device Bridge Fast-Path + PinOut-Grade PID Tuner ---
  const OBD_TUNER_PIDS = [
    { key: "rpm", name: "Engine RPM (010C)", defMs: 150 },
    { key: "speed_mph", name: "Vehicle Speed (010D)", defMs: 150 },
    { key: "load_pct", name: "Engine Load (0104)", defMs: 150 },
    { key: "throttle_pct", name: "Throttle Position (0111)", defMs: 150 },
    { key: "map_kpa", name: "Intake MAP / Boost (010B)", defMs: 150 },
    { key: "maf_gps", name: "Mass Air Flow / MPG (0110)", defMs: 150 },
    { key: "fuel_rate_lph", name: "ECU Fuel Rate (015E)", defMs: 150 },
    { key: "coolant_f", name: "Coolant Temp (0105)", defMs: 2500 },
    { key: "voltage_v", name: "Battery Voltage (ATRV)", defMs: 2500 },
    { key: "stft_b1_pct", name: "Short-Term Fuel Trim B1 (0106)", defMs: 1000 },
    { key: "ltft_b1_pct", name: "Long-Term Fuel Trim B1 (0107)", defMs: 1000 },
    { key: "stft_b2_pct", name: "Short-Term Fuel Trim B2 (0108)", defMs: 1000 },
    { key: "ltft_b2_pct", name: "Long-Term Fuel Trim B2 (0109)", defMs: 1000 },
    { key: "iat_f", name: "Intake Air Temp (010F)", defMs: 2500 },
    { key: "oil_temp_f", name: "Engine Oil Temp (015C)", defMs: 2500 },
    { key: "fuel_rail_psi", name: "Fuel Rail Pressure (0123)", defMs: 1000 },
    { key: "cmd_lambda", name: "Commanded Lambda (0144)", defMs: 1000 },
    { key: "mil_on", name: "MIL / Check Engine Status (0101)", defMs: 10000 },
    { key: "fuel_level_pct", name: "Fuel Tank Level (012F)", defMs: 10000 },
  ];

  let fuelProfiles = {};
  fetch(apiUrl("api/obd/fuel-profiles")).then((r) => r.json()).then((p) => {
    fuelProfiles = p || {};
    if (window.PinoutNative && PinoutNative.setFuelProfiles) PinoutNative.setFuelProfiles(JSON.stringify(fuelProfiles));
  }).catch(() => {});
  let obdUiRefreshMs = Math.max(100, Math.min(2000, parseInt(localStorage.getItem("mv_obd_ui_ms") || "250", 10) || 250));
  let obdDirectLocal = localStorage.getItem("mv_obd_direct_local") !== "0";
  let obdDirectUrl = null; // discovered "http://127.0.0.1:8765" or "http://127.0.0.1:8766" inside APK
  let obdPollInFlight = false;
  let obdPollTimer = null;
  let lastDtcFetchMs = 0;
  window.addEventListener("mv-codes-cleared", () => { lastDtcFetchMs = 0; });
  let obdBridgeConfig = {
    cycle_ms: 50,
    adaptive_timing: 2,
    fast_frame_count: true,
    protocol_override: "0",
    focused_mode: false,
    focused_pids: ["rpm", "coolant_f", "voltage_v", "load_pct", "speed_mph", "map_kpa"],
    pid_intervals: Object.fromEntries(OBD_TUNER_PIDS.map((p) => [p.key, p.defMs])),
    pid_enabled: Object.fromEntries(OBD_TUNER_PIDS.map((p) => [p.key, true])),
  };

  function updateObdSpeedBadges(t) {
    const hz = t && typeof t.poll_hz === "number" && t.poll_hz > 0 ? t.poll_hz : null;
    const cyc = t && typeof t.cycle_ms === "number" && t.cycle_ms > 0 ? t.cycle_ms : null;
    const pps = t && typeof t.pids_per_sec === "number" && t.pids_per_sec > 0 ? t.pids_per_sec : null;
    if (driveHzBadge) {
      if (obdConnected && hz) {
        driveHzBadge.style.display = "inline-flex";
        driveHzBadge.textContent = `⚡ ${hz.toFixed(1)} Hz`;
      } else {
        driveHzBadge.style.display = "none";
      }
    }
    if (obdTunerLiveStats) {
      if (obdConnected && hz) {
        obdTunerLiveStats.textContent = `⚡ ${hz.toFixed(1)} Hz · ${cyc || 0}ms · ${pps ? pps.toFixed(1) + " PID/s" : ""}`.replace(/ · $/, "");
      } else {
        obdTunerLiveStats.textContent = obdConnected ? "Live" : "Standby";
      }
    }
  }

  function renderObdPidRateList() {
    if (!obdPidRateList) return;
    const q = (obdPidSearchInput ? obdPidSearchInput.value : "").trim().toLowerCase();
    const intervals = obdBridgeConfig.pid_intervals || {};
    const enabledMap = obdBridgeConfig.pid_enabled || {};
    const rows = OBD_TUNER_PIDS.filter((p) => !q || p.name.toLowerCase().includes(q) || p.key.toLowerCase().includes(q));
    obdPidRateList.innerHTML = "";
    for (const p of rows) {
      const en = enabledMap[p.key] !== false;
      const ms = intervals[p.key] || p.defMs;
      const hz = ms <= 1000 ? `${(1000 / ms).toFixed(ms < 250 ? 0 : 1)}Hz` : `${(ms / 1000).toFixed(1)}s`;
      const cls = ms <= 250 ? "fast" : ms <= 1000 ? "med" : "slow";

      const row = document.createElement("div");
      row.className = `pid-rate-row${en ? "" : " off"}`;

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = en;
      cb.addEventListener("change", () => {
        obdBridgeConfig.pid_enabled[p.key] = cb.checked;
        row.classList.toggle("off", !cb.checked);
        pushObdTunerConfig({ pid_enabled: { [p.key]: cb.checked } });
      });

      const nm = document.createElement("span");
      nm.className = "pid-rate-name";
      nm.textContent = p.name;

      const hzEl = document.createElement("span");
      hzEl.className = `pid-rate-hz ${cls}`;
      hzEl.textContent = hz;

      const sel = document.createElement("select");
      sel.className = "pid-rate-sel";
      for (const [val, lbl] of [[100, "100ms"], [150, "150ms"], [250, "250ms"], [500, "500ms"], [1000, "1.0s"], [2500, "2.5s"], [5000, "5.0s"], [10000, "10s"]]) {
        const opt = document.createElement("option");
        opt.value = String(val);
        opt.textContent = lbl;
        if (val === ms) opt.selected = true;
        sel.appendChild(opt);
      }
      sel.addEventListener("change", () => {
        const nms = parseInt(sel.value, 10) || 250;
        obdBridgeConfig.pid_intervals[p.key] = nms;
        hzEl.textContent = nms <= 1000 ? `${(1000 / nms).toFixed(nms < 250 ? 0 : 1)}Hz` : `${(nms / 1000).toFixed(1)}s`;
        hzEl.className = `pid-rate-hz ${nms <= 250 ? "fast" : nms <= 1000 ? "med" : "slow"}`;
        pushObdTunerConfig({ pid_intervals: { [p.key]: nms } });
      });

      row.appendChild(cb);
      row.appendChild(nm);
      row.appendChild(hzEl);
      row.appendChild(sel);
      obdPidRateList.appendChild(row);
    }
  }

  function syncObdTunerUi() {
    if (obdUiRefreshSelect) obdUiRefreshSelect.value = String(obdUiRefreshMs);
    if (obdDirectLocalCheck) obdDirectLocalCheck.checked = obdDirectLocal;
    if (obdAdaptiveTimingSelect) obdAdaptiveTimingSelect.value = String(obdBridgeConfig.adaptive_timing ?? 2);
    if (obdProtocolOverrideSelect) obdProtocolOverrideSelect.value = String(obdBridgeConfig.protocol_override ?? "0");
    if (obdFocusedCheck) obdFocusedCheck.checked = !!obdBridgeConfig.focused_mode;
    if (obdFastFrameCheck) obdFastFrameCheck.checked = obdBridgeConfig.fast_frame_count !== false;
    renderObdPidRateList();
  }

  async function loadObdTunerConfig() {
    const url = (obdDirectLocal && obdDirectUrl) ? `${obdDirectUrl}/config` : apiUrl("api/obd/config");
    try {
      const r = await fetch(url, { cache: "no-store" });
      const d = await r.json();
      if (d && (d.ok || d.pid_intervals)) {
        obdBridgeConfig = Object.assign({}, obdBridgeConfig, d);
        syncObdTunerUi();
        updateObdSpeedBadges(d);
      }
    } catch (_) {
      syncObdTunerUi();
    }
  }

  async function pushObdTunerConfig(patch) {
    localStorage.setItem("mv_obd_custom_tune", "1");
    Object.assign(obdBridgeConfig, patch);
    const urls = [];
    if (obdDirectLocal && obdDirectUrl) urls.push(`${obdDirectUrl}/config`);
    urls.push(apiUrl("api/obd/config"));
    for (const u of urls) {
      try {
        const r = await fetch(u, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const d = await r.json();
        if (d && (d.ok || d.pid_intervals)) {
          obdBridgeConfig = Object.assign({}, obdBridgeConfig, d);
          updateObdSpeedBadges(d);
          break;
        }
      } catch (_) {}
    }
  }

  function useAutomaticPolling() {
    localStorage.removeItem("mv_obd_custom_tune");
    applyDashPolling();
    showToast("Automatic reading speed restored", "accent", 2000);
  }
  document.getElementById("obdPresetAuto")?.addEventListener("click", useAutomaticPolling);

  function applyObdSpeedPreset(kind) {
    let uiMs = 250, patch = {};
    if (kind === "track") {
      uiMs = 100;
      patch = {
        cycle_ms: 0, adaptive_timing: 2, fast_frame_count: true, focused_mode: true,
        focused_pids: ["rpm", "coolant_f", "voltage_v", "load_pct", "speed_mph", "map_kpa"],
        pid_intervals: { rpm: 100, speed_mph: 100, load_pct: 100, map_kpa: 100, throttle_pct: 100, coolant_f: 2500, voltage_v: 2500 },
      };
      showToast("🔥 Track OBD Preset: Max Hz Focused Mode", "accent", 2200);
    } else if (kind === "fast") {
      uiMs = 250;
      patch = {
        cycle_ms: 50, adaptive_timing: 2, fast_frame_count: true, focused_mode: false,
        pid_intervals: { rpm: 150, speed_mph: 150, load_pct: 150, map_kpa: 150, throttle_pct: 150, maf_gps: 200, coolant_f: 2500, voltage_v: 2500, stft_b1_pct: 1000, ltft_b1_pct: 1000 },
      };
      showToast("🚗 Fast Daily OBD Preset (4 Hz tiered)", "accent", 2200);
    } else if (kind === "safe") {
      uiMs = 350;
      patch = {
        cycle_ms: 120, adaptive_timing: 1, fast_frame_count: false, focused_mode: false,
        pid_intervals: { rpm: 300, speed_mph: 350, load_pct: 350, map_kpa: 350, coolant_f: 3000, voltage_v: 3000 },
      };
      showToast("🛡️ Legacy Safe OBD Preset (pre-2004 ECUs)", "accent", 2200);
    } else if (kind === "eco") {
      uiMs = 1000;
      patch = { cycle_ms: 400, adaptive_timing: 1, fast_frame_count: true, focused_mode: false };
      showToast("🔋 Eco OBD Preset (1 Hz)", "accent", 2000);
    }
    obdUiRefreshMs = uiMs;
    localStorage.setItem("mv_obd_ui_ms", String(obdUiRefreshMs));
    pushObdTunerConfig(patch).then(syncObdTunerUi);
    scheduleNextObdPoll(true);
  }

  if (driveHzBadge) {
    driveHzBadge.addEventListener("click", () => {
      haptic(10);
      if (settingsModal) {
        settingsModal.classList.add("open");
        const obdTab = document.querySelector('#settingsTabs .stab-btn[data-tab="obd"]');
        if (obdTab) obdTab.click();
        loadObdTunerConfig();
      }
    });
  }
  if (obdPresetTrack) obdPresetTrack.addEventListener("click", () => applyObdSpeedPreset("track"));
  if (obdPresetFast) obdPresetFast.addEventListener("click", () => applyObdSpeedPreset("fast"));
  if (obdPresetSafe) obdPresetSafe.addEventListener("click", () => applyObdSpeedPreset("safe"));
  if (obdPresetEco) obdPresetEco.addEventListener("click", () => applyObdSpeedPreset("eco"));
  if (obdUiRefreshSelect) {
    obdUiRefreshSelect.value = String(obdUiRefreshMs);
    obdUiRefreshSelect.addEventListener("change", () => {
      obdUiRefreshMs = Math.max(100, Math.min(2000, parseInt(obdUiRefreshSelect.value, 10) || 250));
      localStorage.setItem("mv_obd_ui_ms", String(obdUiRefreshMs));
      scheduleNextObdPoll(true);
      showToast(`⚡ UI Refresh: ${obdUiRefreshMs}ms`, "accent", 1600);
    });
  }
  if (obdDirectLocalCheck) {
    obdDirectLocalCheck.checked = obdDirectLocal;
    obdDirectLocalCheck.addEventListener("change", () => {
      obdDirectLocal = obdDirectLocalCheck.checked;
      localStorage.setItem("mv_obd_direct_local", obdDirectLocal ? "1" : "0");
      if (!obdDirectLocal) obdDirectUrl = null;
    });
  }
  if (obdAdaptiveTimingSelect) {
    obdAdaptiveTimingSelect.addEventListener("change", () => {
      pushObdTunerConfig({ adaptive_timing: parseInt(obdAdaptiveTimingSelect.value, 10) });
      showToast(`⚡ ELM327 ATAT${obdAdaptiveTimingSelect.value} applied`, "accent", 1800);
    });
  }
  if (obdProtocolOverrideSelect) {
    obdProtocolOverrideSelect.addEventListener("change", () => {
      pushObdTunerConfig({ protocol_override: obdProtocolOverrideSelect.value });
      showToast(`🔌 Protocol override ATSP${obdProtocolOverrideSelect.value}`, "accent", 2000);
    });
  }
  if (obdFocusedCheck) {
    obdFocusedCheck.addEventListener("change", () => {
      const on = obdFocusedCheck.checked;
      pushObdTunerConfig({ focused_mode: on });
      showToast(on ? "🎯 Focused Polling ON (max cockpit Hz)" : "📡 Full-PID Tiered Polling", "accent", 2000);
    });
  }
  if (obdFastFrameCheck) {
    obdFastFrameCheck.addEventListener("change", () => {
      pushObdTunerConfig({ fast_frame_count: obdFastFrameCheck.checked });
    });
  }
  if (obdPidSearchInput) obdPidSearchInput.addEventListener("input", renderObdPidRateList);
  if (obdBulkApplyBtn) {
    obdBulkApplyBtn.addEventListener("click", () => {
      const ms = parseInt(obdBulkRateSelect ? obdBulkRateSelect.value : "250", 10) || 250;
      const ints = {};
      for (const p of OBD_TUNER_PIDS) {
        if (obdBridgeConfig.pid_enabled[p.key] !== false) {
          obdBridgeConfig.pid_intervals[p.key] = ms;
          ints[p.key] = ms;
        }
      }
      pushObdTunerConfig({ pid_intervals: ints });
      renderObdPidRateList();
      showToast(`⚡ Set all enabled PIDs to ${ms}ms`, "accent", 1800);
    });
  }

  async function tryFetchLocalDirectSnapshot() {
    if (!obdDirectLocal || !window.PinoutNative) return null;
    const candidates = obdDirectUrl ? [obdDirectUrl] : ["http://127.0.0.1:8765", "http://127.0.0.1:8766"];
    for (const base of candidates) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 600);
        const r = await fetch(`${base}/snapshot`, { cache: "no-store", signal: ctrl.signal });
        clearTimeout(tid);
        if (!r.ok) continue;
        const d = await r.json();
        if (d && d.connected) {
          obdDirectUrl = base;
          const pids = (d.pids && typeof d.pids === "object") ? d.pids : d;
          return Object.assign({}, pids, {
            connected: true,
            vin: d.vin || pids.vin || "",
            mpg_source: d.mpg_source || pids.mpg_source || "",
            protocol: d.protocol || lastObdProtocol,
            vehicle_label: lastObdVehicleLabel,
            poll_hz: d.poll_hz,
            cycle_ms: d.cycle_ms,
            pids_per_sec: d.pids_per_sec,
            age_ms: d.age_ms,
          });
        }
      } catch (_) {}
    }
    return null;
  }

  // Inside the APK the OBD bridge app runs on this same phone, so start/stop/status
  // don't need the home server or its adb link.
  const canRunObdOnPhone = () =>
    obdDirectLocal && !!window.PinoutNative && typeof window.PinoutNative.startObdBridge === "function";

  async function fetchPhoneObdStatus() {
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 600);
      const r = await fetch("http://127.0.0.1:8765/status", { cache: "no-store", signal: ctrl.signal });
      clearTimeout(tid);
      return r.ok ? await r.json() : null;
    } catch (_) {
      return null;
    }
  }

  // true = handled on the phone; false = caller should ask the server instead.
  async function setObdOnPhone(next) {
    if (!canRunObdOnPhone()) return false;
    const sent = next ? window.PinoutNative.startObdBridge() : window.PinoutNative.stopObdBridge();
    if (!sent) return false;
    for (let i = 0; i < 8; i++) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const st = await fetchPhoneObdStatus();
      if (next && st && st.running) { renderObdBtn(st); return true; }
      if (!next && (!st || !st.running)) { renderObdBtn({ running: false, connected: false }); return true; }
    }
    return false;
  }

  // ---- Phone relay -------------------------------------------------------------------
  // Lets the home server (PinoutAI) reach the OBD bridge on this phone through this page:
  // no adb, no Termux, works on cellular. The page long-polls the server, runs each queued
  // request against the local bridge (127.0.0.1:8765) and posts the answer back.
  // Only reads and the OBD config go through; clearing codes, actuator tests, adapter
  // changes and trip deletion are never relayed (the server refuses them too).
  // Mirrors car_relay.py _GET_OK on the server — keep both lists in sync (2026-12-30:
  // the phone side was missing ford/selftest/module-scan/diag/write/code-alert, so every
  // mode-22 probe through the relay came back 403 "Not allowed through the phone relay").
  const RELAY_PATH_OK = /^\/(status|snapshot|dtcs|readiness|freezeframe|query|series|trends|drive|vehicle|config|trips|code-alert|ford|selftest|module-scan|diag|write|write-log|dtc-lookup|dtc-search|brand-signals)([?/]|$)/;
  const RELAY_PATH_DENY = /^\/trips\/(delete|finish|import)/;
  let carRelayRunning = false;
  const relaySleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function carRelayExecute(req) {
    const method = String(req.method || "GET").toUpperCase();
    const path = String(req.path || "");
    if (path === "/__app/start" || path === "/__app/stop") {
      if (method !== "POST") return { status: 405, body: JSON.stringify({ ok: false, error: "POST only" }) };
      const done = await setObdOnPhone(path === "/__app/start");
      return { status: done ? 200 : 502, body: JSON.stringify({ ok: !!done }) };
    }
    const okRead = method === "GET" && RELAY_PATH_OK.test(path) && !RELAY_PATH_DENY.test(path);
    const okPost = method === "POST" && /^\/config(\?|$)/.test(path);
    if (!okRead && !okPost) {
      return { status: 403, body: JSON.stringify({ ok: false, error: "Not allowed through the phone relay" }) };
    }
    const bases = obdDirectUrl ? [obdDirectUrl] : ["http://127.0.0.1:8765", "http://127.0.0.1:8766"];
    let lastErr = "bridge not running";
    for (const base of bases) {
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 9000);
        const opts = { method, cache: "no-store", signal: ctrl.signal };
        if (okPost) {
          opts.headers = { "Content-Type": "application/json" };
          opts.body = String(req.body || "{}");
        }
        const r = await fetch(base + path, opts);
        const text = await r.text();
        clearTimeout(tid);
        obdDirectUrl = base;
        return { status: r.status, body: text };
      } catch (e) {
        lastErr = e && e.name === "AbortError" ? "bridge timed out" : "bridge not running";
      }
    }
    return { status: 502, body: JSON.stringify({ ok: false, running: false, connected: false, error: lastErr }) };
  }

  async function carRelayHandle(req) {
    let out;
    try { out = await carRelayExecute(req); }
    catch (e) { out = { status: 500, body: JSON.stringify({ ok: false, error: String(e) }) }; }
    try {
      await fetch(apiUrl("api/car/relay/result"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: req.id, status: out.status, body: out.body }),
      });
    } catch (_) {}
  }

  async function carRelayLoop() {
    if (carRelayRunning) return;
    carRelayRunning = true;
    let backoff = 2000;
    for (;;) {
      try {
        const r = await fetch(apiUrl("api/car/relay/poll"), { method: "POST", cache: "no-store" });
        if (r.status === 404) { await relaySleep(10 * 60 * 1000); continue; } // server has no relay
        if (!r.ok) throw new Error("poll " + r.status);
        const d = await r.json();
        backoff = 2000;
        if (d && d.req) carRelayHandle(d.req); // not awaited: poll again at once
      } catch (_) {
        await relaySleep(backoff);
        backoff = Math.min(backoff * 2, 30000);
      }
    }
  }

  if (/^https?:$/.test(location.protocol)) {
    setTimeout(() => { if (canRunObdOnPhone()) carRelayLoop(); }, 3000);
  }

  async function pollObdTelemetry() {
    if (!obdConnected) {
      if (obdHud) obdHud.style.display = "none";
      if (obdGraphsBtn) obdGraphsBtn.style.display = "none";
      updateObdSpeedBadges(null);
      return;
    }
    if (obdPollInFlight) return;
    obdPollInFlight = true;
    obdTelemetryTick++;
    const now = Date.now();
    // Reading codes stalls live polling on slow protocols, so do it rarely.
    const wantDtcs = (lastDtcFetchMs === 0) || (now - lastDtcFetchMs > 300000);
    try {
      let t = null;
      // Use direct <5ms on-device bridge fast-path when inside APK (except periodic 30s DTC check)
      if (!wantDtcs) {
        t = await tryFetchLocalDirectSnapshot();
      }
      if (!t) {
        try {
          const r = await fetch(apiUrl(`api/obd/telemetry?dtcs=${wantDtcs ? 1 : 0}`), { cache: "no-store" });
          t = await r.json();
          if (wantDtcs && t && t.connected) lastDtcFetchMs = now;
        } catch (err) {
          if (!canRunObdOnPhone()) throw err;
        }
      }
      // The server can lose its link to the phone while the car is still connected here.
      if ((!t || !t.connected) && canRunObdOnPhone()) {
        const local = await tryFetchLocalDirectSnapshot();
        if (local) {
          t = local;
          if (wantDtcs) lastDtcFetchMs = now;
        }
      }
      if (!t || !t.connected) {
        obdConnected = false;
        if (obdHud) obdHud.style.display = "none";
        if (obdGraphsBtn) obdGraphsBtn.style.display = "none";
        updateObdSpeedBadges(null);
        refreshObdStatus();
        return;
      }
      updateObdSpeedBadges(t);
      renderObdHud(t);
    } catch (_) {
    } finally {
      obdPollInFlight = false;
    }
  }

  function scheduleNextObdPoll(immediate = false) {
    if (obdPollTimer) { clearTimeout(obdPollTimer); obdPollTimer = null; }
    const run = async () => {
      obdPollCycle++;
      if (!document.hidden || liveCallActive) {
        if (obdConnected) await pollObdTelemetry();
        else if (obdRunning || obdPollCycle % 3 === 0) await refreshObdStatus();
      }
      const inDrive = document.body.classList.contains("drive-mode");
      const delay = obdConnected
        ? (inDrive ? obdUiRefreshMs : Math.max(450, obdUiRefreshMs))
        : (obdRunning ? 2000 : 4000);
      obdPollTimer = setTimeout(run, delay);
    };
    if (immediate) run();
    else obdPollTimer = setTimeout(run, obdConnected ? obdUiRefreshMs : 2500);
  }

  window.mvOpenGraphs = () => openObdModal();
  window.mvAsk = (prompt, label) => sendUserText(prompt, { displayText: label });
  window.mvCarConnected = () => obdConnected;
  window.mvApplyDashPolling = () => applyDashPolling();

  function renderObdBtn(st) {
    if (st.connected && !obdConnected) applyDashPolling();
    obdRunning = !!st.running;
    obdConnected = !!st.connected;
    obdBtn.className = "ctrl-btn obd-btn";
    if (st.connected) {
      obdBtn.classList.add("connected");
      obdBtn.textContent = "🚗 Live";
      if (obdGraphsBtn) obdGraphsBtn.style.display = "inline-flex";
      pollObdTelemetry();
    } else if (st.running) {
      obdBtn.classList.add("waiting");
      obdBtn.textContent = "🚗 Wait…";
      if (obdHud) obdHud.style.display = "none";
      if (obdGraphsBtn) obdGraphsBtn.style.display = "none";
    } else {
      obdBtn.textContent = "🚗 OBD";
      if (obdHud) obdHud.style.display = "none";
      if (obdGraphsBtn) obdGraphsBtn.style.display = "none";
    }
  }

  // --- OBD Live Graphs, DTC Panel, Car Inspection & Drive Export (OBD-Mode Only) ---
  function drawTrendChart(canvas, points, defs, opts = {}) {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const cssW = Math.max(200, canvas.clientWidth || 260);
    const cssH = canvas.clientHeight || 112;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const padL = 36;
    const padR = 8;
    const padT = 8;
    const padB = 18;
    const w = cssW - padL - padR;
    const h = cssH - padT - padB;

    ctx.clearRect(0, 0, cssW, cssH);

    // Subtle horizontal gridlines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = padT + (h * i) / 3;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(cssW - padR, y);
      ctx.stroke();
    }

    const tsVals = points.map((p) => Number(p.ts || 0)).filter((v) => v > 0);
    const tMin = tsVals.length ? Math.min(...tsVals) : 0;
    const tMax = tsVals.length ? Math.max(...tsVals) : 1;
    const tSpan = Math.max(1, tMax - tMin);

    // Determine Y bounds (shared or per-series)
    let sharedMin = Infinity;
    let sharedMax = -Infinity;
    if (!opts.independentY) {
      for (const s of defs) {
        for (const p of points) {
          const v = p[s.key];
          if (typeof v === "number" && Number.isFinite(v)) {
            if (v < sharedMin) sharedMin = v;
            if (v > sharedMax) sharedMax = v;
          }
        }
      }
      if (opts.includeZero) {
        sharedMin = Math.min(sharedMin, 0);
        sharedMax = Math.max(sharedMax, 0);
      }
      if (!Number.isFinite(sharedMin)) {
        sharedMin = 0;
        sharedMax = 1;
      }
      const span = Math.max(opts.minSpan || 2, sharedMax - sharedMin);
      sharedMin -= span * 0.1;
      sharedMax += span * 0.1;
    }

    // Optional zero reference line (e.g. Fuel Trims)
    if (opts.includeZero && !opts.independentY && sharedMin < 0 && sharedMax > 0) {
      const y0 = padT + h - ((0 - sharedMin) / (sharedMax - sharedMin)) * h;
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, y0);
      ctx.lineTo(cssW - padR, y0);
      ctx.stroke();
      ctx.restore();
    }

    let primaryMin = sharedMin;
    let primaryMax = sharedMax;

    defs.forEach((s, sIdx) => {
      const pts = [];
      let sMin = Infinity;
      let sMax = -Infinity;
      for (let i = 0; i < points.length; i++) {
        const v = points[i][s.key];
        if (typeof v === "number" && Number.isFinite(v)) {
          const x = points.length === 1 ? padL + w : padL + ((Number(points[i].ts || i) - tMin) / tSpan) * w;
          pts.push({ x, v });
          if (v < sMin) sMin = v;
          if (v > sMax) sMax = v;
        }
      }
      if (!pts.length) return;
      let yMin = sharedMin;
      let yMax = sharedMax;
      if (opts.independentY) {
        const sp = Math.max(s.minSpan || 2, sMax - sMin);
        yMin = sMin - sp * 0.1;
        yMax = sMax + sp * 0.1;
        if (sIdx === 0) {
          primaryMin = yMin;
          primaryMax = yMax;
        }
      }

      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const y = padT + h - ((pt.v - yMin) / Math.max(1e-6, yMax - yMin)) * h;
        if (idx === 0) ctx.moveTo(pt.x, y);
        else ctx.lineTo(pt.x, y);
      });
      ctx.strokeStyle = s.color;
      ctx.lineWidth = sIdx === 0 ? 2.2 : 1.7;
      ctx.lineJoin = "round";
      ctx.stroke();

      if (defs.length === 1 && pts.length > 1) {
        ctx.lineTo(pts[pts.length - 1].x, padT + h);
        ctx.lineTo(pts[0].x, padT + h);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, padT, 0, padT + h);
        grad.addColorStop(0, `${s.color}38`);
        grad.addColorStop(1, `${s.color}02`);
        ctx.fillStyle = grad;
        ctx.fill();
      }
    });

    // Y-axis min/max labels (primary series)
    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    const fmt = (n) => (Math.abs(n) >= 100 ? String(Math.round(n)) : n.toFixed(1));
    ctx.fillText(fmt(primaryMax), padL - 4, padT - 1);
    ctx.textBaseline = "bottom";
    ctx.fillText(fmt(primaryMin), padL - 4, padT + h + 1);

    // X-axis start/end time labels
    if (tsVals.length >= 2) {
      const fmtT = (ms) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      ctx.textBaseline = "bottom";
      ctx.textAlign = "left";
      ctx.fillText(fmtT(tMin), padL, cssH - 2);
      ctx.textAlign = "right";
      ctx.fillText(fmtT(tMax), cssW - padR, cssH - 2);
    }
  }

  function renderObdCharts(seriesData) {
    if (!obdChartsGrid) return;
    const rawPts = (seriesData && Array.isArray(seriesData.points)) ? seriesData.points : [];
    const veh = seriesData?.vehicle_label || lastObdVehicleLabel || (seriesData?.vin || "Connected Vehicle");
    if (obdModalTitle) obdModalTitle.textContent = veh;
    if (obdModalSub) {
      const bits = [];
      if (seriesData?.protocol || lastObdProtocol) bits.push(seriesData?.protocol || lastObdProtocol);
      if (seriesData?.vin) bits.push(seriesData.vin);
      bits.push(`${rawPts.length} pts`);
      obdModalSub.textContent = bits.join(" · ");
    }

    if (!rawPts.length) {
      obdChartsGrid.innerHTML = '<div class="history-note">Waiting for live drive samples…</div>';
      return;
    }

    const metric = prefs.obdUnits === "metric";
    const pts = rawPts.map((p) => {
      if (!metric) return p;
      const c = { ...p };
      if (typeof c.coolant_f === "number") c.coolant_f = (c.coolant_f - 32) * 5 / 9;
      if (typeof c.oil_temp_f === "number") c.oil_temp_f = (c.oil_temp_f - 32) * 5 / 9;
      if (typeof c.speed_mph === "number") c.speed_mph = c.speed_mph * 1.60934;
      if (typeof c.boost_psi === "number") c.boost_psi = c.boost_psi * 0.06895;
      if (typeof c.est_mpg === "number" && c.est_mpg > 1) c.est_mpg = 235.215 / c.est_mpg;
      if (typeof c.fuel_gph === "number") c.fuel_gph = c.fuel_gph * 3.78541;
      return c;
    });

    const hasKey = (k) => pts.some((p) => typeof p[k] === "number" && Number.isFinite(p[k]));
    const latestVal = (k) => {
      for (let i = pts.length - 1; i >= 0; i--) {
        if (typeof pts[i][k] === "number" && Number.isFinite(pts[i][k])) return pts[i][k];
      }
      return null;
    };
    const minMax = (k) => {
      const vals = pts.map((p) => p[k]).filter((v) => typeof v === "number" && Number.isFinite(v));
      if (!vals.length) return null;
      return { min: Math.min(...vals), max: Math.max(...vals), avg: vals.reduce((a, b) => a + b, 0) / vals.length };
    };

    const tUnit = metric ? "°C" : "°F";
    const sUnit = metric ? "km/h" : "mph";
    const bUnit = metric ? "bar" : "psi";
    const specs = [];
    if (hasKey("coolant_f") || hasKey("oil_temp_f")) {
      const s = [];
      if (hasKey("coolant_f")) s.push({ key: "coolant_f", label: "Coolant", unit: tUnit, color: "#38bdf8" });
      if (hasKey("oil_temp_f")) s.push({ key: "oil_temp_f", label: "Oil", unit: tUnit, color: "#f59e0b" });
      specs.push({ title: `Temperatures (${tUnit})`, series: s, opts: { minSpan: 10 } });
    }
    if (hasKey("rpm") || hasKey("speed_mph")) {
      const s = [];
      if (hasKey("rpm")) s.push({ key: "rpm", label: "RPM", unit: "", color: "#a78bfa", minSpan: 500 });
      if (hasKey("speed_mph")) s.push({ key: "speed_mph", label: metric ? "KM/H" : "MPH", unit: sUnit, color: "#34d399", minSpan: 10 });
      specs.push({ title: "RPM & Speed", series: s, opts: { independentY: true } });
    }
    if (hasKey("boost_psi") || hasKey("map_kpa") || hasKey("load_pct")) {
      const s = [];
      const hasBoost = rawPts.some((p) => typeof p.boost_psi === "number" && p.boost_psi >= 0.8);
      if (hasBoost) s.push({ key: "boost_psi", label: "Boost", unit: bUnit, color: "#22c55e", minSpan: metric ? 0.4 : 5 });
      else if (hasKey("map_kpa")) s.push({ key: "map_kpa", label: "MAP", unit: "kPa", color: "#22c55e", minSpan: 15 });
      if (hasKey("load_pct")) s.push({ key: "load_pct", label: "Load", unit: "%", color: "#fb923c", minSpan: 15 });
      specs.push({ title: hasBoost ? "Boost & Load" : "MAP & Load", series: s, opts: { independentY: true } });
    }
    if (hasKey("stft_b1_pct") || hasKey("ltft_b1_pct")) {
      const s = [];
      if (hasKey("stft_b1_pct")) s.push({ key: "stft_b1_pct", label: "STFT", unit: "%", color: "#38bdf8" });
      if (hasKey("ltft_b1_pct")) s.push({ key: "ltft_b1_pct", label: "LTFT", unit: "%", color: "#f43f5e" });
      specs.push({ title: "Fuel Trims (%)", series: s, opts: { includeZero: true, minSpan: 8 } });
    }
    if (hasKey("voltage_v")) {
      specs.push({ title: "Battery Voltage (V)", series: [{ key: "voltage_v", label: "Volts", unit: "V", color: "#eab308" }], opts: { minSpan: 0.8 } });
    }
    if (hasKey("est_mpg") || hasKey("fuel_gph")) {
      const s = [];
      if (hasKey("est_mpg")) s.push({ key: "est_mpg", label: metric ? "L/100km" : "MPG", unit: metric ? " L/100" : "mpg", color: "#22c55e", minSpan: 4 });
      if (hasKey("fuel_gph")) s.push({ key: "fuel_gph", label: metric ? "L/h" : "GPH", unit: metric ? " L/h" : "gph", color: "#94a3b8", minSpan: 0.5 });
      specs.push({ title: "Fuel Economy", series: s, opts: { independentY: true } });
    }

    // Append any custom PinOut brand sensor charts pinned by the user
    for (const c of customBrandCharts) {
      if (c.points && c.points.length) {
        specs.push({
          title: `${c.name}${c.unit ? ` (${c.unit})` : ""}`,
          series: [{ key: "val", label: c.name.slice(0, 14), unit: c.unit ? ` ${c.unit}` : "", color: "#f472b6" }],
          opts: { minSpan: 2 },
          customPts: c.points,
          customId: c.id,
        });
      }
    }

    renderObdHealthBars(pts[pts.length - 1] || {});
    renderObdRadialGauges(pts, metric);

    // Apply user chart order & hidden charts filter
    const hiddenSet = new Set(Array.isArray(prefs.hiddenCharts) ? prefs.hiddenCharts : []);
    const visibleSpecs = specs.filter((sp) => !hiddenSet.has(sp.title));
    if (Array.isArray(prefs.chartOrder) && prefs.chartOrder.length) {
      visibleSpecs.sort((a, b) => {
        const ia = prefs.chartOrder.indexOf(a.title);
        const ib = prefs.chartOrder.indexOf(b.title);
        return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
      });
    }
    if (obdHiddenBar) {
      const hid = specs.filter((sp) => hiddenSet.has(sp.title));
      if (hid.length) {
        obdHiddenBar.style.display = "flex";
        obdHiddenBar.innerHTML = `<span>Hidden charts:</span>`;
        for (const h of hid) {
          const ub = document.createElement("button");
          ub.type = "button";
          ub.className = "chart-exp-btn";
          ub.textContent = `+ ${h.title}`;
          ub.addEventListener("click", () => {
            prefs.hiddenCharts = (prefs.hiddenCharts || []).filter((x) => x !== h.title);
            localStorage.setItem("mv_hidden_charts", JSON.stringify(prefs.hiddenCharts));
            if (lastObdSeries) renderObdCharts(lastObdSeries);
          });
          obdHiddenBar.appendChild(ub);
        }
      } else {
        obdHiddenBar.style.display = "none";
      }
    }

    // Update existing chart cards in place (keyed by chart title) so timed 4s refreshes NEVER
    // wipe innerHTML or snap scroll position back to the top while inspecting lower graphs!
    const existingCards = new Map();
    for (const el of Array.from(obdChartsGrid.children)) {
      if (el.dataset && el.dataset.chartKey) {
        existingCards.set(el.dataset.chartKey, el);
      }
    }
    const desiredKeys = visibleSpecs.map((sp) => sp.title);
    const sameLayout =
      existingCards.size === desiredKeys.length &&
      desiredKeys.every((k, idx) => obdChartsGrid.children[idx]?.dataset?.chartKey === k);

    const scroller = obdChartsGrid.closest(".modal-card") || obdChartsGrid.parentElement;
    const savedScrollTop = scroller ? scroller.scrollTop : 0;

    if (!sameLayout) {
      obdChartsGrid.innerHTML = "";
    }

    for (const spec of visibleSpecs) {
      const chartPts = spec.customPts || pts;
      let card = sameLayout ? existingCards.get(spec.title) : null;
      let headValEl, canvas, footLegendEl, footRngEl, scrubTipEl;

      if (!card) {
        card = document.createElement("div");
        card.className = "obd-chart-card";
        card.dataset.chartKey = spec.title;

        const head = document.createElement("div");
        head.className = "obd-chart-head";
        const titleSpan = document.createElement("span");
        titleSpan.className = "obd-chart-title";
        titleSpan.textContent = spec.title;
        const rightWrap = document.createElement("span");
        rightWrap.className = "chart-head-btns";
        headValEl = document.createElement("span");
        headValEl.className = "obd-chart-val";
        const expBtn = document.createElement("button");
        expBtn.type = "button";
        expBtn.className = "chart-exp-btn";
        expBtn.title = "Expand / shrink chart";
        expBtn.textContent = "⛶";
        expBtn.addEventListener("click", () => {
          card.classList.toggle("expanded");
          if (card._chartData) drawTrendChart(canvas, card._chartData.pts, card._chartData.series, card._chartData.opts);
        });
        const upBtn = document.createElement("button");
        upBtn.type = "button";
        upBtn.className = "chart-exp-btn";
        upBtn.title = "Move chart up";
        upBtn.textContent = "↑";
        upBtn.addEventListener("click", () => {
          const order = visibleSpecs.map((x) => x.title);
          const idx = order.indexOf(spec.title);
          if (idx > 0) {
            [order[idx - 1], order[idx]] = [order[idx], order[idx - 1]];
            prefs.chartOrder = order;
            localStorage.setItem("mv_chart_order", JSON.stringify(prefs.chartOrder));
            if (lastObdSeries) renderObdCharts(lastObdSeries);
          }
        });
        const hideBtn = document.createElement("button");
        hideBtn.type = "button";
        hideBtn.className = "chart-exp-btn";
        hideBtn.title = "Hide chart";
        hideBtn.textContent = "−";
        hideBtn.addEventListener("click", () => {
          const cur = new Set(prefs.hiddenCharts || []);
          cur.add(spec.title);
          prefs.hiddenCharts = Array.from(cur);
          localStorage.setItem("mv_hidden_charts", JSON.stringify(prefs.hiddenCharts));
          if (lastObdSeries) renderObdCharts(lastObdSeries);
        });
        rightWrap.appendChild(headValEl);
        rightWrap.appendChild(upBtn);
        rightWrap.appendChild(expBtn);
        if (!spec.customId) rightWrap.appendChild(hideBtn);
        if (spec.customId) {
          const rmBtn = document.createElement("button");
          rmBtn.type = "button";
          rmBtn.className = "chart-exp-btn";
          rmBtn.title = "Remove custom sensor";
          rmBtn.textContent = "✕";
          rmBtn.addEventListener("click", () => {
            customBrandCharts = customBrandCharts.filter((x) => x.id !== spec.customId);
            if (lastObdSeries) renderObdCharts(lastObdSeries);
          });
          rightWrap.appendChild(rmBtn);
        }
        head.appendChild(titleSpan);
        head.appendChild(rightWrap);
        card.appendChild(head);

        scrubTipEl = document.createElement("div");
        scrubTipEl.className = "chart-scrub-tip";
        card.appendChild(scrubTipEl);

        canvas = document.createElement("canvas");
        canvas.className = "obd-chart-canvas";
        const handleScrub = (ev) => {
          const d = card._chartData;
          if (!d || !d.pts || !d.pts.length) return;
          const rect = canvas.getBoundingClientRect();
          const relX = Math.max(0, Math.min(1, (ev.clientX - rect.left) / Math.max(1, rect.width)));
          const idx = Math.min(d.pts.length - 1, Math.max(0, Math.round(relX * (d.pts.length - 1))));
          const pt = d.pts[idx];
          const tStr = pt.ts ? new Date(pt.ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit" }) : "";
          const vals = d.series
            .map((s) => (typeof pt[s.key] === "number" ? `${s.label} ${Math.abs(pt[s.key]) >= 100 ? Math.round(pt[s.key]) : pt[s.key].toFixed(1)}${s.unit}` : ""))
            .filter(Boolean);
          scrubTipEl.textContent = vals.length ? `@ ${tStr} · ${vals.join(" | ")}` : "";
          drawTrendChart(canvas, d.pts, d.series, d.opts);
          const ctx = canvas.getContext("2d");
          if (ctx) {
            const dpr = window.devicePixelRatio || 1;
            const px = (ev.clientX - rect.left) * dpr;
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.strokeStyle = "rgba(56,189,248,0.85)";
            ctx.lineWidth = Math.max(1, dpr);
            ctx.beginPath();
            ctx.moveTo(px, 0);
            ctx.lineTo(px, canvas.height);
            ctx.stroke();
            ctx.restore();
          }
        };
        canvas.addEventListener("pointerdown", handleScrub);
        canvas.addEventListener("pointermove", (ev) => { if (ev.buttons > 0 || ev.pointerType === "touch") handleScrub(ev); });
        card.appendChild(canvas);

        const foot = document.createElement("div");
        foot.className = "obd-chart-foot";
        footLegendEl = document.createElement("span");
        footRngEl = document.createElement("span");
        foot.appendChild(footLegendEl);
        foot.appendChild(footRngEl);
        card.appendChild(foot);

        obdChartsGrid.appendChild(card);
      } else {
        headValEl = card.querySelector(".obd-chart-val");
        canvas = card.querySelector("canvas.obd-chart-canvas");
        scrubTipEl = card.querySelector(".chart-scrub-tip");
        const footSpans = card.querySelectorAll(".obd-chart-foot > span");
        footLegendEl = footSpans[0];
        footRngEl = footSpans[1];
      }

      card._chartData = { pts: chartPts, series: spec.series, opts: spec.opts || {} };
      const latestFor = (k) => {
        for (let i = chartPts.length - 1; i >= 0; i--) {
          if (typeof chartPts[i][k] === "number" && Number.isFinite(chartPts[i][k])) return chartPts[i][k];
        }
        return null;
      };
      const valBits = spec.series.map((s) => {
        const v = latestFor(s.key);
        if (v === null) return "";
        const num = Math.abs(v) >= 100 ? Math.round(v) : v.toFixed(1);
        return `<span style="color:${s.color}">${num}${s.unit}</span>`;
      }).filter(Boolean);
      if (headValEl) headValEl.innerHTML = valBits.join(" · ") || "—";

      const primary = spec.series[0];
      const cVals = chartPts.map((p) => p[primary.key]).filter((v) => typeof v === "number" && Number.isFinite(v));
      const legend = spec.series.map((s) => `<span style="color:${s.color}">■ ${s.label}</span>`).join(" ");
      const rngTxt = cVals.length ? `min ${Math.min(...cVals).toFixed(1)} · max ${Math.max(...cVals).toFixed(1)}` : "";
      if (footLegendEl) footLegendEl.innerHTML = legend;
      if (footRngEl) footRngEl.textContent = rngTxt;

      if (canvas) drawTrendChart(canvas, chartPts, spec.series, spec.opts || {});
    }

    if (!sameLayout && scroller && savedScrollTop > 0) {
      scroller.scrollTop = savedScrollTop;
    }
  }

  function renderObdDtcBox(insp) {
    if (!obdDtcBox) return;
    if (!insp || !insp.connected) {
      obdDtcBox.className = "obd-dtc-box";
      obdDtcBox.innerHTML = "<span>Vehicle not connected.</span>";
      return;
    }
    const active = insp.dtcs?.active || [];
    const pending = insp.dtcs?.pending || [];
    const perm = insp.dtcs?.permanent || [];
    const details = insp.dtc_details || {};
    const pids = insp.pids || {};
    const allCodes = [
      ...active.map((c) => ({ code: c, tag: "ACTIVE" })),
      ...pending.map((c) => ({ code: c, tag: "PENDING" })),
      ...perm.map((c) => ({ code: c, tag: "PERM" })),
    ];
    const hasAny = allCodes.length > 0 || pids.mil_on === 1;
    obdDtcBox.className = `obd-dtc-box ${hasAny ? "has-dtc" : "clean"}`;

    const clearDist = typeof pids.dist_since_clear_mi === "number" ? `Cleared ${Math.round(pids.dist_since_clear_mi)} mi ago` : "";
    const statusTxt = hasAny
      ? `🚨 ${active.length} Active · ${pending.length} Pending${perm.length ? ` · ${perm.length} Perm` : ""}`
      : "✅ No Trouble Codes (MIL Off)";
    let html = `<div class="obd-dtc-head"><span>${statusTxt}</span><span style="color:var(--muted);font-weight:600;font-size:0.74rem;">${escapeHtml(clearDist)}</span></div>`;
    if (allCodes.length) {
      html += `<div class="obd-dtc-list">` + allCodes.map((c) => {
        const desc = details[c.code] || "";
        return `<div class="obd-dtc-row"><span class="spec-pill dtc">${escapeHtml(c.code)}</span><span>${escapeHtml(c.tag)}${desc ? ` — ${escapeHtml(desc)}` : ""}</span></div>`;
      }).join("") + `</div>`;
    }
    const rd = insp.readiness || {};
    if (rd.supported) {
      const rOk = (rd.ready || []).map((m) => `<span class="rf-pill ok">✓ ${escapeHtml(m)}</span>`).join("");
      const rInc = (rd.incomplete || []).map((m) => `<span class="rf-pill inc">⏳ ${escapeHtml(m)}</span>`).join("");
      html += `<div class="obd-rf-block"><strong>Emissions Readiness (${rd.ready_count || 0} ready · ${rd.incomplete_count || 0} incomplete)</strong><div class="obd-rf-pills">${rOk}${rInc}</div></div>`;
    }
    const ff = insp.freezeframe || {};
    if (ff.has_data) {
      const fr = ff.frame || {};
      const fBits = [];
      if (ff.freeze_dtc) fBits.push(`DTC ${ff.freeze_dtc}`);
      if (typeof fr.coolant_f === "number") fBits.push(`Coolant ${fr.coolant_f}°F`);
      if (typeof fr.rpm === "number") fBits.push(`${Math.round(fr.rpm)} RPM`);
      if (typeof fr.speed_mph === "number") fBits.push(`${Math.round(fr.speed_mph)} mph`);
      if (typeof fr.load_pct === "number") fBits.push(`Load ${fr.load_pct}%`);
      if (typeof fr.ltft_b1_pct === "number") fBits.push(`LTFT ${fr.ltft_b1_pct}%`);
      if (typeof fr.stft_b1_pct === "number") fBits.push(`STFT ${fr.stft_b1_pct}%`);
      if (fBits.length) {
        html += `<div class="obd-rf-block"><strong>❄️ Freeze Frame</strong><span>${escapeHtml(fBits.join(" · "))}</span></div>`;
      }
    }
    obdDtcBox.innerHTML = html;
    lastObdInspection = insp;
    renderObdQuickChips(insp);
  }

  function renderObdQuickChips(insp) {
    if (!obdQuickChips) return;
    obdQuickChips.innerHTML = "";
    const chips = [];
    const active = (insp && insp.dtcs && insp.dtcs.active) || [];
    for (const code of active.slice(0, 2)) {
      chips.push({ label: `🚨 Explain ${code}`, prompt: `Explain ${code} on my ${insp.vehicle_label || "vehicle"} with the live freeze-frame and telemetry, and what I should check first.`, isDtc: true });
    }
    chips.push({ label: "⛽ Check Fuel Trims", prompt: "Analyze my current short-term and long-term fuel trims on both banks right now." });
    chips.push({ label: "🌡️ Cooling Check", prompt: "Check my live coolant temp, thermostat behavior, and A/C pressure right now." });
    chips.push({ label: "✅ Readiness Check", prompt: "Check my emissions readiness monitors and freeze-frame data right now." });
    chips.push({ label: "🔎 Scan Brand Sensors", prompt: "List what enhanced manufacturer-specific PinOut brand signals are available on this vehicle." });
    for (const c of chips) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "obd-qchip" + (c.isDtc ? " dtc" : "");
      b.textContent = c.label;
      b.addEventListener("click", () => {
        closeObdModal();
        sendUserText(c.prompt);
      });
      obdQuickChips.appendChild(b);
    }
  }

  // Pause/Resume Graphs, Custom PinOut Brand Sensor Plotter, and Shareable Diagnostic Report Card
  if (obdPauseBtn) {
    obdPauseBtn.addEventListener("click", () => {
      obdGraphsPaused = !obdGraphsPaused;
      obdPauseBtn.textContent = obdGraphsPaused ? "▶ Live" : "⏸ Pause";
      obdPauseBtn.classList.toggle("obd-act-warn", obdGraphsPaused);
      showToast(obdGraphsPaused ? "⏸ Graphs paused for inspection" : "▶ Live graphs resumed", "accent", 1600);
    });
  }

  async function pollCustomBrandCharts() {
    if (!obdModalOpen || obdGraphsPaused || !customBrandCharts.length) return;
    for (const c of customBrandCharts) {
      try {
        const r = await fetch(apiUrl("api/obd/probe-signal"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(c),
        });
        const d = await r.json();
        if (d.ok && typeof d.value === "number") {
          c.points.push({ ts: Date.now(), val: d.value });
          if (c.points.length > 120) c.points.shift();
        }
      } catch (_) {}
    }
  }

  function renderBrandPidList(filter = "") {
    if (!brandPidList) return;
    const q = (filter || (brandPidSearch ? brandPidSearch.value : "") || "").trim().toLowerCase();
    const list = cachedBrandSignals.filter(
      (s) => !q || (s.name || "").toLowerCase().includes(q) || (s.category || "").toLowerCase().includes(q)
    );
    brandPidList.innerHTML = "";
    if (!list.length) {
      brandPidList.innerHTML = '<div class="history-note">No matching PinOut brand sensors for this vehicle. Set your car in Settings → OBD &amp; Car → Garage.</div>';
      return;
    }
    for (const s of list.slice(0, 60)) {
      const row = document.createElement("div");
      row.className = "vp-row";
      row.innerHTML = `<span class="vp-label">${escapeHtml(s.name)} <span style="color:var(--muted);font-size:0.7rem;">(${escapeHtml(s.category)} · ${escapeHtml(s.cmd)})</span></span><span class="vp-mini-btn">+ Plot</span>`;
      row.addEventListener("click", async () => {
        if (!customBrandCharts.some((x) => x.id === s.id)) {
          const item = { ...s, points: [] };
          customBrandCharts.push(item);
          const r = await fetch(apiUrl("api/obd/probe-signal"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item),
          }).then((x) => x.json()).catch(() => ({}));
          if (r.ok && typeof r.value === "number") {
            item.points.push({ ts: Date.now(), val: r.value });
            showToast(`📈 Plotting ${s.name}: ${r.value} ${s.unit || ""}`, "accent", 2200);
          } else {
            showToast(`Added ${s.name} (waiting for ECU reply)`, "warn", 2200);
          }
          if (lastObdSeries) renderObdCharts(lastObdSeries);
        }
        if (brandPidModal) brandPidModal.classList.remove("open");
      });
      brandPidList.appendChild(row);
    }
  }

  if (obdAddPidBtn && brandPidModal) {
    obdAddPidBtn.addEventListener("click", async () => {
      brandPidModal.classList.add("open");
      if (brandPidSub) brandPidSub.textContent = "Loading PinOut brand signals…";
      try {
        const d = await fetch(apiUrl("api/obd/brand-signals")).then((r) => r.json());
        cachedBrandSignals = d.signals || [];
        if (brandPidSub) brandPidSub.textContent = `${d.vehicle || "Vehicle"} · ${cachedBrandSignals.length} brand signals`;
        renderBrandPidList("");
      } catch (err) {
        if (brandPidSub) brandPidSub.textContent = `Error: ${err.message}`;
      }
    });
  }
  if (closeBrandPidModalBtn && brandPidModal) {
    closeBrandPidModalBtn.addEventListener("click", () => brandPidModal.classList.remove("open"));
  }
  if (brandPidSearch) {
    brandPidSearch.addEventListener("input", () => renderBrandPidList(brandPidSearch.value));
  }

  // Shareable Mechanic Diagnostic Report Card (high-DPI PNG via Android Share Sheet or download)
  if (obdShareReportBtn) {
    obdShareReportBtn.addEventListener("click", async () => {
      let insp = await fetch(apiUrl("api/obd/inspect")).then((r) => r.json()).catch(() => null);
      if (!insp || !insp.connected) insp = await inspectFromPhone();
      if (!insp || !insp.connected) {
        showToast("Connect to a vehicle first to generate a report", "warn", 2200);
        return;
      }
      const c = document.createElement("canvas");
      c.width = 960;
      c.height = 680;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#0b1120";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 16, c.width - 32, c.height - 32);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 28px system-ui, sans-serif";
      ctx.fillText("PINOUTAI DIAGNOSTIC REPORT", 42, 68);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "16px system-ui, sans-serif";
      ctx.fillText(new Date().toLocaleString(), 700, 66);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText(insp.vehicle_label || "Connected Vehicle", 42, 114);
      ctx.fillStyle = "#94a3b8";
      ctx.font = "17px ui-monospace, monospace";
      ctx.fillText(`VIN: ${insp.vin || "Legacy/None"}   |   Protocol: ${insp.protocol || "OBD-II"}`, 42, 144);

      const p = insp.pids || {};
      const lines = [
        `Voltage: ${p.voltage_v ?? "—"} V    Coolant: ${p.coolant_f ?? "—"} °F    RPM: ${p.rpm ?? "—"}    MAF: ${p.maf_gps ?? "—"} g/s`,
        `Fuel Trims B1: STFT ${p.stft_b1_pct ?? "—"}% / LTFT ${p.ltft_b1_pct ?? "—"}%    B2: STFT ${p.stft_b2_pct ?? "—"}% / LTFT ${p.ltft_b2_pct ?? "—"}%`,
        `Active DTCs: ${(insp.dtcs?.active || []).join(", ") || "None"}    Pending: ${(insp.dtcs?.pending || []).join(", ") || "None"}`,
      ];
      if (insp.readiness?.supported) {
        lines.push(`Readiness: ${insp.readiness.ready_count || 0} Ready (${(insp.readiness.ready || []).join(", ")})`);
        if ((insp.readiness.incomplete || []).length) {
          lines.push(`Incomplete Monitors: ${insp.readiness.incomplete.join(", ")}`);
        }
      }
      if (insp.freezeframe?.has_data) {
        lines.push(`Freeze Frame (${insp.freezeframe.freeze_dtc || "DTC"}): ${JSON.stringify(insp.freezeframe.frame || {}).slice(0, 88)}`);
      }
      const det = insp.dtc_details || {};
      for (const code of Object.keys(det).slice(0, 4)) {
        lines.push(`${code}: ${String(det[code]).slice(0, 82)}`);
      }
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "18px ui-monospace, monospace";
      let y = 205;
      for (const ln of lines) {
        ctx.fillText(ln, 42, y);
        y += 38;
      }
      ctx.fillStyle = "#64748b";
      ctx.font = "15px system-ui, sans-serif";
      ctx.fillText("Generated locally by PinoutAI & OBD-II", 42, 636);

      c.toBlob(async (blob) => {
        if (!blob) return;
        const fname = `obd-report-${Date.now()}.png`;
        try {
          const file = new File([blob], fname, { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ title: `${insp.vehicle_label || "Car"} OBD Report`, files: [file] });
            return;
          }
        } catch (_) {}
        const saved = await saveBlob(blob, fname);
        showToast(saved ? "📄 Saved the report to Downloads" : "⚠️ Couldn't save the report", saved ? "accent" : "warn", 2400);
      }, "image/png");
    });
  }

  async function refreshObdModalData(includeInspect = false) {
    if (!obdModalOpen) return;
    if (obdGraphsPaused && !includeInspect) return;
    try {
      await pollCustomBrandCharts();
      const reqs = [fetch(apiUrl(`api/obd/series?minutes=${obdRangeMins}&points=140`)).then((r) => r.json())];
      if (includeInspect) reqs.push(fetch(apiUrl("api/obd/inspect")).then((r) => r.json()));
      let [seriesData, inspData] = await Promise.all(reqs.map((r) => r.catch(() => null)));
      if (!seriesData || !seriesData.connected || !(seriesData.points || []).length) {
        seriesData = (await fetchPhoneJson(`/series?minutes=${obdRangeMins}&points=140`)) || seriesData;
      }
      if (includeInspect && (!inspData || !inspData.connected)) inspData = (await inspectFromPhone()) || inspData;
      if (!seriesData) throw new Error("no connection to the car");
      lastObdSeries = seriesData;
      renderObdCharts(seriesData);
      if (inspData) renderObdDtcBox(inspData);
    } catch (err) {
      if (obdChartsGrid && !lastObdSeries) {
        obdChartsGrid.innerHTML = `<div class="history-note">Failed to load OBD graphs: ${escapeHtml(err.message)}</div>`;
      }
    }
  }

  async function fetchPhoneJson(path, ms = 8000) {
    if (!canRunObdOnPhone()) return null;
    try {
      const r = await fetch("http://127.0.0.1:8765" + path, { cache: "no-store", signal: AbortSignal.timeout(ms) });
      return r.ok ? await r.json() : null;
    } catch (_) {
      return null;
    }
  }

  async function inspectFromPhone() {
    const dtcs = await fetchPhoneJson("/dtcs", 15000);
    if (!dtcs || !dtcs.connected) return null;
    const [readiness, freezeframe, snap] = [
      await fetchPhoneJson("/readiness"), await fetchPhoneJson("/freezeframe", 30000), await fetchPhoneJson("/snapshot"),
    ];
    return {
      connected: true, dtcs, dtc_details: {}, readiness: readiness || {}, freezeframe: freezeframe || {},
      pids: (snap && snap.pids) || {}, vehicle_label: lastObdVehicleLabel,
    };
  }

  function openObdModal() {
    if (!obdModal) return;
    obdModalOpen = true;
    obdModal.classList.add("open");
    if (obdDtcBox) obdDtcBox.innerHTML = '<span style="color:var(--muted);">Loading vehicle & DTCs…</span>';
    if (obdChartsGrid) obdChartsGrid.innerHTML = '<div class="history-note">Loading live telemetry…</div>';
    refreshObdModalData(true);
    clearInterval(obdRefreshTimer);
    obdRefreshTimer = setInterval(() => refreshObdModalData(false), 4000);
  }

  function closeObdModal() {
    obdModalOpen = false;
    clearInterval(obdRefreshTimer);
    obdRefreshTimer = null;
    if (obdModal) obdModal.classList.remove("open");
  }

  if (obdHud) obdHud.addEventListener("click", () => { if (obdConnected) openObdModal(); });
  if (obdGraphsBtn) obdGraphsBtn.addEventListener("click", () => { if (obdConnected) openObdModal(); });
  if (closeObdModalBtn) closeObdModalBtn.addEventListener("click", closeObdModal);
  if (obdModal) {
    obdModal.addEventListener("click", (e) => {
      if (e.target === obdModal) closeObdModal();
    });
  }
  if (obdRangeBar) {
    obdRangeBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".obd-range-btn");
      if (!btn) return;
      obdRangeMins = parseInt(btn.getAttribute("data-mins") || "15", 10);
      obdRangeBar.querySelectorAll(".obd-range-btn").forEach((b) => b.classList.toggle("active", b === btn));
      refreshObdModalData(false);
    });
  }
  if (obdAskGraphBtn) {
    obdAskGraphBtn.addEventListener("click", () => {
      const pts = lastObdSeries?.points || [];
      const windowLbl = obdRangeMins === 0 ? "this whole drive" : `the last ${obdRangeMins} minutes`;
      const veh = lastObdSeries?.vehicle_label || lastObdVehicleLabel || "the car";
      const summ = [];
      for (const [k, lbl] of [
        ["coolant_f", "Coolant °F"], ["oil_temp_f", "Oil °F"], ["rpm", "RPM"],
        ["speed_mph", "MPH"], ["voltage_v", "Volts"], ["map_kpa", "MAP kPa"],
        ["boost_psi", "Boost psi"], ["stft_b1_pct", "STFT %"], ["ltft_b1_pct", "LTFT %"], ["est_mpg", "MPG"],
      ]) {
        const vals = pts.map((p) => p[k]).filter((v) => typeof v === "number" && Number.isFinite(v));
        if (vals.length) {
          const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
          summ.push(`${lbl}: min ${Math.min(...vals).toFixed(1)}, avg ${avg.toFixed(1)}, max ${Math.max(...vals).toFixed(1)}, now ${vals[vals.length - 1].toFixed(1)}`);
        }
      }
      closeObdModal();
      const fullPrompt = `Looking at my live OBD trend graphs on ${veh} over ${windowLbl} (${pts.length} samples):\n${summ.join("\n")}\n\nDo these trends look healthy, or do you spot anything worth watching?`;
      sendUserText(fullPrompt, { fromVoice: false, displayText: `📊 Ask PinoutAI about ${windowLbl} OBD graphs` });
    });
  }
  if (obdInspectBtn) {
    obdInspectBtn.addEventListener("click", async () => {
      const prev = obdInspectBtn.textContent;
      obdInspectBtn.disabled = true;
      obdInspectBtn.textContent = "⏳ Reading…";
      try {
        const r = await fetch(apiUrl("api/obd/inspect"));
        const data = await r.json();
        if (!data.connected || !data.prompt) {
          addMessage("system", "⚠️ Vehicle not connected for OBD inspection.");
          return;
        }
        closeObdModal();
        sendUserText(data.prompt, { fromVoice: false, displayText: `🔍 Inspect Car: ${data.vehicle_label || "Connected Vehicle"}` });
      } catch (err) {
        addMessage("system", `⚠️ Car inspection failed: ${err.message}`);
      } finally {
        obdInspectBtn.disabled = false;
        obdInspectBtn.textContent = prev;
      }
    });
  }
  if (obdExportBtn) {
    obdExportBtn.addEventListener("click", async () => {
      const prev = obdExportBtn.textContent;
      obdExportBtn.disabled = true;
      obdExportBtn.textContent = "⏳ Saving…";
      try {
        const r = await fetch(apiUrl("api/obd/export"), { method: "POST" });
        const data = await r.json();
        if (!r.ok || !data.exported) {
          const local = await fetchPhoneJson("/series?minutes=0&points=3000");
          const points = (local && local.points) || [];
          if (!points.length) throw new Error(data.error || `HTTP ${r.status}`);
          const keys = [...new Set(points.flatMap((p) => Object.keys(p)))];
          const csv = [keys.join(","), ...points.map((p) => keys.map((k) => p[k] ?? "").join(","))].join("\n");
          window.mvCar?.logEvent("drive-export", "Drive export", [`${points.length} samples from the phone`], { vin: local.vin, csv });
          data.samples = points.length;
          data.csv_path = "Car Drives (files when the server is reachable)";
          data.md_path = "from the phone's own log";
        }
        obdExportBtn.textContent = "✓ Saved";
        addMessage("system", `💾 Exported ${data.samples} drive samples to PinoutAI Vault: ${data.csv_path} & ${data.md_path}`);
        setTimeout(() => { obdExportBtn.textContent = prev; }, 1600);
      } catch (err) {
        addMessage("system", `⚠️ Drive export failed: ${err.message}`);
        obdExportBtn.textContent = prev;
      } finally {
        obdExportBtn.disabled = false;
      }
    });
  }

  // --- Tap-the-Dot System Health Sheet ---
  async function loadSystemHealth() {
    if (!healthList) return;
    healthList.innerHTML = '<div class="history-note">Checking services…</div>';
    try {
      const r = await fetch(apiUrl("api/system/health"));
      const data = await r.json();
      const wsOpen = ws && ws.readyState === WebSocket.OPEN;
      const rows = [
        {
          name: "Voice WebSocket",
          ok: wsOpen,
          detail: wsOpen ? "Connected" : "Disconnected / Reconnecting",
          ms: null,
        },
        ...(data.items || []),
      ];
      healthList.innerHTML = "";
      for (const item of rows) {
        const row = document.createElement("div");
        row.className = "health-row";
        const dotCls = item.ok ? "dot connected" : "dot error";
        const msTxt = typeof item.ms === "number" ? `${item.ms} ms` : (item.ok ? "OK" : "OFF");
        row.innerHTML =
          `<div class="health-left"><span class="${dotCls}"></span><div><div class="health-name">${escapeHtml(item.name)}</div><div class="health-detail">${escapeHtml(item.detail || "")}</div></div></div>` +
          `<div class="health-ms">${escapeHtml(msTxt)}</div>`;
        healthList.appendChild(row);
      }
    } catch (err) {
      healthList.innerHTML = `<div class="history-note">Health check failed: ${escapeHtml(err.message)}</div>`;
    }
  }

  function openHealthModal() {
    if (!healthModal) return;
    healthModal.classList.add("open");
    loadSystemHealth();
  }

  if (brandHealthBtn) {
    brandHealthBtn.addEventListener("click", openHealthModal);
    brandHealthBtn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHealthModal();
      }
    });
  }
  if (closeHealthBtn) closeHealthBtn.addEventListener("click", () => healthModal.classList.remove("open"));
  if (healthModal) {
    healthModal.addEventListener("click", (e) => {
      if (e.target === healthModal) healthModal.classList.remove("open");
    });
  }
  if (refreshHealthBtn) refreshHealthBtn.addEventListener("click", loadSystemHealth);
  if (reconnectWsBtn) {
    reconnectWsBtn.addEventListener("click", () => {
      try { if (ws) ws.close(); } catch (_) {}
      setTimeout(() => {
        connectWS();
        setTimeout(loadSystemHealth, 600);
      }, 150);
    });
  }

  async function refreshObdStatus() {
    if (canRunObdOnPhone()) {
      const local = await fetchPhoneObdStatus();
      // No answer means the bridge isn't running; no need to ask the server over mobile data.
      renderObdBtn(local || { running: false, connected: false });
      return;
    }
    try {
      const r = await fetch(apiUrl("api/obd/status"));
      const st = await r.json();
      renderObdBtn(st);
    } catch (_) {}
  }

  async function setObdEnabled(next) {
    obdBtn.disabled = true;
    obdBtn.textContent = next ? "🚗 Starting…" : "🚗 Stopping…";
    try {
      if (!next) await window.mvBeforeObdOff?.();
      if (await setObdOnPhone(next)) {
        showToast(next ? "🚗 OBD Bridge ON" : "🚗 OBD Bridge OFF", "accent", 2500);
        return;
      }
      const r = await fetch(apiUrl("api/obd/toggle"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      const st = await r.json();
      renderObdBtn(st);
      if (st.error) showToast(`🚗 OBD: ${st.error}`, "warn", 3200);
      else if (next) showToast("🚗 OBD Bridge ON", "accent", 2600);
      else showToast("🚗 OBD Bridge OFF", "accent", 2400);
    } catch (err) {
      addMessage("system", `🚗 OBD toggle failed: ${err.message}`);
    } finally {
      obdBtn.disabled = false;
    }
  }

  obdBtn.addEventListener("click", () => setObdEnabled(!obdRunning));

  loadModels();
  loadVoices();
  loadGarage();
  loadProviders();
  syncObdTunerUi();
  refreshObdStatus().then(() => { loadObdTunerConfig(); scheduleNextObdPoll(true); });
  checkIncomingShare();
  // Activate background keepalive on first user gesture so the open tab stays alive
  // even if you immediately lock your phone after sending a prompt
  document.addEventListener("pointerdown", () => {
    if (prefs.keepBgActive && !bgKeepAliveActive && !liveCallActive) {
      activateBackgroundSession(statusPill.textContent || "Ready");
    }
  }, { once: true, passive: true });

  // Dedicated WebSocket + keepalive heartbeat for Push-to-Talk & background mode
  setInterval(() => {
    if (liveCallActive || bgKeepAliveActive || isTurnActive || isPlaying) {
      if (ws && ws.readyState === WebSocket.OPEN) {
        try { ws.send(JSON.stringify({ type: "ping" })); } catch (_) {}
      } else if (!ws || ws.readyState === WebSocket.CLOSED) {
        connectWS();
      }
    }
  }, 15000);

  updateOrbUI();
  updateEmptyWelcome();
  ensureOrbVisualizerRunning();
  connectWS();
})();
