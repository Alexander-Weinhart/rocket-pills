#!/usr/bin/env gjs

imports.gi.versions.Gtk = '4.0';
imports.gi.versions.Gdk = '4.0';
imports.gi.versions.Pango = '1.0';
imports.gi.versions.Secret = '1';
imports.gi.versions.Soup = '3.0';
imports.gi.versions.GioUnix = '2.0';

const { Gtk, Gio, GioUnix, GLib, Gdk, GObject, Pango, Secret, Soup } = imports.gi;
const ByteArray = imports.byteArray;
const System = imports.system;

const APP_DB_FILE = GLib.build_filenamev([GLib.get_current_dir(), 'rocket-pills.sqlite3']);
const LEGACY_APP_DB_FILE = GLib.build_filenamev([GLib.get_current_dir(), 'harpoon-pills.sqlite3']);
const LEGACY_DATA_FILE = GLib.build_filenamev([GLib.get_current_dir(), 'medications.json']);
const LEGACY_NAMES_DB_FILE = GLib.build_filenamev([GLib.get_current_dir(), 'medication_names.sqlite3']);
const APP_ID = 'com.rocket.PillCounter';
const LEGACY_APP_ID = 'com.harpoon.PillCounter';
const APP_STATE_KEY = 'main';
const ENCRYPTED_STATE_KIND = 'rocket-pills-encrypted-v1';
const LEGACY_ENCRYPTED_STATE_KIND = 'harpoon-pills-encrypted-v1';
const AUTH_CONFIG_VERSION = 1;
const APP_DISPLAY_NAME = 'Rocket Pills';
const APP_STORAGE_DIR = 'rocket-pill-counter';
const LEGACY_APP_STORAGE_DIR = 'harpoon-pill-counter';
const APP_SECURITY_DIR = 'rocket-pill-counter-security';
const LEGACY_APP_SECURITY_DIR = 'harpoon-pill-counter-security';
const PASSWORD_NOTE_TEXT = 'No information is sent over the internet so please write down your password.';
const AUTH_SECRET_SCHEMA = new Secret.Schema('com.rocket.PillCounter.Auth', Secret.SchemaFlags.NONE, {
    slot: Secret.SchemaAttributeType.STRING,
});
const LEGACY_AUTH_SECRET_SCHEMA = new Secret.Schema('com.harpoon.PillCounter.Auth', Secret.SchemaFlags.NONE, {
    slot: Secret.SchemaAttributeType.STRING,
});
const SCREEN_ORDER = ['setup', 'dashboard', 'medications', 'change-pill-totals', 'pill-history'];
const OTHER_MODIFIER_LABEL = 'Other (MR, PR, TR, Osmotic, Depot, Chrono, Biphasic, Pulsatile, Gastro-resistant, Enteric-coated)';
const AVATAR_COLOR_OPTIONS = [
    { id: 'BLUE_LIGHT', label: 'Morning Lozenge (#a4c2f4)', hex: '#a4c2f4' },
    { id: 'BLUE', label: 'Sky Capsule (#6d9eeb)', hex: '#6d9eeb' },
    { id: 'BLUE_MID', label: 'Blue Blitz Tablet (#3c78d8)', hex: '#3c78d8' },
    { id: 'BLUE_DARK', label: 'Deep-Sea Softgel (#2f6ec5)', hex: '#2f6ec5' },
    { id: 'BLUE_DEEP', label: 'Midnight Medicine (#275ea3)', hex: '#275ea3' },

    { id: 'GREEN_LIGHT', label: 'Mint Condition (#8fe69a)', hex: '#8fe69a' },
    { id: 'GREEN', label: 'Lucky Capsule (#57d77b)', hex: '#57d77b' },
    { id: 'GREEN_MID', label: 'Jellybean Rx (#35c86f)', hex: '#35c86f' },
    { id: 'GREEN_DARK', label: 'Tonic Twist (#31b76a)', hex: '#31b76a' },
    { id: 'GREEN_DEEP', label: 'Pharmacy Fern (#2ea05f)', hex: '#2ea05f' },

    { id: 'YELLOW_LIGHT', label: 'Butter Tablet (#fff176)', hex: '#fff176' },
    { id: 'YELLOW', label: 'Lemon Drop Dose (#ffe45c)', hex: '#ffe45c' },
    { id: 'YELLOW_MID', label: 'Sunbeam Softgel (#ffd43b)', hex: '#ffd43b' },
    { id: 'YELLOW_DARK', label: 'Golden Capsule (#f4c20d)', hex: '#f4c20d' },
    { id: 'YELLOW_DEEP', label: 'Amber Glow (#e8ad00)', hex: '#e8ad00' },

    { id: 'ORANGE_LIGHT', label: 'Creamsicle Caplet (#ffc97a)', hex: '#ffc97a' },
    { id: 'ORANGE', label: 'Apricot Ampoule (#ffab52)', hex: '#ffab52' },
    { id: 'ORANGE_MID', label: 'Tangerine Tonic (#ff8a1c)', hex: '#ff8a1c' },
    { id: 'ORANGE_DARK', label: 'Pumpkin Prescription (#ef6c00)', hex: '#ef6c00' },
    { id: 'ORANGE_DEEP', label: 'Rust Revival (#cc5500)', hex: '#cc5500' },

    { id: 'RED_LIGHT', label: 'Coral Cure (#ff6f61)', hex: '#ff6f61' },
    { id: 'RED', label: 'Cherry Chewable (#ff4f4f)', hex: '#ff4f4f' },
    { id: 'RED_MID', label: 'Poppy Power Pill (#ef2f2f)', hex: '#ef2f2f' },
    { id: 'RED_DARK', label: 'Crimson Capsule (#d61f2c)', hex: '#d61f2c' },
    { id: 'RED_DEEP', label: 'Berry Medicine (#b01e31)', hex: '#b01e31' },

    { id: 'PURPLE_LIGHT', label: 'Lilac Lifter (#c789db)', hex: '#c789db' },
    { id: 'PURPLE', label: 'Orchid ODT (#ae5dc8)', hex: '#ae5dc8' },
    { id: 'PURPLE_MID', label: 'Violet Vial (#9143ad)', hex: '#9143ad' },
    { id: 'PURPLE_DARK', label: 'Plum Powercap (#7f3f98)', hex: '#7f3f98' },
    { id: 'PURPLE_DEEP', label: 'Velvet Purple (#6a3d84)', hex: '#6a3d84' },

    { id: 'BROWN_LIGHT', label: 'Wafer Beige (#cfb08c)', hex: '#cfb08c' },
    { id: 'BROWN', label: 'Caramel Caplet (#b88957)', hex: '#b88957' },
    { id: 'BROWN_MID', label: 'Chestnut Chew (#9d6f44)', hex: '#9d6f44' },
    { id: 'DARK TAN', label: 'Saddle Syrup (#8c633d)', hex: '#8c633d' },
    { id: 'BROWN_DEEP', label: 'Walnut Remedy (#6f4e2f)', hex: '#6f4e2f' },

    { id: 'WHITE', label: 'Sugar Tablet (#f3f3f3)', hex: '#f3f3f3' },
    { id: 'GRAY_LIGHT', label: 'Pearl Pill (#e2e2e2)', hex: '#e2e2e2' },
    { id: 'GRAY', label: 'Silver Softgel (#cfcfcf)', hex: '#cfcfcf' },
    { id: 'GRAY_DARK', label: 'Stone Gray (#b8b8b8)', hex: '#b8b8b8' },
    { id: 'GRAY_DEEP', label: 'Slate Gray (#8b8791)', hex: '#8b8791' },
    { id: 'BLACK', label: 'Midnight Black (#000000)', hex: '#000000' },

    { id: 'CHARCOAL', label: 'Charcoal Chill (#444444)', hex: '#444444' },
    { id: 'PINK', label: 'Bubblegum Booster (#f7b6c2)', hex: '#f7b6c2' },
    { id: 'TURQUOISE', label: 'Poolside Pill (#4ecdc4)', hex: '#4ecdc4' },
    { id: 'TAN', label: 'Biscuit Booster (#d2b48c)', hex: '#d2b48c' },
    { id: 'ROSE_DUST', label: 'Rose Relief (#c99aa5)', hex: '#c99aa5' },
    { id: 'CREAM', label: 'Vanilla Vitamin (#efe0be)', hex: '#efe0be' },
    { id: 'EMERALD_DEEP', label: 'Emerald Elixir (#0b8a00)', hex: '#0b8a00' },
    { id: 'WHITE_BRIGHT', label: 'Fresh Script White (#f7f7f7)', hex: '#f7f7f7' },
    { id: 'BROWN_MOCHA', label: 'Mocha Medicine (#7a5f3d)', hex: '#7a5f3d' },
];
const FDA_PILL_COLORS = Object.fromEntries(AVATAR_COLOR_OPTIONS.map((option) => [option.id, option.hex]));
const AVATAR_COLOR_LABELS = Object.fromEntries(AVATAR_COLOR_OPTIONS.map((option) => [option.id, option.label]));
const SOLID_SHAPE_ASSET_MAP = {
    BULLET: 'shape-bullet.svg',
    CAPSULE: 'shape-capsule.svg',
    CLOVER: 'shape-clover.svg',
    DIAMOND: 'shape-diamond.svg',
    'DOUBLE CIRCLE': 'shape-double-circle.svg',
    FREEFORM: 'shape-freeform.svg',
    GEAR: 'shape-gear.svg',
    HEPTAGON: 'shape-heptagon.svg',
    HEXAGON: 'shape-hexagon.svg',
    OBLONG: 'shape-oblong.svg',
    OCTAGON: 'shape-octagon.svg',
    OVAL: 'shape-oval.svg',
    PENTAGON: 'shape-pentagon.svg',
    RECTANGLE: 'shape-rectangle.svg',
    ROUND: 'shape-round.svg',
    'SEMI-CIRCLE': 'shape-semicircle.svg',
    SQUARE: 'shape-square.svg',
    TEAR: 'shape-tear.svg',
    TRAPEZOID: 'shape-trapezoid.svg',
    TRIANGLE: 'shape-triangle.svg',
};
const AVATAR_CUTTING_LINE_OPTIONS = [
    { id: 'NONE', label: 'None' },
    { id: 'HALVED', label: 'Halved' },
    { id: 'QUARTERED', label: 'Quartered' },
];
const SEED_MEDICATION_NAMES = [
    'acetaminophen',
    'albuterol',
    'amoxicillin',
    'amlodipine',
    'atorvastatin',
    'clarithromycin',
    'clonazepam',
    'fluoxetine',
    'gabapentin',
    'ibuprofen',
    'lansoprazole',
    'levothyroxine',
    'lisinopril',
    'metformin',
    'metoprolol',
    'omeprazole',
    'pantoprazole',
    'prednisone',
    'sertraline',
    'simvastatin',
];

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function hexToRgb(hex) {
    const raw = `${hex || ''}`.trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(raw)) {
        return null;
    }
    return {
        r: Number.parseInt(raw.slice(0, 2), 16),
        g: Number.parseInt(raw.slice(2, 4), 16),
        b: Number.parseInt(raw.slice(4, 6), 16),
    };
}

function rgbToHex(rgb) {
    if (!rgb) {
        return '#000000';
    }
    const parts = [rgb.r, rgb.g, rgb.b]
        .map((value) => clamp(Math.round(Number(value) || 0), 0, 255).toString(16).padStart(2, '0'));
    return `#${parts.join('')}`;
}

function formatWholeNumber(value) {
    const raw = Math.max(0, Math.round(Number(value) || 0));
    return `${raw}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function formatByteCount(value) {
    const bytes = Math.max(0, Number(value) || 0);
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let unitIndex = 0;
    let scaled = bytes;
    while (scaled >= 1024 && unitIndex < units.length - 1) {
        scaled /= 1024;
        unitIndex += 1;
    }
    const precision = unitIndex === 0 ? 0 : 2;
    return `${scaled.toFixed(precision)} ${units[unitIndex]}`;
}

function escapeXmlText(text) {
    return `${text || ''}`
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function bytesToText(bytes) {
    if (bytes === null || typeof bytes === 'undefined') {
        return '';
    }
    return ByteArray.toString(bytes);
}

function mixHexColors(hexA, hexB, ratio = 0.5) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    if (!a || !b) {
        return '#000000';
    }
    const t = clamp(Number(ratio) || 0, 0, 1);
    return rgbToHex({
        r: (a.r * (1 - t)) + (b.r * t),
        g: (a.g * (1 - t)) + (b.g * t),
        b: (a.b * (1 - t)) + (b.b * t),
    });
}

function getContrastInkColor(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) {
        return '#2b2b2b';
    }
    const luminance = ((0.299 * rgb.r) + (0.587 * rgb.g) + (0.114 * rgb.b)) / 255;
    return luminance > 0.62 ? '#2f2f2f' : '#f7f7f7';
}

const AVATAR_LOG_CHANNELS = {
    selection: true,
    state: true,
    cache: false,
    fetch: false,
    http: false,
    lookup: false,
    queue: false,
};

const AVATAR_RELATIVE_SIZE_FACTORS = {
    large: 1,
    medium: 0.75,
    small: 0.5,
    tiny: 0.25,
};

function inferAvatarLogChannel(message) {
    const text = `${message || ''}`.trim();
    if (/^Brand\/Match dropdown/.test(text) || /^Avatar source /.test(text)) {
        return 'selection';
    }
    if (/^Medication avatar candidates stored/.test(text)
        || /^Medication avatar fast candidates stored/.test(text)
        || /^Avatar cache hit/.test(text)
        || /^Avatar cache hit or inflight/.test(text)
        || /^Setup avatar list /.test(text)) {
        return 'cache';
    }
    if (/^Fast avatar /.test(text) || /^Avatar /.test(text) || /^RxNorm avatar /.test(text)) {
        return 'fetch';
    }
    if (/^HTTP /.test(text) || /^curl fallback /.test(text)) {
        return 'http';
    }
    if (/^lookupMedication(Api|AvatarApi)/.test(text) || /^fetchRxNormNameDosageOptions /.test(text)) {
        return 'lookup';
    }
    if (/^Avatar request /.test(text)) {
        return 'queue';
    }
    return 'state';
}

function avatarLog(channel, message, extra = null) {
    const selectedChannel = `${channel || inferAvatarLogChannel(message) || 'state'}`.trim().toLowerCase();
    if (!AVATAR_LOG_CHANNELS[selectedChannel]) {
        return;
    }
    const stamp = GLib.DateTime.new_now_local().format('%H:%M:%S');
    if (extra === null || typeof extra === 'undefined') {
        print(`[avatar:${selectedChannel} ${stamp}] ${message}`);
        return;
    }
    let text = '';
    try {
        text = typeof extra === 'string' ? extra : JSON.stringify(extra);
    } catch (_err) {
        text = `${extra}`;
    }
    print(`[avatar:${selectedChannel} ${stamp}] ${message} ${text}`);
}

function debugAvatarLog(message, extra = null) {
    avatarLog(inferAvatarLogChannel(message), message, extra);
}

function runtimeLog(scope, message, extra = null) {
    const stamp = GLib.DateTime.new_now_local().format('%H:%M:%S');
    if (extra === null || typeof extra === 'undefined') {
        print(`[runtime:${scope} ${stamp}] ${message}`);
        return;
    }
    let text = '';
    try {
        text = typeof extra === 'string' ? extra : JSON.stringify(extra);
    } catch (_err) {
        text = `${extra}`;
    }
    print(`[runtime:${scope} ${stamp}] ${message} ${text}`);
}

function parseTimeToMinutes(timeStr) {
    if (!timeStr || !/^\d{1,2}:\d{2}$/.test(timeStr)) {
        return 0;
    }

    const [h, m] = timeStr.split(':').map((part) => Number.parseInt(part, 10));
    const hours = clamp(Number.isNaN(h) ? 0 : h, 0, 23);
    const mins = clamp(Number.isNaN(m) ? 0 : m, 0, 59);
    return (hours * 60) + mins;
}

function normalizeTimeValue(timeStr) {
    const text = `${timeStr || ''}`.trim();
    const m = text.match(/^(\d{1,2}):(\d{2})$/);
    if (!m) {
        return '';
    }
    const h = Number.parseInt(m[1], 10);
    const min = Number.parseInt(m[2], 10);
    if (Number.isNaN(h) || Number.isNaN(min) || h < 0 || h > 23 || min < 0 || min > 59) {
        return '';
    }
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

function sortDoses(doses) {
    return [...doses].sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time));
}

function defaultMedication() {
    return {
        id: GLib.uuid_string_random(),
        name: 'New Medication',
        dosage: '0 mg',
        cutting: 'Not cut',
        scheduleEveryDays: 1,
        prn: false,
        selectedTimes: ['08:00'],
        modifier: 'Standard/IR',
        form: 'Tablet',
        schedule2: false,
        currentPills: 30,
        currentSupplyDays: 0,
        autoDoseSyncAt: '',
        supplyTrackingMode: 'units',
        needsSupplyCalibrationReminder: false,
        reminderLeadDays: {
            countVerifyTotals: 14,
            checkPrescriptionReady: 7,
            orderRefill: 7,
            receiveRefill: 1,
            unpackReceived: 1,
        },
        doses: [
            { time: '08:00', pills: 1 },
        ],
        pharmacyId: '',
        pillAppearance: {
            template: 'shape-round.svg',
            shape: 'ROUND',
            sizePreset: 'large',
            sizeScale: 1,
            cuttingLines: 'NONE',
            colorId: 'WHITE',
            baseColor: '#ffffff',
            accentColor: '#d9d9d2',
            imprint: '',
            imprintFront: '',
            imprintBack: '',
            imprintColor: '#2f2f2f',
            sourceMode: 'auto',
            selectedSourceKey: '',
            sourceLabel: '',
            sourceNdc: '',
        },
    };
}

function defaultPharmacy(name = 'Default Pharmacy') {
    return {
        id: GLib.uuid_string_random(),
        name,
        isDelivery: false,
        standardLeadDays: 1,
        schedule2LeadDays: 3,
    };
}

const PillCounterApp = GObject.registerClass(class PillCounterApp extends Gtk.Application {
    constructor() {
        super({ application_id: APP_ID });

        this.configureLocalFonts();

        this.medications = [];
        this.pharmacies = [];
        this.selectedId = null;
        this.currentScreenIndex = 0;
        this.globalStats = null;
        this.reminders = [];
        this.dismissedReminderKeys = {};
        this.reminderCompletionHistory = [];
        this.globalDoseTimes = ['08:00'];
        this.setupStepIndex = 0;
        this.reminderTimingRefreshTimerId = 0;
        this.scheduleRefreshTimers = {};
        this.httpSession = new Soup.Session({
            user_agent: 'RocketPills/1.0 (+GTK4 GJS)',
            timeout: 20,
            idle_timeout: 20,
        });
        this.lookupRequestId = 0;
        this.scheduleLookupCache = {};
        this.scheduleLookupInflight = {};
        this.avatarLookupCache = {};
        this.avatarLookupInflight = {};
        this.avatarRxNormLookupCache = {};
        this.avatarRxNormLookupInflight = {};
        this.avatarRequestQueue = [];
        this.avatarRequestQueued = {};
        this.avatarRequestActiveCount = 0;
        this.avatarRequestConcurrency = 3;
        this.setupAvatarSourceDropdownOpenMedId = null;
        this.setupAvatarListRefreshDeferred = false;
        this.setupAvatarListNeedsManualRefresh = false;
        this.pillAdjustmentHistory = [];
        this.pendingSupplyAdjustments = {};
        this.sqlitePath = GLib.find_program_in_path('sqlite3');
        this.opensslPath = GLib.find_program_in_path('openssl');
        this.namesFilePath = this.resolveMedicationNamesFilePath();
        this.trayHelperProcess = null;
        this.autoDoseProgressTimerId = 0;
        this.currentDataKey = '';
        this.authConfig = this.loadAuthConfig();

        this.stepButtons = [];

        const quitAction = new Gio.SimpleAction({ name: 'quit' });
        quitAction.connect('activate', () => this.quit());
        this.add_action(quitAction);

        this.connect('activate', this.onActivate.bind(this));
        this.connect('shutdown', this.onShutdown.bind(this));
    }

    onActivate() {
        if (this.window) {
            this.window.present();
            return;
        }
        this.initializePredictionDatabase();
        this.ensureBaseWindow();
        this.window.present();
        this.beginAuthenticatedStartup();
    }

    onShutdown() {
        if (this.autoDoseProgressTimerId) {
            GLib.source_remove(this.autoDoseProgressTimerId);
            this.autoDoseProgressTimerId = 0;
        }
        if (this.reminderTimingRefreshTimerId) {
            GLib.source_remove(this.reminderTimingRefreshTimerId);
            this.reminderTimingRefreshTimerId = 0;
        }
        if (!this.trayHelperProcess) {
            return;
        }
        try {
            this.trayHelperProcess.force_exit();
        } catch (_err) {
            // No-op
        }
        this.trayHelperProcess = null;
    }

    beginAuthenticatedStartup() {
        this.authConfig = this.loadAuthConfig();
        this.ensureStartupAccess((ok) => {
            if (!ok) {
                runtimeLog('auth', 'Startup access denied; quitting application');
                this.quit();
                return;
            }
            runtimeLog('auth', 'Startup access granted; continuing app initialization');
            this.loadData();
            this.buildUI();
            this.refreshAll();
            this.startAutoDoseProgressTimer();
            this.startTrayHelper();
            this.window.present();
        });
    }

    ensureBaseWindow() {
        if (this.window) {
            return this.window;
        }
        const { width: initialWidth, height: initialHeight } = this.getResponsiveInitialWindowSize();
        this.initialWindowWidth = initialWidth;
        this.initialWindowHeight = initialHeight;
        this.window = new Gtk.ApplicationWindow({
            application: this,
            title: APP_DISPLAY_NAME,
            default_width: initialWidth,
            default_height: initialHeight,
        });
        this.window.set_size_request(-1, 500);
        this.loadCss();
        return this.window;
    }

    getPersistedDbCandidates() {
        return [APP_DB_FILE, LEGACY_APP_DB_FILE];
    }

    readRawPersistedStateTextFromPath(path) {
        if (!this.sqlitePath || !path) {
            return '';
        }
        const dbFile = Gio.File.new_for_path(path);
        if (!dbFile.query_exists(null)) {
            return '';
        }
        const res = this.runCommandSync([this.sqlitePath, path, `SELECT value FROM app_state WHERE key='${APP_STATE_KEY}' LIMIT 1;`]);
        if (!res.ok) {
            return '';
        }
        return `${res.stdout || ''}`.trim();
    }

    resolveFontsDir() {
        const cwd = GLib.get_current_dir();
        const candidates = [
            GLib.build_filenamev([cwd, 'fonts']),
        ];

        try {
            const invocationPath = System.programInvocationName || '';
            const binDir = invocationPath ? GLib.path_get_dirname(invocationPath) : '';
            if (binDir) {
                candidates.push(GLib.build_filenamev([binDir, '..', 'share', APP_STORAGE_DIR, 'fonts']));
                candidates.push(GLib.build_filenamev([binDir, '..', 'share', LEGACY_APP_STORAGE_DIR, 'fonts']));
            }
        } catch (_err) {
            // Ignore and continue.
        }

        const systemDataDirs = GLib.get_system_data_dirs() || [];
        for (const dir of systemDataDirs) {
            candidates.push(GLib.build_filenamev([dir, APP_STORAGE_DIR, 'fonts']));
            candidates.push(GLib.build_filenamev([dir, LEGACY_APP_STORAGE_DIR, 'fonts']));
        }
        candidates.push(GLib.build_filenamev([GLib.get_user_data_dir(), APP_STORAGE_DIR, 'fonts']));
        candidates.push(GLib.build_filenamev([GLib.get_user_data_dir(), LEGACY_APP_STORAGE_DIR, 'fonts']));

        for (const path of candidates) {
            try {
                const file = Gio.File.new_for_path(path);
                if (file.query_exists(null)) {
                    return path;
                }
            } catch (_err) {
                // Ignore invalid candidate path and continue.
            }
        }

        return '';
    }

    configureLocalFonts() {
        const fontsDir = this.resolveFontsDir();
        if (!fontsDir) {
            return;
        }

        try {
            const cacheRoot = GLib.build_filenamev([GLib.get_user_cache_dir(), APP_STORAGE_DIR, 'fontconfig']);
            GLib.mkdir_with_parents(cacheRoot, 0o755);
            const cacheDir = GLib.build_filenamev([cacheRoot, 'cache']);
            GLib.mkdir_with_parents(cacheDir, 0o755);

            const includeCandidates = [
                '/etc/fonts/fonts.conf',
                '/usr/local/etc/fonts/fonts.conf',
            ];
            const includePath = includeCandidates.find((path) => Gio.File.new_for_path(path).query_exists(null)) || '';
            const lines = [
                '<?xml version="1.0"?>',
                '<!DOCTYPE fontconfig SYSTEM "fonts.dtd">',
                '<fontconfig>',
                `  <dir>${escapeXmlText(fontsDir)}</dir>`,
                `  <cachedir>${escapeXmlText(cacheDir)}</cachedir>`,
            ];
            if (includePath) {
                lines.push(`  <include ignore_missing="yes">${escapeXmlText(includePath)}</include>`);
            }
            lines.push('</fontconfig>', '');

            const configPath = GLib.build_filenamev([cacheRoot, 'fonts.conf']);
            GLib.file_set_contents(configPath, lines.join('\n'));
            GLib.setenv('FONTCONFIG_FILE', configPath, true);
        } catch (err) {
            print(`Failed configuring local fonts: ${err.message}`);
        }
    }

    resolveSecurityConfigDir() {
        const preferred = GLib.build_filenamev([GLib.get_user_config_dir(), APP_SECURITY_DIR]);
        const legacy = GLib.build_filenamev([GLib.get_user_config_dir(), LEGACY_APP_SECURITY_DIR]);
        try {
            if (Gio.File.new_for_path(preferred).query_exists(null)) {
                return preferred;
            }
            if (Gio.File.new_for_path(legacy).query_exists(null)) {
                return legacy;
            }
        } catch (_err) {
            // Ignore and fall back to preferred path.
        }
        return preferred;
    }

    resolveSecurityConfigPath() {
        return GLib.build_filenamev([this.resolveSecurityConfigDir(), 'auth.json']);
    }

    ensureFilesystemMode(path, mode) {
        try {
            Gio.File.new_for_path(path).set_attribute_uint32('unix::mode', mode, Gio.FileQueryInfoFlags.NONE, null);
        } catch (_err) {
            // Ignore permission mode failures on unsupported filesystems.
        }
    }

    ensureSecurityConfigDirectory() {
        const dir = this.resolveSecurityConfigDir();
        GLib.mkdir_with_parents(dir, 0o700);
        this.ensureFilesystemMode(dir, 0o700);
        return dir;
    }

    getAuthSecret(slot) {
        try {
            const value = `${Secret.password_lookup_sync(AUTH_SECRET_SCHEMA, { slot: `${slot || ''}` }, null) || ''}`.trim();
            if (value) {
                return value;
            }
            return `${Secret.password_lookup_sync(LEGACY_AUTH_SECRET_SCHEMA, { slot: `${slot || ''}` }, null) || ''}`.trim();
        } catch (err) {
            print(`Failed reading auth secret "${slot}": ${err.message}`);
            return '';
        }
    }

    setAuthSecret(slot, value) {
        try {
            Secret.password_store_sync(
                AUTH_SECRET_SCHEMA,
                { slot: `${slot || ''}` },
                Secret.COLLECTION_DEFAULT,
                `${APP_DISPLAY_NAME} ${slot}`,
                `${value || ''}`,
                null
            );
            return true;
        } catch (err) {
            print(`Failed storing auth secret "${slot}": ${err.message}`);
            return false;
        }
    }

    clearAuthSecret(slot) {
        try {
            Secret.password_clear_sync(AUTH_SECRET_SCHEMA, { slot: `${slot || ''}` }, null);
            Secret.password_clear_sync(LEGACY_AUTH_SECRET_SCHEMA, { slot: `${slot || ''}` }, null);
        } catch (err) {
            print(`Failed clearing auth secret "${slot}": ${err.message}`);
        }
    }

    loadAuthConfig() {
        const path = this.resolveSecurityConfigPath();
        const file = Gio.File.new_for_path(path);
        let parsed = null;
        try {
            if (file.query_exists(null)) {
                const [, bytes] = file.load_contents(null);
                parsed = JSON.parse(bytesToText(bytes));
            }
        } catch (err) {
            print(`Failed loading auth config: ${err.message}`);
            parsed = null;
        }

        const local = parsed && typeof parsed === 'object' ? parsed : {};
        const migratedSecrets = {
            passwordSalt: this.getAuthSecret('password-salt') || `${local.passwordSalt || ''}`.trim(),
            passwordHash: this.getAuthSecret('password-hash') || `${local.passwordHash || ''}`.trim(),
            wrappedDataKey: this.getAuthSecret('wrapped-data-key') || `${local.wrappedDataKey || ''}`.trim(),
            autoUnlockDataKey: this.getAuthSecret('auto-unlock-data-key') || `${local.autoUnlockDataKey || ''}`.trim(),
        };

        // One-time migration of older on-disk secrets into the desktop keyring.
        if (`${local.passwordSalt || ''}`.trim() && !this.getAuthSecret('password-salt')) {
            this.setAuthSecret('password-salt', `${local.passwordSalt || ''}`.trim());
        }
        if (`${local.passwordHash || ''}`.trim() && !this.getAuthSecret('password-hash')) {
            this.setAuthSecret('password-hash', `${local.passwordHash || ''}`.trim());
        }
        if (`${local.wrappedDataKey || ''}`.trim() && !this.getAuthSecret('wrapped-data-key')) {
            this.setAuthSecret('wrapped-data-key', `${local.wrappedDataKey || ''}`.trim());
        }
        if (`${local.autoUnlockDataKey || ''}`.trim() && !this.getAuthSecret('auto-unlock-data-key')) {
            this.setAuthSecret('auto-unlock-data-key', `${local.autoUnlockDataKey || ''}`.trim());
        }

        if (file.query_exists(null) && (local.passwordSalt || local.passwordHash || local.wrappedDataKey || local.autoUnlockDataKey)) {
            const sanitizedPayload = JSON.stringify({
                version: Number(local.version) || AUTH_CONFIG_VERSION,
                requirePasswordOnStartup: local.requirePasswordOnStartup !== false,
                createdAt: `${local.createdAt || ''}`.trim(),
                updatedAt: `${local.updatedAt || ''}`.trim(),
            }, null, 2);
            try {
                GLib.file_set_contents(path, sanitizedPayload);
                this.ensureFilesystemMode(path, 0o600);
            } catch (err) {
                print(`Failed sanitizing auth config: ${err.message}`);
            }
        }

        const hasAnySecrets = !!(migratedSecrets.passwordSalt || migratedSecrets.passwordHash || migratedSecrets.wrappedDataKey || migratedSecrets.autoUnlockDataKey);
        if (!hasAnySecrets && !file.query_exists(null)) {
            return null;
        }
        return {
            version: Number(local.version) || AUTH_CONFIG_VERSION,
            requirePasswordOnStartup: local.requirePasswordOnStartup !== false,
            passwordSalt: migratedSecrets.passwordSalt,
            passwordHash: migratedSecrets.passwordHash,
            wrappedDataKey: migratedSecrets.wrappedDataKey,
            autoUnlockDataKey: migratedSecrets.autoUnlockDataKey,
            createdAt: `${local.createdAt || ''}`.trim(),
            updatedAt: `${local.updatedAt || ''}`.trim(),
        };
    }

    saveAuthConfig(config) {
        this.ensureSecurityConfigDirectory();
        const path = this.resolveSecurityConfigPath();
        if (!this.setAuthSecret('password-salt', `${config.passwordSalt || ''}`.trim())) {
            return this.authConfig;
        }
        if (!this.setAuthSecret('password-hash', `${config.passwordHash || ''}`.trim())) {
            return this.authConfig;
        }
        if (!this.setAuthSecret('wrapped-data-key', `${config.wrappedDataKey || ''}`.trim())) {
            return this.authConfig;
        }
        if (config.requirePasswordOnStartup === false && `${config.autoUnlockDataKey || ''}`.trim()) {
            if (!this.setAuthSecret('auto-unlock-data-key', `${config.autoUnlockDataKey || ''}`.trim())) {
                return this.authConfig;
            }
        } else {
            this.clearAuthSecret('auto-unlock-data-key');
        }
        const payload = JSON.stringify({
            version: AUTH_CONFIG_VERSION,
            requirePasswordOnStartup: config.requirePasswordOnStartup !== false,
            createdAt: config.createdAt || GLib.DateTime.new_now_local().format('%Y-%m-%dT%H:%M:%S'),
            updatedAt: GLib.DateTime.new_now_local().format('%Y-%m-%dT%H:%M:%S'),
        }, null, 2);
        GLib.file_set_contents(path, payload);
        this.ensureFilesystemMode(path, 0o600);
        this.authConfig = this.loadAuthConfig();
        return this.authConfig;
    }

    createTempPath(prefix) {
        this.ensureSecurityConfigDirectory();
        return GLib.build_filenamev([this.resolveSecurityConfigDir(), `${prefix}-${GLib.uuid_string_random()}`]);
    }

    cleanupTempPath(path) {
        if (!path) {
            return;
        }
        try {
            Gio.File.new_for_path(path).delete(null);
        } catch (_err) {
            // Ignore cleanup failures.
        }
    }

    runCommandSync(argv) {
        try {
            const proc = Gio.Subprocess.new(
                argv,
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
            const [, stdout, stderr] = proc.communicate_utf8(null, null);
            return {
                ok: proc.get_successful(),
                stdout: `${stdout || ''}`,
                stderr: `${stderr || ''}`,
            };
        } catch (err) {
            return { ok: false, stdout: '', stderr: err.message };
        }
    }

    generateRandomSecret(byteCount = 32) {
        if (!this.opensslPath) {
            return GLib.uuid_string_random().replace(/-/g, '');
        }
        const res = this.runCommandSync([this.opensslPath, 'rand', '-base64', `${Math.max(8, Math.round(Number(byteCount) || 32))}`]);
        if (!res.ok) {
            return GLib.uuid_string_random().replace(/-/g, '');
        }
        return `${res.stdout || ''}`.replace(/\s+/g, '').trim();
    }

    hashPassword(password, salt) {
        return GLib.compute_checksum_for_string(
            GLib.ChecksumType.SHA256,
            `${salt || ''}:${password || ''}`,
            -1
        );
    }

    encryptStringWithSecret(plainText, secret) {
        if (!this.opensslPath) {
            return { ok: false, value: '', error: 'openssl not installed' };
        }
        const inputPath = this.createTempPath('encrypt-in');
        const outputPath = this.createTempPath('encrypt-out');
        const secretPath = this.createTempPath('encrypt-pass');
        try {
            GLib.file_set_contents(inputPath, `${plainText || ''}`);
            GLib.file_set_contents(secretPath, `${secret || ''}`);
            this.ensureFilesystemMode(inputPath, 0o600);
            this.ensureFilesystemMode(secretPath, 0o600);
            const res = this.runCommandSync([
                this.opensslPath,
                'enc',
                '-aes-256-cbc',
                '-pbkdf2',
                '-salt',
                '-a',
                '-in',
                inputPath,
                '-out',
                outputPath,
                '-pass',
                `file:${secretPath}`,
            ]);
            if (!res.ok) {
                return { ok: false, value: '', error: `${res.stderr || 'Encryption failed'}`.trim() };
            }
            const [, bytes] = Gio.File.new_for_path(outputPath).load_contents(null);
            return { ok: true, value: bytesToText(bytes).trim(), error: '' };
        } catch (err) {
            return { ok: false, value: '', error: err.message };
        } finally {
            this.cleanupTempPath(inputPath);
            this.cleanupTempPath(outputPath);
            this.cleanupTempPath(secretPath);
        }
    }

    decryptStringWithSecret(cipherText, secret) {
        if (!this.opensslPath) {
            return { ok: false, value: '', error: 'openssl not installed' };
        }
        const inputPath = this.createTempPath('decrypt-in');
        const outputPath = this.createTempPath('decrypt-out');
        const secretPath = this.createTempPath('decrypt-pass');
        try {
            GLib.file_set_contents(inputPath, `${cipherText || ''}`);
            GLib.file_set_contents(secretPath, `${secret || ''}`);
            this.ensureFilesystemMode(inputPath, 0o600);
            this.ensureFilesystemMode(secretPath, 0o600);
            const res = this.runCommandSync([
                this.opensslPath,
                'enc',
                '-d',
                '-aes-256-cbc',
                '-pbkdf2',
                '-a',
                '-in',
                inputPath,
                '-out',
                outputPath,
                '-pass',
                `file:${secretPath}`,
            ]);
            if (!res.ok) {
                return { ok: false, value: '', error: `${res.stderr || 'Decryption failed'}`.trim() };
            }
            const [, bytes] = Gio.File.new_for_path(outputPath).load_contents(null);
            return { ok: true, value: bytesToText(bytes), error: '' };
        } catch (err) {
            return { ok: false, value: '', error: err.message };
        } finally {
            this.cleanupTempPath(inputPath);
            this.cleanupTempPath(outputPath);
            this.cleanupTempPath(secretPath);
        }
    }

    isEncryptedStateEnvelope(value) {
        return !!(value
            && typeof value === 'object'
            && [`${ENCRYPTED_STATE_KIND}`, `${LEGACY_ENCRYPTED_STATE_KIND}`].includes(`${value.kind || ''}`.trim())
            && `${value.ciphertext || ''}`.trim());
    }

    readRawPersistedStateText() {
        for (const path of this.getPersistedDbCandidates()) {
            const text = this.readRawPersistedStateTextFromPath(path);
            if (text) {
                return text;
            }
        }
        return '';
    }

    isPersistedStateEncrypted() {
        const text = this.readRawPersistedStateText();
        if (!text) {
            return false;
        }
        try {
            return this.isEncryptedStateEnvelope(JSON.parse(text));
        } catch (_err) {
            return false;
        }
    }

    loadPersistedPayloadFromDatabase() {
        const text = this.readRawPersistedStateText();
        if (!text) {
            return null;
        }
        try {
            const parsed = JSON.parse(text);
            if (!this.isEncryptedStateEnvelope(parsed)) {
                return parsed;
            }
            if (!this.currentDataKey) {
                print('Encrypted app state is locked and no data key is available.');
                return null;
            }
            const decrypted = this.decryptStringWithSecret(parsed.ciphertext, this.currentDataKey);
            if (!decrypted.ok) {
                print(`Failed decrypting app state: ${decrypted.error}`);
                return null;
            }
            return JSON.parse(`${decrypted.value || ''}`);
        } catch (err) {
            print(`Failed parsing persisted app state: ${err.message}`);
            return null;
        }
    }

    buildEncryptedStateEnvelope(payloadText) {
        if (!this.currentDataKey) {
            return { ok: false, text: '', error: 'Missing active data key' };
        }
        const encrypted = this.encryptStringWithSecret(payloadText, this.currentDataKey);
        if (!encrypted.ok) {
            return { ok: false, text: '', error: encrypted.error };
        }
        return {
            ok: true,
            text: JSON.stringify({
                kind: ENCRYPTED_STATE_KIND,
                ciphertext: encrypted.value,
                updatedAt: GLib.DateTime.new_now_local().format('%Y-%m-%dT%H:%M:%S'),
            }),
            error: '',
        };
    }

    verifyPasswordAndUnlock(password) {
        const auth = this.authConfig || this.loadAuthConfig();
        if (!auth || !auth.passwordSalt || !auth.passwordHash || !auth.wrappedDataKey) {
            return { ok: false, error: 'Password protection is not configured yet.' };
        }
        if (this.hashPassword(password, auth.passwordSalt) !== auth.passwordHash) {
            return { ok: false, error: 'Incorrect password.' };
        }
        const unwrapped = this.decryptStringWithSecret(auth.wrappedDataKey, password);
        if (!unwrapped.ok || !`${unwrapped.value || ''}`.trim()) {
            return { ok: false, error: 'Could not unlock encrypted data with that password.' };
        }
        this.currentDataKey = `${unwrapped.value || ''}`.trim();
        return { ok: true, error: '' };
    }

    upsertPasswordProtection(password, requirePasswordOnStartup) {
        const trimmedPassword = `${password || ''}`;
        if (!trimmedPassword) {
            return { ok: false, error: 'Password cannot be empty.' };
        }
        if (!this.opensslPath) {
            return { ok: false, error: 'openssl is required for encryption but is not installed.' };
        }
        const current = this.authConfig || this.loadAuthConfig();
        const dataKey = `${this.currentDataKey || (current && current.autoUnlockDataKey) || this.generateRandomSecret(32)}`.trim();
        const salt = this.generateRandomSecret(16);
        const wrapped = this.encryptStringWithSecret(dataKey, trimmedPassword);
        if (!wrapped.ok) {
            return { ok: false, error: wrapped.error };
        }
        this.currentDataKey = dataKey;
        this.saveAuthConfig({
            version: AUTH_CONFIG_VERSION,
            requirePasswordOnStartup: requirePasswordOnStartup !== false,
            passwordSalt: salt,
            passwordHash: this.hashPassword(trimmedPassword, salt),
            wrappedDataKey: wrapped.value,
            autoUnlockDataKey: requirePasswordOnStartup === false ? dataKey : '',
            createdAt: current && current.createdAt ? current.createdAt : '',
        });
        return { ok: true, error: '' };
    }

    updateStartupPasswordRequirement(requirePasswordOnStartup) {
        const current = this.authConfig || this.loadAuthConfig();
        if (!current) {
            return { ok: false, error: 'Create a password first.' };
        }
        this.saveAuthConfig({
            ...current,
            requirePasswordOnStartup: requirePasswordOnStartup !== false,
            autoUnlockDataKey: requirePasswordOnStartup === false ? this.currentDataKey : '',
        });
        return { ok: true, error: '' };
    }

    ensureStartupAccess(onDone) {
        const auth = this.authConfig || this.loadAuthConfig();
        this.authConfig = auth;
        if (!auth || !auth.passwordHash || !auth.passwordSalt || !auth.wrappedDataKey) {
            runtimeLog('auth', 'No password config found; opening create-password dialog');
            this.showCreatePasswordDialog({
                title: 'Create Password',
                confirmLabel: 'Create Password',
                requireToggleVisible: true,
                onDone,
            });
            return;
        }
        if (auth.requirePasswordOnStartup === false && auth.autoUnlockDataKey) {
            runtimeLog('auth', 'Using auto-unlock data key');
            this.currentDataKey = auth.autoUnlockDataKey;
            onDone(true);
            return;
        }
        runtimeLog('auth', 'Password required at startup; opening unlock dialog');
        this.showUnlockDialog(onDone);
    }

    makePasswordEntry(placeholderText = 'Password') {
        const entry = new Gtk.Entry({
            hexpand: true,
            placeholder_text: placeholderText,
            visibility: false,
            activates_default: true,
        });
        try {
            entry.set_input_purpose(Gtk.InputPurpose.PASSWORD);
        } catch (_err) {
            // Older platforms may not support password input purpose.
        }
        return entry;
    }

    showUnlockDialog(onDone) {
        runtimeLog('auth', 'Unlock dialog presented');
        let finished = false;
        const finish = (ok) => {
            if (finished) {
                return;
            }
            finished = true;
            runtimeLog('auth', 'Unlock dialog finished', { ok });
            onDone(ok);
        };
        const dialog = new Gtk.Dialog({
            transient_for: this.window || null,
            modal: true,
            title: `Unlock ${APP_DISPLAY_NAME}`,
        });
        dialog.add_button('Quit', Gtk.ResponseType.CANCEL);
        dialog.add_button('Unlock', Gtk.ResponseType.ACCEPT);
        dialog.set_default_response(Gtk.ResponseType.ACCEPT);

        const content = dialog.get_content_area();
        const shell = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 10,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
        });
        const intro = new Gtk.Label({
            label: 'Enter your password to access your pill data.',
            wrap: true,
            xalign: 0,
        });
        const entry = this.makePasswordEntry('Password');
        const errorLabel = new Gtk.Label({ label: '', wrap: true, xalign: 0 });
        errorLabel.add_css_class('danger-text');
        shell.append(intro);
        shell.append(entry);
        shell.append(errorLabel);
        content.append(shell);

        dialog.connect('response', (_dlg, response) => {
            if (finished) {
                return;
            }
            runtimeLog('auth', 'Unlock dialog response received', { response });
            if (response !== Gtk.ResponseType.ACCEPT) {
                finish(false);
                dialog.close();
                return;
            }
            const result = this.verifyPasswordAndUnlock(entry.get_text());
            if (!result.ok) {
                runtimeLog('auth', 'Unlock attempt failed', { error: result.error });
                GObject.signal_stop_emission_by_name(dialog, 'response');
                errorLabel.set_label(result.error);
                entry.grab_focus();
                return;
            }
            runtimeLog('auth', 'Unlock attempt succeeded');
            finish(true);
            dialog.close();
        });

        dialog.present();
        entry.grab_focus();
    }

    showCreatePasswordDialog(options = {}) {
        runtimeLog('auth', 'Create-password dialog presented', {
            requireToggleVisible: options.requireToggleVisible !== false,
        });
        let finished = false;
        const finish = (ok) => {
            if (finished) {
                return;
            }
            finished = true;
            runtimeLog('auth', 'Create-password dialog finished', { ok });
            if (typeof options.onDone === 'function') {
                options.onDone(ok);
            }
        };
        const dialog = new Gtk.Dialog({
            transient_for: this.window || null,
            modal: true,
            title: options.title || 'Create Password',
        });
        dialog.add_button('Quit', Gtk.ResponseType.CANCEL);
        dialog.add_button(options.confirmLabel || 'Save Password', Gtk.ResponseType.ACCEPT);
        dialog.set_default_response(Gtk.ResponseType.ACCEPT);

        const content = dialog.get_content_area();
        const shell = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 10,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
        });
        const intro = new Gtk.Label({
            label: `Create a password to unlock ${APP_DISPLAY_NAME} at startup and encrypt your existing pill data.`,
            wrap: true,
            xalign: 0,
        });
        const passwordEntry = this.makePasswordEntry('New password');
        const confirmEntry = this.makePasswordEntry('Confirm password');
        const requireCheck = new Gtk.CheckButton({
            label: 'Require password on startup',
            active: true,
            visible: options.requireToggleVisible !== false,
        });
        const note = new Gtk.Label({
            label: PASSWORD_NOTE_TEXT,
            wrap: true,
            xalign: 0,
        });
        note.add_css_class('panel-hint');
        const errorLabel = new Gtk.Label({ label: '', wrap: true, xalign: 0 });
        errorLabel.add_css_class('danger-text');
        shell.append(intro);
        shell.append(passwordEntry);
        shell.append(confirmEntry);
        shell.append(requireCheck);
        shell.append(note);
        shell.append(errorLabel);
        content.append(shell);

        dialog.connect('response', (_dlg, response) => {
            if (finished) {
                return;
            }
            if (response !== Gtk.ResponseType.ACCEPT) {
                finish(false);
                dialog.close();
                return;
            }
            const newPassword = passwordEntry.get_text();
            if (!newPassword) {
                GObject.signal_stop_emission_by_name(dialog, 'response');
                errorLabel.set_label('Enter a password to continue.');
                return;
            }
            if (newPassword !== confirmEntry.get_text()) {
                GObject.signal_stop_emission_by_name(dialog, 'response');
                errorLabel.set_label('Passwords do not match.');
                return;
            }
            const applied = this.upsertPasswordProtection(newPassword, requireCheck.get_active());
            if (!applied.ok) {
                GObject.signal_stop_emission_by_name(dialog, 'response');
                errorLabel.set_label(applied.error);
                return;
            }
            finish(true);
            dialog.close();
        });

        dialog.present();
        passwordEntry.grab_focus();
    }

    showSecuritySettingsDialog() {
        const auth = this.authConfig || this.loadAuthConfig();
        const dialog = new Gtk.Dialog({
            transient_for: this.window,
            modal: true,
            title: 'Security Settings',
        });
        dialog.add_button('Cancel', Gtk.ResponseType.CANCEL);
        dialog.add_button('Save Settings', Gtk.ResponseType.ACCEPT);
        dialog.set_default_response(Gtk.ResponseType.ACCEPT);

        const content = dialog.get_content_area();
        const shell = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 10,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
        });
        const requireCheck = new Gtk.CheckButton({
            label: 'Require password on startup',
            active: !auth || auth.requirePasswordOnStartup !== false,
        });
        const currentEntry = this.makePasswordEntry('Current password');
        const newEntry = this.makePasswordEntry(auth ? 'New password (leave blank to keep current)' : 'New password');
        const confirmEntry = this.makePasswordEntry('Confirm new password');
        const note = new Gtk.Label({
            label: PASSWORD_NOTE_TEXT,
            wrap: true,
            xalign: 0,
        });
        note.add_css_class('panel-hint');
        const errorLabel = new Gtk.Label({ label: '', wrap: true, xalign: 0 });
        errorLabel.add_css_class('danger-text');

        shell.append(requireCheck);
        if (auth) {
            shell.append(currentEntry);
        }
        shell.append(newEntry);
        shell.append(confirmEntry);
        shell.append(note);
        shell.append(errorLabel);
        content.append(shell);

        dialog.connect('response', (_dlg, response) => {
            if (response !== Gtk.ResponseType.ACCEPT) {
                dialog.close();
                return;
            }
            const newPassword = newEntry.get_text();
            const confirmPassword = confirmEntry.get_text();
            if (newPassword || confirmPassword || !auth) {
                if (!newPassword) {
                    GObject.signal_stop_emission_by_name(dialog, 'response');
                    errorLabel.set_label('Enter a new password.');
                    return;
                }
                if (newPassword !== confirmPassword) {
                    GObject.signal_stop_emission_by_name(dialog, 'response');
                    errorLabel.set_label('Passwords do not match.');
                    return;
                }
                if (auth) {
                    const verification = this.verifyPasswordAndUnlock(currentEntry.get_text());
                    if (!verification.ok) {
                        GObject.signal_stop_emission_by_name(dialog, 'response');
                        errorLabel.set_label(verification.error);
                        return;
                    }
                }
                const applied = this.upsertPasswordProtection(newPassword, requireCheck.get_active());
                if (!applied.ok) {
                    GObject.signal_stop_emission_by_name(dialog, 'response');
                    errorLabel.set_label(applied.error);
                    return;
                }
                this.persistData();
                dialog.close();
                return;
            }
            const updated = this.updateStartupPasswordRequirement(requireCheck.get_active());
            if (!updated.ok) {
                GObject.signal_stop_emission_by_name(dialog, 'response');
                errorLabel.set_label(updated.error);
                return;
            }
            dialog.close();
        });

        dialog.present();
        if (auth) {
            currentEntry.grab_focus();
        } else {
            newEntry.grab_focus();
        }
    }

    buildUI() {
        this.ensureBaseWindow();

        const root = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 0,
            vexpand: true,
            hexpand: true,
        });
        root.add_css_class('app-root');

        root.append(this.buildHeader());

        this.screenStack = new Gtk.Stack({
            hexpand: true,
            vexpand: true,
            transition_type: Gtk.StackTransitionType.SLIDE_LEFT_RIGHT,
            transition_duration: 280,
        });
        this.screenStack.set_size_request(-1, 0);

        this.screenStack.add_named(this.buildSetupScreen(), 'setup');
        this.screenStack.add_named(this.buildDashboardScreen(), 'dashboard');
        this.screenStack.add_named(this.buildMedicationsScreen(), 'medications');
        this.screenStack.add_named(this.buildReceivedPillsScreen(), 'change-pill-totals');
        this.screenStack.add_named(this.buildPillHistoryScreen(), 'pill-history');

        root.append(this.screenStack);
        this.window.set_child(root);
    }

    getResponsiveInitialWindowSize() {
        const fallback = { width: 1080, height: 640 };
        try {
            const display = Gdk.Display.get_default();
            if (!display) {
                return fallback;
            }

            const monitors = display.get_monitors();
            if (!monitors || monitors.get_n_items() === 0) {
                return fallback;
            }

            let minWidth = Number.POSITIVE_INFINITY;
            let minHeight = Number.POSITIVE_INFINITY;
            const count = monitors.get_n_items();
            for (let i = 0; i < count; i += 1) {
                const monitor = monitors.get_item(i);
                if (!monitor) {
                    continue;
                }
                let w = 0;
                let h = 0;
                try {
                    if (monitor.get_workarea) {
                        const workarea = monitor.get_workarea();
                        w = Number(workarea.width) || 0;
                        h = Number(workarea.height) || 0;
                    }
                } catch (_err) {
                    // Fall back to full monitor geometry below.
                }
                if (w <= 0 || h <= 0) {
                    const geometry = monitor.get_geometry();
                    w = Number(geometry.width) || 0;
                    h = Number(geometry.height) || 0;
                }
                if (w > 0) {
                    minWidth = Math.min(minWidth, w);
                }
                if (h > 0) {
                    minHeight = Math.min(minHeight, h);
                }
            }

            const screenWidth = Number.isFinite(minWidth) ? minWidth : fallback.width;
            const screenHeight = Number.isFinite(minHeight) ? minHeight : fallback.height;

            const safeHeight = Math.max(320, screenHeight - 48);
            const safeWidth = Math.max(480, screenWidth - 32);
            const responsiveHeight = Math.min(640, safeHeight);
            const responsiveWidth = Math.max(480, Math.min(safeWidth, Math.floor(screenWidth * 0.92)));

            return {
                width: responsiveWidth,
                height: responsiveHeight,
            };
        } catch (_err) {
            return fallback;
        }
    }

    getResponsiveLookupMinHeight() {
        const h = Number(this.initialWindowHeight) || 760;
        return Math.max(24, Math.floor(h * 0.12));
    }

    configureScrollContainer(scroll) {
        if (!scroll) {
            return;
        }
        scroll.add_css_class('list-scroll');
        scroll.set_min_content_height(0);
        scroll.set_min_content_width(0);
        if (scroll.set_max_content_height) {
            scroll.set_max_content_height(-1);
        }
        if (scroll.set_max_content_width) {
            scroll.set_max_content_width(-1);
        }
        if (scroll.set_propagate_natural_height) {
            scroll.set_propagate_natural_height(false);
        }
        if (scroll.set_propagate_natural_width) {
            scroll.set_propagate_natural_width(false);
        }
        scroll.set_policy(Gtk.PolicyType.AUTOMATIC, Gtk.PolicyType.AUTOMATIC);
    }

    normalizeGlobalDoseTimes(times) {
        const seen = {};
        const out = [];
        for (const t of (times || [])) {
            const n = normalizeTimeValue(t);
            if (!n || seen[n]) {
                continue;
            }
            seen[n] = true;
            out.push(n);
        }
        out.sort((a, b) => parseTimeToMinutes(a) - parseTimeToMinutes(b));
        return out;
    }

    ensureMedicationSelectedTimes(med) {
        if (!med) {
            return [];
        }
        const raw = Array.isArray(med.selectedTimes) ? med.selectedTimes : [];
        let selected = this.normalizeGlobalDoseTimes(raw);
        const allowed = new Set(this.globalDoseTimes || []);
        selected = selected.filter((t) => allowed.has(t));

        if (selected.length === 0 && Array.isArray(med.doses) && med.doses.length > 0) {
            const fromDoses = med.doses
                .map((d) => normalizeTimeValue(d && d.time))
                .filter((t) => !!t && allowed.has(t));
            selected = this.normalizeGlobalDoseTimes(fromDoses);
        }

        med.selectedTimes = selected;
        return selected;
    }

    syncMedicationDosesFromSelectedTimes(med) {
        if (!med) {
            return;
        }
        const selected = this.ensureMedicationSelectedTimes(med);
        const existing = {};
        const existingDoses = Array.isArray(med.doses) ? med.doses : [];
        for (const dose of existingDoses) {
            const t = normalizeTimeValue(dose && dose.time);
            if (!t) {
                continue;
            }
            existing[t] = Math.max(0, Number(dose.pills) || 0);
        }
        med.doses = selected.map((time) => ({
            time,
            pills: Object.prototype.hasOwnProperty.call(existing, time) ? existing[time] : 1,
        }));
    }

    syncMedicationSelectedTimesFromDoses(med) {
        if (!med) {
            return;
        }
        const allowed = new Set(this.globalDoseTimes || []);
        const times = (Array.isArray(med.doses) ? med.doses : [])
            .map((d) => normalizeTimeValue(d && d.time))
            .filter((t) => !!t && allowed.has(t));
        med.selectedTimes = this.normalizeGlobalDoseTimes(times);
    }

    pruneMedicationTimesAgainstGlobal() {
        const allowed = new Set(this.globalDoseTimes || []);
        for (const med of this.medications) {
            const selected = this.ensureMedicationSelectedTimes(med).filter((t) => allowed.has(t));
            med.selectedTimes = selected;
            this.syncMedicationDosesFromSelectedTimes(med);
        }
    }

    setSetupStep(index) {
        this.setupStepIndex = clamp(index, 0, 5);
        const setupStepNames = ['times', 'pharmacies', 'assign', 'avatars', 'counts', 'reminders'];
        if (this.setupStack) {
            this.setupStack.set_visible_child_name(setupStepNames[this.setupStepIndex] || 'times');
        }
        if (this.setupStepButtons && this.setupStepButtons.length === 6) {
            this.setupStepButtons.forEach((btn, idx) => {
                if (idx === this.setupStepIndex) {
                    btn.add_css_class('step-lamp-active');
                } else {
                    btn.remove_css_class('step-lamp-active');
                }
            });
        }
    }

    getPharmacyById(pharmacyId) {
        if (!pharmacyId) {
            return null;
        }
        return this.pharmacies.find((pharmacy) => pharmacy.id === pharmacyId) || null;
    }

    ensureMedicationPharmacy(med) {
        if (!med) {
            return '';
        }
        const match = this.getPharmacyById(med.pharmacyId);
        if (match) {
            return match.id;
        }
        const fallback = this.pharmacies[0] || null;
        med.pharmacyId = fallback ? fallback.id : '';
        return med.pharmacyId;
    }

    getMedicationRefillLeadDayDefault(med) {
        const pharmacy = this.getPharmacyById(this.ensureMedicationPharmacy(med));
        if (pharmacy) {
            return Math.max(0, Math.round(Number(med && med.schedule2 ? pharmacy.schedule2LeadDays : pharmacy.standardLeadDays) || 0));
        }
        return med && med.schedule2 ? 3 : 1;
    }

    ensureMedicationReminderLeadDays(med) {
        const defaults = defaultMedication().reminderLeadDays;
        const refillLeadDefault = this.getMedicationRefillLeadDayDefault(med);
        const source = med && med.reminderLeadDays && typeof med.reminderLeadDays === 'object'
            ? med.reminderLeadDays
            : {};
        const normalizeLeadDays = (value, fallback) => {
            const numeric = Number(value);
            if (!Number.isFinite(numeric)) {
                return Math.max(0, Math.round(fallback));
            }
            return Math.max(0, Math.round(numeric));
        };
        const normalized = {
            countVerifyTotals: normalizeLeadDays(source.countVerifyTotals, defaults.countVerifyTotals),
            checkPrescriptionReady: normalizeLeadDays(source.checkPrescriptionReady, defaults.checkPrescriptionReady),
            orderRefill: normalizeLeadDays(source.orderRefill, defaults.orderRefill),
            receiveRefill: normalizeLeadDays(source.receiveRefill, refillLeadDefault),
            unpackReceived: normalizeLeadDays(source.unpackReceived, refillLeadDefault),
        };
        if (med) {
            med.reminderLeadDays = normalized;
        }
        return normalized;
    }

    ensurePharmacyShape(pharmacy) {
        if (!pharmacy) {
            return defaultPharmacy();
        }
        return {
            id: pharmacy.id || GLib.uuid_string_random(),
            name: (pharmacy.name || 'Unnamed Pharmacy').trim() || 'Unnamed Pharmacy',
            isDelivery: !!pharmacy.isDelivery,
            standardLeadDays: Math.max(0, Math.round(Number(pharmacy.standardLeadDays) || 1)),
            schedule2LeadDays: Math.max(0, Math.round(Number(pharmacy.schedule2LeadDays) || 3)),
        };
    }

    ensureMedicationAppearance(med) {
        if (!med) {
            return defaultMedication().pillAppearance;
        }
        const appearance = med.pillAppearance && typeof med.pillAppearance === 'object'
            ? med.pillAppearance
            : {};
        const normalizedShape = `${appearance.shape || ''}`.trim().toUpperCase();
        const normalizedTemplate = `${appearance.template || ''}`.trim();
        const normalizedCuttingLines = `${appearance.cuttingLines || ''}`.trim().toUpperCase();
        const colorId = `${appearance.colorId || ''}`.trim().toUpperCase();
        const sizePreset = `${appearance.sizePreset || ''}`.trim().toLowerCase();
        const rawSizeScale = Number(appearance.sizeScale);
        const resolvedSizePreset = Object.prototype.hasOwnProperty.call(AVATAR_RELATIVE_SIZE_FACTORS, sizePreset)
            ? sizePreset
            : 'large';
        const resolvedSizeScale = Number.isFinite(rawSizeScale)
            ? clamp(rawSizeScale, 0.25, 1)
            : AVATAR_RELATIVE_SIZE_FACTORS[resolvedSizePreset];
        const legacyImprint = `${appearance.imprint || ''}`.trim().slice(0, 24);
        const imprintFront = `${appearance.imprintFront || legacyImprint}`.trim().slice(0, 24);
        const imprintBack = `${appearance.imprintBack || ''}`.trim().slice(0, 24);
        med.pillAppearance = {
            template: normalizedTemplate || 'shape-round.svg',
            shape: normalizedShape || 'ROUND',
            sizePreset: resolvedSizePreset,
            sizeScale: resolvedSizeScale,
            cuttingLines: AVATAR_CUTTING_LINE_OPTIONS.some((option) => option.id === normalizedCuttingLines)
                ? normalizedCuttingLines
                : 'NONE',
            colorId: FDA_PILL_COLORS[colorId] ? colorId : 'WHITE',
            baseColor: `${appearance.baseColor || '#ffffff'}`.trim() || '#ffffff',
            accentColor: `${appearance.accentColor || '#d9d9d2'}`.trim() || '#d9d9d2',
            imprint: imprintFront,
            imprintFront,
            imprintBack,
            imprintColor: `${appearance.imprintColor || '#2f2f2f'}`.trim() || '#2f2f2f',
            apiAutofillAttempted: !!appearance.apiAutofillAttempted,
            sourceMode: ['auto', 'api', 'manual'].includes(`${appearance.sourceMode || ''}`.trim().toLowerCase())
                ? `${appearance.sourceMode || ''}`.trim().toLowerCase()
                : 'auto',
            selectedSourceKey: `${appearance.selectedSourceKey || ''}`.trim(),
            sourceLabel: `${appearance.sourceLabel || ''}`.trim(),
            sourceNdc: `${appearance.sourceNdc || ''}`.trim(),
            cachedSources: this.normalizePersistedAvatarCandidates(appearance.cachedSources),
        };
        return med.pillAppearance;
    }

    normalizePersistedAvatarCandidates(candidates) {
        const input = Array.isArray(candidates) ? candidates : [];
        const out = [];
        const seen = {};
        for (const candidate of input) {
            if (!candidate || typeof candidate !== 'object') {
                continue;
            }
            const key = `${candidate.key || ''}`.trim();
            const label = `${candidate.label || candidate.name || ''}`.trim();
            if (!key || !label || seen[key]) {
                continue;
            }
            seen[key] = true;
            out.push({
                key,
                label,
                name: `${candidate.name || ''}`.trim(),
                ndc: `${candidate.ndc || ''}`.trim(),
                imprint: `${candidate.imprint || ''}`.trim().slice(0, 24),
                shape: `${candidate.shape || ''}`.trim().toUpperCase(),
                colorId: `${candidate.colorId || ''}`.trim().toUpperCase(),
                baseColor: `${candidate.baseColor || ''}`.trim(),
                accentColor: `${candidate.accentColor || ''}`.trim(),
                imprintColor: `${candidate.imprintColor || ''}`.trim(),
                nameType: `${candidate.nameType || ''}`.trim(),
            });
        }
        return out;
    }

    cacheAvatarCandidatesForMedication(med, candidates) {
        if (!med) {
            return false;
        }
        const query = `${med.name || ''}`.trim();
        if (!query) {
            return false;
        }
        const normalized = this.normalizePersistedAvatarCandidates(candidates);
        const appearance = this.ensureMedicationAppearance(med);
        const before = JSON.stringify(Array.isArray(appearance.cachedSources) ? appearance.cachedSources : []);
        const after = JSON.stringify(normalized);
        if (before === after) {
            return false;
        }
        appearance.cachedSources = normalized;
        this.avatarLookupCache[query.toLowerCase()] = normalized;
        return true;
    }

    getAvatarPalette(colorId) {
        const key = `${colorId || 'WHITE'}`.trim().toUpperCase();
        const base = FDA_PILL_COLORS[key] || FDA_PILL_COLORS.WHITE;
        return {
            id: key,
            baseColor: base,
            accentColor: mixHexColors(base, '#000000', key === 'WHITE' ? 0.15 : 0.18),
            imprintColor: getContrastInkColor(base),
        };
    }

    getAvatarColorIds() {
        return AVATAR_COLOR_OPTIONS.map((option) => option.id);
    }

    getAvatarColorLabel(colorId) {
        const key = `${colorId || 'WHITE'}`.trim().toUpperCase();
        return AVATAR_COLOR_LABELS[key] || key;
    }

    getAvatarColorGroups() {
        return [
            { label: 'Blues', ids: ['BLUE_LIGHT', 'BLUE', 'BLUE_MID', 'BLUE_DARK', 'BLUE_DEEP'] },
            { label: 'Greens', ids: ['GREEN_LIGHT', 'GREEN', 'GREEN_MID', 'GREEN_DARK', 'GREEN_DEEP', 'EMERALD_DEEP'] },
            { label: 'Yellows', ids: ['YELLOW_LIGHT', 'YELLOW', 'YELLOW_MID', 'YELLOW_DARK', 'YELLOW_DEEP'] },
            { label: 'Oranges', ids: ['ORANGE_LIGHT', 'ORANGE', 'ORANGE_MID', 'ORANGE_DARK', 'ORANGE_DEEP'] },
            { label: 'Reds', ids: ['RED_LIGHT', 'RED', 'RED_MID', 'RED_DARK', 'RED_DEEP'] },
            { label: 'Purples', ids: ['PURPLE_LIGHT', 'PURPLE', 'PURPLE_MID', 'PURPLE_DARK', 'PURPLE_DEEP'] },
            { label: 'Browns', ids: ['BROWN_LIGHT', 'BROWN', 'BROWN_MID', 'DARK TAN', 'BROWN_DEEP', 'TAN', 'BROWN_MOCHA'] },
            { label: 'Neutrals', ids: ['WHITE', 'WHITE_BRIGHT', 'GRAY_LIGHT', 'GRAY', 'GRAY_DARK', 'GRAY_DEEP', 'CHARCOAL', 'BLACK'] },
            { label: 'Extras', ids: ['PINK', 'ROSE_DUST', 'TURQUOISE', 'CREAM'] },
        ];
    }

    getAvatarColorIdsGroupedByHue() {
        const ordered = [];
        const seen = {};
        for (const group of this.getAvatarColorGroups()) {
            for (const colorId of (group.ids || [])) {
                if (!colorId || seen[colorId]) {
                    continue;
                }
                seen[colorId] = true;
                ordered.push(colorId);
            }
        }
        for (const colorId of this.getAvatarColorIds()) {
            if (!seen[colorId]) {
                seen[colorId] = true;
                ordered.push(colorId);
            }
        }
        return ordered;
    }

    getAvatarColorIdForHex(hex) {
        const normalized = `${hex || ''}`.trim().toLowerCase();
        for (const colorId of this.getAvatarColorIds()) {
            if (`${FDA_PILL_COLORS[colorId] || ''}`.trim().toLowerCase() === normalized) {
                return colorId;
            }
        }
        return 'WHITE';
    }

    makeAvatarColorSwatch(hex, size = 18) {
        const swatch = new Gtk.DrawingArea({
            width_request: size,
            height_request: size,
            valign: Gtk.Align.CENTER,
        });
        swatch.set_draw_func((_, cr, width, height) => {
            const rgb = hexToRgb(hex) || hexToRgb('#ffffff');
            const radius = 4;
            cr.setSourceRGB(rgb.r / 255, rgb.g / 255, rgb.b / 255);
            cr.newPath();
            cr.arc(radius, radius, radius, Math.PI, 1.5 * Math.PI);
            cr.arc(width - radius, radius, radius, 1.5 * Math.PI, 0);
            cr.arc(width - radius, height - radius, radius, 0, 0.5 * Math.PI);
            cr.arc(radius, height - radius, radius, 0.5 * Math.PI, Math.PI);
            cr.closePath();
            cr.fillPreserve();
            const stroke = hexToRgb(mixHexColors(hex, '#000000', 0.22)) || hexToRgb('#777777');
            cr.setSourceRGB(stroke.r / 255, stroke.g / 255, stroke.b / 255);
            cr.setLineWidth(1);
            cr.stroke();
        });
        return swatch;
    }

    createAvatarColorDropdown(selectedId, onChanged) {
        const colorIds = this.getAvatarColorIdsGroupedByHue();
        const button = new Gtk.Button({ label: '' });
        button.add_css_class('pill-btn');
        button.add_css_class('avatar-color-menubutton');
        const revealer = new Gtk.Revealer({
            transition_type: Gtk.RevealerTransitionType.SLIDE_DOWN,
            reveal_child: false,
            hexpand: true,
        });
        revealer.add_css_class('avatar-color-revealer');

        const wrap = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 8,
            margin_top: 8,
            margin_bottom: 8,
            margin_start: 8,
            margin_end: 8,
            hexpand: true,
        });
        const optionsFlow = new Gtk.FlowBox({
            selection_mode: Gtk.SelectionMode.NONE,
            column_spacing: 8,
            row_spacing: 8,
            homogeneous: true,
            min_children_per_line: 1,
            max_children_per_line: 40,
            hexpand: true,
        });
        optionsFlow.add_css_class('avatar-color-flow');
        wrap.append(optionsFlow);
        revealer.set_child(wrap);

        let currentId = 'WHITE';
        const setSelectedId = (nextId) => {
            const resolvedId = colorIds.includes(`${nextId || ''}`.trim().toUpperCase())
                ? `${nextId || ''}`.trim().toUpperCase()
                : 'WHITE';
            currentId = resolvedId;
            button.set_label(`${this.getAvatarColorLabel(resolvedId)} ▾`);
        };

        for (const colorId of colorIds) {
            const optionButton = new Gtk.Button();
            optionButton.add_css_class('avatar-color-option');
            const optionBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4 });
            const optionSwatch = this.makeAvatarColorSwatch(FDA_PILL_COLORS[colorId] || FDA_PILL_COLORS.WHITE, 28);
            const optionLabel = new Gtk.Label({
                label: this.getAvatarColorLabel(colorId),
                wrap: true,
                justify: Gtk.Justification.CENTER,
                xalign: 0.5,
                max_width_chars: 12,
            });
            optionLabel.add_css_class('panel-hint');
            optionBox.append(optionSwatch);
            optionBox.append(optionLabel);
            optionButton.set_child(optionBox);
            optionButton.connect('clicked', () => {
                setSelectedId(colorId);
                revealer.set_reveal_child(false);
                if (typeof onChanged === 'function') {
                    onChanged(colorId);
                }
            });
            optionsFlow.insert(optionButton, -1);
        }

        setSelectedId(selectedId || 'WHITE');
        button.connect('clicked', () => {
            revealer.set_reveal_child(!revealer.get_reveal_child());
        });

        return {
            button,
            panel: revealer,
            set_selected_id: (nextId) => setSelectedId(nextId),
            get_selected_id: () => currentId,
        };
    }

    normalizeHexColor(value, fallback = '#ffffff') {
        const text = `${value || ''}`.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(text)) {
            return text.toLowerCase();
        }
        if (/^#[0-9a-fA-F]{3}$/.test(text)) {
            const short = text.slice(1);
            return `#${short[0]}${short[0]}${short[1]}${short[1]}${short[2]}${short[2]}`.toLowerCase();
        }
        return `${fallback || '#ffffff'}`.trim().toLowerCase();
    }

    rgbaToHex(rgba, fallback = '#ffffff') {
        if (!rgba) {
            return this.normalizeHexColor(fallback, fallback);
        }
        const r = Math.max(0, Math.min(255, Math.round((rgba.red || 0) * 255)));
        const g = Math.max(0, Math.min(255, Math.round((rgba.green || 0) * 255)));
        const b = Math.max(0, Math.min(255, Math.round((rgba.blue || 0) * 255)));
        return `#${[r, g, b].map((part) => part.toString(16).padStart(2, '0')).join('')}`;
    }

    formatAvatarShapeLabel(shape) {
        const normalized = `${shape || ''}`.trim().toUpperCase();
        if (normalized === 'SEMI-CIRCLE') {
            return 'Halved Round';
        }
        return normalized.toLowerCase().split(/\s+/)
            .map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : '')
            .join(' ');
    }

    solidFormsUseShapeCatalog(form) {
        const normalized = this.normalizeFormLabel(form);
        return new Set(['Tablet', 'Capsule', 'Caplet', 'Softgel', 'Lozenge', 'ODT', 'Suppository']).has(normalized);
    }

    avatarFormShowsTwoSides(form) {
        return this.solidFormsUseShapeCatalog(form);
    }

    avatarShapeSupportsCuttingLines(med) {
        if (!med || !this.solidFormsUseShapeCatalog(med.form)) {
            return false;
        }
        const appearance = this.ensureMedicationAppearance(med);
        return appearance.shape !== 'CAPSULE';
    }

    resolveAvatarTemplateFilenameWithAppearance(med, appearanceInput = null) {
        const appearance = appearanceInput && typeof appearanceInput === 'object'
            ? appearanceInput
            : this.ensureMedicationAppearance(med);
        if (this.solidFormsUseShapeCatalog(med.form)) {
            return SOLID_SHAPE_ASSET_MAP[appearance.shape] || 'shape-round.svg';
        }

        const form = this.normalizeFormLabel(med.form);
        const formAssets = {
            Film: 'oral-film.svg',
            Solution: 'solution-bottle.svg',
            Suspension: 'suspension-bottle.svg',
            Syrup: 'syrup-bottle.svg',
            Drops: 'drops-bottle.svg',
            Powder: 'powder-pile.svg',
            Ointment: 'ointment-tube.svg',
            Cream: 'cream-tube.svg',
            Gel: 'gel-tube.svg',
            Patch: 'patch-rounded.svg',
            Autoinjector: 'injection-autoinjector.svg',
            'Prefilled Syringe': 'injection-prefilled-syringe.svg',
            Syringe: 'injection-prefilled-syringe.svg',
            Pen: 'pen-injector.svg',
            'Pen Injector': 'pen-injector.svg',
            Injection: 'injection-vial.svg',
            Spray: 'spray-bottle.svg',
            Unspecified: 'generic-medication.svg',
        };
        return formAssets[form] || 'generic-medication.svg';
    }

    resolveAvatarTemplateFilename(med) {
        return this.resolveAvatarTemplateFilenameWithAppearance(med, med && med.pillAppearance ? med.pillAppearance : null);
    }

    resolveAvatarAssetsDir() {
        return GLib.build_filenamev([GLib.get_current_dir(), 'assets', 'pills', 'svg-editable']);
    }

    resolveAvatarTemplatePath(med) {
        return GLib.build_filenamev([this.resolveAvatarAssetsDir(), this.resolveAvatarTemplateFilename(med)]);
    }

    readUtf8File(path) {
        try {
            const file = Gio.File.new_for_path(path);
            if (!file.query_exists(null)) {
                return '';
            }
            const [, bytes] = file.load_contents(null);
            return ByteArray.toString(bytes);
        } catch (_err) {
            return '';
        }
    }

    writeUtf8File(path, text) {
        const file = Gio.File.new_for_path(path);
        file.replace_contents(text, null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
    }

    getAvatarPreviewTempPath(med) {
        const tempDir = GLib.build_filenamev([GLib.get_tmp_dir(), 'rocket-pills-avatar-previews']);
        try {
            GLib.mkdir_with_parents(tempDir, 0o755);
        } catch (_err) {
            // Ignore temp dir creation races.
        }
        return GLib.build_filenamev([tempDir, `${med && med.id ? med.id : 'preview'}.svg`]);
    }

    resolveSvgCssVariables(svg, variables) {
        const text = `${svg || ''}`;
        if (!text.includes('var(')) {
            return text;
        }

        let out = '';
        let index = 0;
        while (index < text.length) {
            const start = text.indexOf('var(', index);
            if (start < 0) {
                out += text.slice(index);
                break;
            }

            out += text.slice(index, start);
            let cursor = start + 4;
            let depth = 1;
            while (cursor < text.length && depth > 0) {
                const ch = text[cursor];
                if (ch === '(') {
                    depth += 1;
                } else if (ch === ')') {
                    depth -= 1;
                }
                cursor += 1;
            }

            if (depth !== 0) {
                out += text.slice(start);
                break;
            }

            const expression = text.slice(start + 4, cursor - 1);
            const commaIndex = expression.indexOf(',');
            const variableName = (commaIndex >= 0 ? expression.slice(0, commaIndex) : expression).trim();
            const fallback = (commaIndex >= 0 ? expression.slice(commaIndex + 1) : '').trim();
            if (Object.prototype.hasOwnProperty.call(variables, variableName)) {
                out += variables[variableName];
            } else if (fallback) {
                out += fallback;
            } else {
                out += text.slice(start, cursor);
            }
            index = cursor;
        }
        return out;
    }

    getAvatarImprintForSide(med, side = 'front') {
        const appearance = this.ensureMedicationAppearance(med);
        if (`${side || 'front'}`.trim().toLowerCase() === 'back') {
            return `${appearance.imprintBack || ''}`.trim();
        }
        return `${appearance.imprintFront || appearance.imprint || ''}`.trim();
    }

    buildAvatarCuttingLinesOverlay(med, minX, minY, width, height) {
        if (!this.avatarShapeSupportsCuttingLines(med)) {
            return '';
        }

        const appearance = this.ensureMedicationAppearance(med);
        const mode = `${appearance.cuttingLines || 'NONE'}`.trim().toUpperCase();
        if (mode === 'NONE') {
            return '';
        }

        const stroke = mixHexColors(appearance.accentColor, '#000000', 0.22);
        const strokeWidth = Math.max(4, Math.round(Math.min(width, height) * 0.035));
        const insetX = Math.round(width * 0.22);
        const insetY = Math.round(height * 0.22);
        const left = Math.round(minX);
        const top = Math.round(minY);
        const right = Math.round(minX + width);
        const bottom = Math.round(minY + height);
        const centerX = Math.round(minX + (width / 2));
        const centerY = Math.round(minY + (height / 2));
        const lines = [
            `<path d="M${centerX} ${top + insetY}V${bottom - insetY}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" />`,
        ];
        if (mode === 'QUARTERED') {
            lines.push(`<path d="M${left + insetX} ${centerY}H${right - insetX}" fill="none" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linecap="round" />`);
        }

        return `<defs><clipPath id="avatar-score-clip"><use href="#pill-body" /></clipPath></defs><g clip-path="url(#avatar-score-clip)">${lines.join('')}</g>`;
    }

    buildAvatarPreviewSvg(med, side = 'front') {
        const appearance = this.ensureMedicationAppearance(med);
        const templatePath = this.resolveAvatarTemplatePath(med);
        let svg = this.readUtf8File(templatePath);
        if (!svg) {
            return '';
        }

        const cssVariables = {
            '--pill-base': appearance.baseColor,
            '--pill-accent': appearance.accentColor,
            '--pill-left': appearance.baseColor,
            '--pill-right': appearance.accentColor,
            '--pill-edge': mixHexColors(appearance.accentColor, '#000000', 0.18),
            '--pill-imprint': appearance.imprintColor,
            '--label-base': mixHexColors(appearance.baseColor, '#fff8ef', 0.45),
            '--liquid-fill': appearance.accentColor,
            '--device-base': mixHexColors(appearance.baseColor, '#f5f5f5', 0.3),
            '--foil-base': mixHexColors(appearance.baseColor, '#e3e7eb', 0.45),
        };
        svg = this.resolveSvgCssVariables(svg, cssVariables);
        const rootMatch = svg.match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i);
        if (!rootMatch) {
            return svg;
        }

        const rootAttrs = rootMatch[1];
        let innerContent = rootMatch[2];
        const viewBoxMatch = rootAttrs.match(/viewBox="([^"]+)"/i);
        if (!viewBoxMatch) {
            return svg;
        }

        const parts = viewBoxMatch[1].trim().split(/\s+/).map((part) => Number(part));
        if (parts.length !== 4 || !parts.every((part) => Number.isFinite(part))) {
            return svg;
        }

        const [originalMinX, originalMinY, originalWidth, originalHeight] = parts;
        const canvasSize = Math.max(originalWidth, originalHeight);
        const canvasMinX = originalMinX - ((canvasSize - originalWidth) / 2);
        const canvasMinY = originalMinY - ((canvasSize - originalHeight) / 2);
        const sizeScale = clamp(Number(appearance.sizeScale) || AVATAR_RELATIVE_SIZE_FACTORS.large, 0.25, 1);
        const scaledWidth = originalWidth * sizeScale;
        const scaledHeight = originalHeight * sizeScale;
        const scaledX = canvasMinX + ((canvasSize - scaledWidth) / 2);
        const scaledY = canvasMinY + ((canvasSize - scaledHeight) / 2);
        const normalizedRootAttrs = rootAttrs.replace(/viewBox="[^"]+"/i, `viewBox="${canvasMinX} ${canvasMinY} ${canvasSize} ${canvasSize}"`);
        const styleBlock = `<style>:root{${Object.entries(cssVariables).map(([key, value]) => `${key}:${value};`).join('')}}</style>`;
        const scoreOverlay = innerContent.includes('id="pill-body"')
            ? this.buildAvatarCuttingLinesOverlay(med, originalMinX, originalMinY, originalWidth, originalHeight)
            : '';
        const imprint = this.getAvatarImprintForSide(med, side);
        let imprintOverlay = '';
        if (imprint && this.solidFormsUseShapeCatalog(med.form)) {
            const fontSize = Math.max(12, Math.round(Math.min(originalWidth, originalHeight) * 0.12));
            imprintOverlay = `<text x="${Math.round(originalMinX + (originalWidth / 2))}" y="${Math.round(originalMinY + (originalHeight / 2) + (fontSize * 0.32))}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="2" fill="${appearance.imprintColor}">${GLib.markup_escape_text(imprint, -1)}</text>`;
        }
        innerContent = `${styleBlock}${innerContent}${scoreOverlay}${imprintOverlay}`;

        const tileBase = '#dfe5ee';
        const canvasRadius = Math.round(canvasSize * 0.12);

        return [
            `<svg${normalizedRootAttrs}>`,
            '<defs>',
            `<filter id="preview-shadow" x="-20%" y="-20%" width="140%" height="140%">`,
            '<feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000000" flood-opacity="0.10"/>',
            '</filter>',
            '</defs>',
            `<rect x="${canvasMinX}" y="${canvasMinY}" width="${canvasSize}" height="${canvasSize}" rx="${canvasRadius}" fill="${tileBase}"/>`,
            `<g filter="url(#preview-shadow)">`,
            `<svg x="${scaledX}" y="${scaledY}" width="${scaledWidth}" height="${scaledHeight}" viewBox="${originalMinX} ${originalMinY} ${originalWidth} ${originalHeight}" preserveAspectRatio="xMidYMid meet">`,
            innerContent,
            '</svg>',
            '</g>',
            '</svg>',
        ].join('');
    }

    makeAvatarPreviewWidget(med, side = 'front') {
        const svg = this.buildAvatarPreviewSvg(med, side);
        if (!svg) {
            return new Gtk.Label({ label: 'Preview unavailable', wrap: true, xalign: 0 });
        }

        const tempPath = this.getAvatarPreviewTempPath({
            id: `${med && med.id ? med.id : 'preview'}-${side}`,
        });
        try {
            this.writeUtf8File(tempPath, svg);
            const picture = Gtk.Picture.new_for_filename(tempPath);
            picture.set_can_shrink(true);
            picture.set_size_request(140, 140);
            return picture;
        } catch (_err) {
            return new Gtk.Label({ label: 'Preview unavailable', wrap: true, xalign: 0 });
        }
    }

    makeMedicationAvatarWidget(med, size = 44) {
        const avatar = this.makeAvatarPreviewWidget(med, 'front');
        avatar.set_size_request(size, size);
        avatar.set_hexpand(false);
        avatar.set_vexpand(false);
        avatar.set_halign(Gtk.Align.FILL);
        avatar.set_valign(Gtk.Align.FILL);
        if (typeof avatar.set_content_fit === 'function' && Gtk.ContentFit && Gtk.ContentFit.CONTAIN !== undefined) {
            avatar.set_content_fit(Gtk.ContentFit.CONTAIN);
        }

        const frame = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            hexpand: false,
            vexpand: false,
            halign: Gtk.Align.START,
            valign: Gtk.Align.START,
        });
        frame.add_css_class('avatar-chip');
        frame.set_size_request(size, size);
        frame.append(avatar);
        return frame;
    }

    makeMedicationAvatarPlaceholder(size = 44) {
        const placeholder = new Gtk.Box();
        placeholder.add_css_class('avatar-chip');
        placeholder.set_size_request(size, size);
        placeholder.set_halign(Gtk.Align.START);
        placeholder.set_valign(Gtk.Align.START);
        return placeholder;
    }

    makeMedicationAvatarFillHeightPlaceholder() {
        const placeholder = new Gtk.AspectFrame({
            ratio: 1,
            obey_child: false,
            xalign: 0.5,
            yalign: 0.5,
            hexpand: false,
            vexpand: true,
            halign: Gtk.Align.START,
            valign: Gtk.Align.FILL,
        });
        placeholder.add_css_class('avatar-chip');
        placeholder.set_child(new Gtk.Box({
            hexpand: true,
            vexpand: true,
            halign: Gtk.Align.FILL,
            valign: Gtk.Align.FILL,
        }));
        return placeholder;
    }

    makeMedicationAvatarFillHeightWidget(med) {
        const avatar = this.makeAvatarPreviewWidget(med, 'front');
        avatar.set_hexpand(true);
        avatar.set_vexpand(true);
        avatar.set_halign(Gtk.Align.FILL);
        avatar.set_valign(Gtk.Align.FILL);
        if (typeof avatar.set_size_request === 'function') {
            avatar.set_size_request(-1, -1);
        }
        if (typeof avatar.set_content_fit === 'function' && Gtk.ContentFit && Gtk.ContentFit.CONTAIN !== undefined) {
            avatar.set_content_fit(Gtk.ContentFit.CONTAIN);
        }

        const frame = new Gtk.AspectFrame({
            ratio: 1,
            obey_child: false,
            xalign: 0.5,
            yalign: 0.5,
            hexpand: false,
            vexpand: true,
            halign: Gtk.Align.START,
            valign: Gtk.Align.FILL,
        });
        frame.add_css_class('avatar-chip');
        frame.set_child(avatar);
        return frame;
    }

    makeMedicationNameWithAvatar(med, nameWidget, size = 44) {
        const wrap = new Gtk.Box({
            orientation: Gtk.Orientation.HORIZONTAL,
            spacing: 10,
            hexpand: true,
            valign: Gtk.Align.START,
        });
        nameWidget.set_valign(Gtk.Align.START);
        wrap.append(this.makeMedicationAvatarWidget(med, size));
        wrap.append(nameWidget);
        return wrap;
    }

    makeAvatarPreviewPanel(med) {
        if (!this.avatarFormShowsTwoSides(med.form)) {
            return this.makeAvatarPreviewWidget(med, 'front');
        }

        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const makeSide = (side, labelText) => {
            const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4 });
            const label = new Gtk.Label({ label: labelText, xalign: 0 });
            label.add_css_class('panel-hint');
            box.append(label);
            box.append(this.makeAvatarPreviewWidget(med, side));
            return box;
        };
        wrap.append(makeSide('front', 'Front'));
        wrap.append(makeSide('back', 'Back'));
        return wrap;
    }

    normalizeDailyMedTabularPayload(payload) {
        const columns = Array.isArray(payload && payload.COLUMNS) ? payload.COLUMNS : [];
        const rows = Array.isArray(payload && payload.DATA) ? payload.DATA : [];
        return rows.map((row) => {
            const entry = {};
            for (let i = 0; i < columns.length; i += 1) {
                entry[`${columns[i] || ''}`.toLowerCase()] = row[i];
            }
            return entry;
        });
    }

    extractDailyMedBrandName(title = '') {
        const text = `${title || ''}`.trim();
        if (!text) {
            return '';
        }
        const withoutManufacturer = text.replace(/\[[^\]]*\]\s*$/, '').trim();
        const beforeParen = withoutManufacturer.split('(')[0].trim();
        return beforeParen || withoutManufacturer;
    }

    buildDailyMedAvatarCandidate(entry, fallbackName = '', splTitle = '') {
        const shapeText = `${entry && (entry.shape_text || entry.splshape) ? (entry.shape_text || entry.splshape) : ''}`.trim().toUpperCase();
        const normalizedShape = Object.prototype.hasOwnProperty.call(SOLID_SHAPE_ASSET_MAP, shapeText) ? shapeText : 'ROUND';
        const colorText = `${entry && (entry.color_text || entry.splcolor) ? (entry.color_text || entry.splcolor) : ''}`.trim().toUpperCase();
        const colorId = FDA_PILL_COLORS[colorText] ? colorText : 'WHITE';
        const palette = this.getAvatarPalette(colorId);
        const ndc = `${entry && (entry.product_code || entry.ndc || entry.code) ? (entry.product_code || entry.ndc || entry.code) : ''}`.trim();
        const titleBrand = this.extractDailyMedBrandName(splTitle);
        const preferredNameFields = [
            'brand_name',
            'proprietary_name',
            'proprietaryname',
            'trade_name',
            'tradename',
            'openfda.brand_name',
            'brand',
            'item_name',
            'name',
            'generic_name',
            'nonproprietary_name',
            'openfda.generic_name',
        ];
        let rawName = '';
        for (const field of preferredNameFields) {
            const value = entry && Object.prototype.hasOwnProperty.call(entry, field) ? entry[field] : '';
            if (Array.isArray(value)) {
                rawName = `${value[0] || ''}`.trim();
            } else {
                rawName = `${value || ''}`.trim();
            }
            if (rawName) {
                break;
            }
        }
        rawName = rawName || titleBrand || fallbackName || 'API match';
        const imprint = `${entry && entry.splimprint ? entry.splimprint : ''}`.trim().slice(0, 24);
        const labelParts = [rawName];
        if (ndc) {
            labelParts.push(`NDC ${ndc}`);
        }
        if (imprint) {
            labelParts.push(`Marking ${imprint}`);
        }
        labelParts.push(normalizedShape);
        labelParts.push(colorId);
        return {
            key: [rawName.toLowerCase(), ndc, imprint, normalizedShape, colorId].join('|'),
            label: labelParts.join('  •  '),
            name: rawName,
            ndc,
            imprint,
            shape: normalizedShape,
            colorId,
            baseColor: palette.baseColor,
            accentColor: palette.accentColor,
            imprintColor: palette.imprintColor,
        };
    }

    scoreDailyMedAvatarCandidate(candidate) {
        if (!candidate) {
            return 0;
        }
        let score = 0;
        if ((candidate.imprint || '').trim()) {
            score += 5;
        }
        if ((candidate.shape || '').trim()) {
            score += 3;
        }
        if ((candidate.colorId || '').trim()) {
            score += 2;
        }
        if ((candidate.ndc || '').trim()) {
            score += 1;
        }
        return score;
    }

    buildRxNormBrandAvatarCandidate(name, seed = null) {
        const brandName = `${name || ''}`.trim();
        if (!brandName) {
            return null;
        }
        const seeded = seed || {};
        const colorId = `${seeded.colorId || ''}`.trim().toUpperCase();
        const palette = colorId && FDA_PILL_COLORS[colorId] ? this.getAvatarPalette(colorId) : null;
        const shape = `${seeded.shape || ''}`.trim().toUpperCase();
        const ndc = `${seeded.ndc || ''}`.trim();
        const imprint = `${seeded.imprint || ''}`.trim().slice(0, 24);
        const labelParts = [brandName];
        if (ndc) {
            labelParts.push(`NDC ${ndc}`);
        }
        if (imprint) {
            labelParts.push(`Marking ${imprint}`);
        }
        if (shape) {
            labelParts.push(shape);
        }
        if (colorId && FDA_PILL_COLORS[colorId]) {
            labelParts.push(colorId);
        }
        return {
            key: ['brand', brandName.toLowerCase(), ndc, imprint, shape, colorId].join('|'),
            label: labelParts.join('  •  '),
            name: brandName,
            ndc,
            imprint,
            shape,
            colorId,
            baseColor: seeded.baseColor || (palette ? palette.baseColor : ''),
            accentColor: seeded.accentColor || (palette ? palette.accentColor : ''),
            imprintColor: seeded.imprintColor || (palette ? palette.imprintColor : ''),
        };
    }

    buildRxNormAvatarCandidate(result, seed = null) {
        if (!result) {
            return null;
        }
        const displayName = `${result.displayName || ''}`.trim();
        if (!displayName) {
            return null;
        }
        const seeded = seed || {};
        const colorId = `${seeded.colorId || ''}`.trim().toUpperCase();
        const palette = colorId && FDA_PILL_COLORS[colorId] ? this.getAvatarPalette(colorId) : null;
        const shape = `${seeded.shape || ''}`.trim().toUpperCase();
        const imprint = `${seeded.imprint || ''}`.trim().slice(0, 24);
        const nameType = `${result.nameType || 'Match'}`.trim();
        const labelParts = [`${nameType}: ${displayName}`];
        if (imprint) {
            labelParts.push(`Marking ${imprint}`);
        }
        if (shape) {
            labelParts.push(shape);
        }
        if (colorId && FDA_PILL_COLORS[colorId]) {
            labelParts.push(colorId);
        }
        return {
            key: ['rxnorm', nameType.toLowerCase(), displayName.toLowerCase(), shape, colorId, imprint].join('|'),
            label: labelParts.join('  •  '),
            name: displayName,
            ndc: '',
            imprint,
            shape,
            colorId,
            baseColor: seeded.baseColor || (palette ? palette.baseColor : ''),
            accentColor: seeded.accentColor || (palette ? palette.accentColor : ''),
            imprintColor: seeded.imprintColor || (palette ? palette.imprintColor : ''),
            nameType,
        };
    }

    fetchDailyMedAvatarCandidatesByName(name, onDone) {
        onDone(null, []);
    }

    fetchRxNormBrandNamesByName(name, onDone) {
        this.lookupMedicationApi(name, (_err, results) => {
            const seen = {};
            const brands = [];
            for (const item of Array.isArray(results) ? results : []) {
                if (`${item && item.nameType ? item.nameType : ''}`.trim().toLowerCase() !== 'brand') {
                    continue;
                }
                const displayName = `${item && item.displayName ? item.displayName : ''}`.trim();
                if (!displayName) {
                    continue;
                }
                const key = displayName.toLowerCase();
                if (seen[key]) {
                    continue;
                }
                seen[key] = true;
                brands.push(displayName);
            }
            onDone(brands);
        });
    }

    fetchRxNormAvatarCandidatesByName(name, seed, onDone) {
        debugAvatarLog('RxNorm avatar fetch start', {
            query: `${name || ''}`.trim(),
            seedName: seed && seed.name ? seed.name : '',
            seedShape: seed && seed.shape ? seed.shape : '',
        });
        this.lookupMedicationAvatarApi(name, (_err, results) => {
            const seen = {};
            const candidates = [];
            for (const result of Array.isArray(results) ? results : []) {
                const candidate = this.buildRxNormAvatarCandidate(result, seed);
                if (!candidate || seen[candidate.key]) {
                    continue;
                }
                seen[candidate.key] = true;
                candidates.push(candidate);
            }
            debugAvatarLog('RxNorm avatar fetch finish', {
                query: `${name || ''}`.trim(),
                count: candidates.length,
                labels: candidates.slice(0, 8).map((item) => item.label || item.name || ''),
            });
            onDone(candidates);
        });
    }

    lookupMedicationAvatarApi(query, onDone, triedApproximate = false) {
        const trimmed = `${query || ''}`.trim();
        if (!trimmed) {
            onDone(null, []);
            return;
        }
        const cacheKey = `${triedApproximate ? 'approx:' : 'direct:'}${trimmed.toLowerCase()}`;
        if (Array.isArray(this.avatarRxNormLookupCache[cacheKey])) {
            debugAvatarLog('lookupMedicationAvatarApi cache hit', {
                query: trimmed,
                triedApproximate,
                resultCount: this.avatarRxNormLookupCache[cacheKey].length,
            });
            onDone(null, this.avatarRxNormLookupCache[cacheKey]);
            return;
        }
        if (this.avatarRxNormLookupInflight[cacheKey]) {
            debugAvatarLog('lookupMedicationAvatarApi joined inflight', { query: trimmed, triedApproximate });
            this.avatarRxNormLookupInflight[cacheKey].push(onDone);
            return;
        }
        this.avatarRxNormLookupInflight[cacheKey] = [onDone];
        debugAvatarLog('lookupMedicationAvatarApi start', { query: trimmed, triedApproximate });

        const finishLookup = (err, results) => {
            const listeners = this.avatarRxNormLookupInflight[cacheKey] || [];
            delete this.avatarRxNormLookupInflight[cacheKey];
            if (!err && Array.isArray(results)) {
                this.avatarRxNormLookupCache[cacheKey] = results;
            }
            for (const listener of listeners) {
                listener(err, results);
            }
        };

        const url = `https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${encodeURIComponent(trimmed)}&search=2`;
        this.requestJson(
            url,
            (payload) => {
                const ids = (((payload || {}).idGroup || {}).rxnormId || []).slice(0, 8);
                if (ids.length === 0) {
                    if (!triedApproximate) {
                        this.fetchApproximateRxNormTerm(trimmed, (approx) => {
                            const a = `${approx || ''}`.trim();
                            if (!a || a.toLowerCase() === trimmed.toLowerCase()) {
                                debugAvatarLog('lookupMedicationAvatarApi finish', { query: trimmed, resultCount: 0, reason: 'no-rxcui-no-approx' });
                                finishLookup(null, []);
                                return;
                            }
                            debugAvatarLog('lookupMedicationAvatarApi retry-approximate', { query: trimmed, approximate: a });
                            const listeners = this.avatarRxNormLookupInflight[cacheKey] || [];
                            delete this.avatarRxNormLookupInflight[cacheKey];
                            this.lookupMedicationAvatarApi(a, (retryErr, retryResults) => {
                                if (!retryErr && Array.isArray(retryResults)) {
                                    this.avatarRxNormLookupCache[cacheKey] = retryResults;
                                }
                                for (const listener of listeners) {
                                    listener(retryErr, retryResults);
                                }
                            }, true);
                        });
                        return;
                    }
                    debugAvatarLog('lookupMedicationAvatarApi finish', { query: trimmed, resultCount: 0, reason: 'no-rxcui' });
                    finishLookup(null, []);
                    return;
                }

                const results = [];
                let pending = ids.length;
                const finishGroup = (entries) => {
                    if (Array.isArray(entries) && entries.length > 0) {
                        results.push(...entries);
                    }
                    pending -= 1;
                    if (pending === 0) {
                        results.sort((a, b) => `${a.nameType || ''}:${a.displayName || ''}`.localeCompare(`${b.nameType || ''}:${b.displayName || ''}`));
                        debugAvatarLog('lookupMedicationAvatarApi finish', {
                            query: trimmed,
                            resultCount: results.length,
                            labels: results.slice(0, 10).map((item) => `${item.nameType}: ${item.displayName}`),
                        });
                        finishLookup(null, results);
                    }
                };

                for (const rxcui of ids) {
                    debugAvatarLog('lookupMedicationAvatarApi rxcui', { query: trimmed, rxcui });
                    const propUrl = `https://rxnav.nlm.nih.gov/REST/rxcui/${encodeURIComponent(rxcui)}/properties.json`;
                    this.requestJson(
                        propUrl,
                        (propPayload) => {
                            const props = (propPayload || {}).properties;
                            if (!props || !props.name) {
                                debugAvatarLog('lookupMedicationAvatarApi missing-properties', { query: trimmed, rxcui });
                                finishGroup([]);
                                return;
                            }

                            const baseName = props.name;
                            debugAvatarLog('lookupMedicationAvatarApi properties', { query: trimmed, rxcui, baseName });
                            this.fetchRxNormNameDosageOptions(rxcui, baseName, (nameOptions) => {
                                const compact = (Array.isArray(nameOptions) ? nameOptions : []).map((item) => ({
                                    rxcui: item.rxcui,
                                    nameType: item.nameType,
                                    displayName: item.displayName,
                                    dosageOptions: item.dosageOptions,
                                    modifierOptions: item.modifierOptions,
                                    formOptions: item.formOptions,
                                }));
                                debugAvatarLog('lookupMedicationAvatarApi name-options', {
                                    query: trimmed,
                                    rxcui,
                                    count: compact.length,
                                    labels: compact.slice(0, 10).map((item) => `${item.nameType}: ${item.displayName}`),
                                });
                                finishGroup(compact);
                            });
                        },
                        () => {
                            debugAvatarLog('lookupMedicationAvatarApi properties-error', { query: trimmed, rxcui });
                            finishGroup([]);
                        }
                    );
                }
            },
            (err) => {
                debugAvatarLog('lookupMedicationAvatarApi error', { query: trimmed, error: `${err || 'Lookup failed'}` });
                finishLookup(err || 'Lookup failed', []);
            }
        );
    }

    fetchAvatarCandidatesByName(name, onDone) {
        const query = `${name || ''}`.trim();
        if (!query) {
            onDone(null, []);
            return;
        }
        const cacheKey = query.toLowerCase();
        if (Array.isArray(this.avatarLookupCache[cacheKey])) {
            debugAvatarLog('Avatar cache hit', {
                query,
                count: this.avatarLookupCache[cacheKey].length,
                labels: this.avatarLookupCache[cacheKey].slice(0, 10).map((item) => item.label || item.name || ''),
            });
            onDone(null, this.avatarLookupCache[cacheKey]);
            return;
        }
        if (this.avatarLookupInflight[cacheKey]) {
            debugAvatarLog('Avatar request joined inflight', { query });
            this.avatarLookupInflight[cacheKey].push(onDone);
            return;
        }
        this.avatarLookupInflight[cacheKey] = [onDone];
        const queryVariants = this.buildAvatarLookupQueries(query);
        debugAvatarLog('Avatar fetch start', { query, queryVariants });

        const aggregate = [];
        const seen = {};
        const mergeCandidates = (candidates, prioritizeBrands = false) => {
            const front = [];
            const back = [];
            for (const candidate of Array.isArray(candidates) ? candidates : []) {
                if (!candidate || seen[candidate.key]) {
                    continue;
                }
                seen[candidate.key] = true;
                if (prioritizeBrands && `${candidate.nameType || ''}`.trim().toLowerCase() === 'brand') {
                    front.push(candidate);
                } else {
                    back.push(candidate);
                }
            }
            aggregate.unshift(...front.reverse());
            aggregate.push(...back);
        };

        const runVariant = (index) => {
            if (index >= queryVariants.length) {
                this.avatarLookupCache[cacheKey] = aggregate;
                const listeners = this.avatarLookupInflight[cacheKey] || [];
                delete this.avatarLookupInflight[cacheKey];
                debugAvatarLog('Avatar fetch finish', {
                    query,
                    queryVariants,
                    count: aggregate.length,
                    labels: aggregate.slice(0, 12).map((item) => item.label || item.name || ''),
                });
                for (const listener of listeners) {
                    listener(null, aggregate);
                }
                return;
            }

            const variant = queryVariants[index];
            this.fetchRxNormAvatarCandidatesByName(variant, null, (candidates) => {
                mergeCandidates(candidates, true);
                debugAvatarLog('Avatar variant finish', {
                    query,
                    variant,
                    rxNormCount: Array.isArray(candidates) ? candidates.length : 0,
                    aggregateCount: aggregate.length,
                });
                runVariant(index + 1);
            });
        };

        runVariant(0);
    }

    fetchAvatarCandidatesFastByName(name, onDone) {
        const query = `${name || ''}`.trim();
        if (!query) {
            onDone([]);
            return;
        }

        const queryVariants = this.buildAvatarLookupQueries(query);
        const aggregate = [];
        const seen = {};
        const mergeCandidates = (candidates) => {
            const front = [];
            const back = [];
            for (const candidate of Array.isArray(candidates) ? candidates : []) {
                if (!candidate || seen[candidate.key]) {
                    continue;
                }
                seen[candidate.key] = true;
                if (`${candidate.nameType || ''}`.trim().toLowerCase() === 'brand') {
                    front.push(candidate);
                } else {
                    back.push(candidate);
                }
            }
            aggregate.unshift(...front.reverse());
            aggregate.push(...back);
        };

        const runVariant = (index) => {
            if (index >= queryVariants.length) {
                debugAvatarLog('Fast avatar fetch finish', {
                    query,
                    queryVariants,
                    count: aggregate.length,
                    labels: aggregate.slice(0, 10).map((item) => item.label || item.name || ''),
                });
                onDone(aggregate);
                return;
            }

            const variant = queryVariants[index];
            this.fetchRxNormAvatarCandidatesByName(variant, null, (candidates) => {
                mergeCandidates(candidates);
                debugAvatarLog('Fast avatar variant finish', {
                    query,
                    variant,
                    rxNormCount: Array.isArray(candidates) ? candidates.length : 0,
                    aggregateCount: aggregate.length,
                });
                runVariant(index + 1);
            });
        };

        debugAvatarLog('Fast avatar fetch start', { query, queryVariants });
        runVariant(0);
    }

    fetchDailyMedAvatarDefaultsByName(name, onDone) {
        this.fetchAvatarCandidatesByName(name, (err, candidates) => {
            const resolved = this.resolveAvatarSelectionDefaults('', Array.isArray(candidates) ? candidates : []);
            onDone(err, resolved);
        });
    }

    candidateHasAvatarVisualData(candidate) {
        if (!candidate) {
            return false;
        }
        return !!(
            `${candidate.shape || ''}`.trim()
            || `${candidate.colorId || ''}`.trim()
            || `${candidate.imprint || ''}`.trim()
            || `${candidate.ndc || ''}`.trim()
        );
    }

    resolveAvatarSelectionDefaults(selectedId, candidates) {
        const options = Array.isArray(candidates) ? candidates.filter((candidate) => !!candidate) : [];
        if (options.length === 0) {
            return null;
        }

        const chosen = selectedId
            ? (options.find((candidate) => `${candidate.key || ''}`.trim() === `${selectedId || ''}`.trim()) || null)
            : null;
        const visualCandidates = options.filter((candidate) => this.candidateHasAvatarVisualData(candidate));
        const selectedName = `${chosen && chosen.name ? chosen.name : ''}`.trim().toLowerCase();
        let visualMatch = null;

        if (chosen && this.candidateHasAvatarVisualData(chosen)) {
            visualMatch = chosen;
        } else if (selectedName) {
            visualMatch = visualCandidates.find((candidate) => `${candidate.name || ''}`.trim().toLowerCase() === selectedName)
                || visualCandidates.find((candidate) => {
                    const candidateName = `${candidate.name || ''}`.trim().toLowerCase();
                    return candidateName && (candidateName.includes(selectedName) || selectedName.includes(candidateName));
                })
                || null;
        }

        if (!visualMatch) {
            visualMatch = visualCandidates[0] || chosen || options[0] || null;
        }
        if (!visualMatch) {
            return null;
        }

        const base = chosen || visualMatch;
        return {
            ...visualMatch,
            key: `${base.key || visualMatch.key || ''}`.trim(),
            label: `${base.label || visualMatch.label || visualMatch.name || ''}`.trim(),
            name: `${base.name || visualMatch.name || ''}`.trim(),
            ndc: `${visualMatch.ndc || ''}`.trim(),
            imprint: `${visualMatch.imprint || ''}`.trim(),
            shape: `${visualMatch.shape || ''}`.trim(),
            colorId: `${visualMatch.colorId || ''}`.trim(),
            baseColor: `${visualMatch.baseColor || ''}`.trim(),
            accentColor: `${visualMatch.accentColor || ''}`.trim(),
            imprintColor: `${visualMatch.imprintColor || ''}`.trim(),
        };
    }

    getDefaultApiAvatarShapeForMedication(med) {
        if (!med) {
            return 'ROUND';
        }
        if (this.solidFormsUseShapeCatalog(med.form)) {
            const form = this.normalizeFormLabel(med.form);
            if (form === 'Capsule') {
                return 'CAPSULE';
            }
            return 'ROUND';
        }
        return '';
    }

    getApiFallbackAvatarDefaults(med, defaults = null) {
        const fallbackShape = this.getDefaultApiAvatarShapeForMedication(med);
        const fallbackColorId = 'WHITE';
        const fallbackPalette = this.getAvatarPalette(fallbackColorId);
        return {
            shape: `${defaults && defaults.shape ? defaults.shape : ''}`.trim().toUpperCase() || fallbackShape,
            colorId: `${defaults && defaults.colorId ? defaults.colorId : ''}`.trim().toUpperCase() || fallbackColorId,
            baseColor: `${defaults && defaults.baseColor ? defaults.baseColor : ''}`.trim() || fallbackPalette.baseColor,
            accentColor: `${defaults && defaults.accentColor ? defaults.accentColor : ''}`.trim() || fallbackPalette.accentColor,
            imprintColor: `${defaults && defaults.imprintColor ? defaults.imprintColor : ''}`.trim() || fallbackPalette.imprintColor,
        };
    }

    mergeAvatarCandidateWithVisuals(baseCandidate, visualCandidate) {
        if (!baseCandidate) {
            return null;
        }
        if (!visualCandidate) {
            return baseCandidate;
        }
        return {
            ...baseCandidate,
            ndc: `${visualCandidate.ndc || ''}`.trim(),
            imprint: `${visualCandidate.imprint || ''}`.trim(),
            shape: `${visualCandidate.shape || ''}`.trim(),
            colorId: `${visualCandidate.colorId || ''}`.trim(),
            baseColor: `${visualCandidate.baseColor || ''}`.trim(),
            accentColor: `${visualCandidate.accentColor || ''}`.trim(),
            imprintColor: `${visualCandidate.imprintColor || ''}`.trim(),
        };
    }

    hydrateAvatarCandidateVisuals(med, candidate, onDone) {
        if (!candidate) {
            onDone(null);
            return;
        }
        onDone(candidate);
    }

    applyAvatarDefaultsToMedication(med, defaults) {
        if (!med || !defaults) {
            return;
        }
        const appearance = this.ensureMedicationAppearance(med);
        const resolvedVisuals = this.getApiFallbackAvatarDefaults(med, defaults);
        appearance.shape = resolvedVisuals.shape || appearance.shape;
        appearance.colorId = resolvedVisuals.colorId || appearance.colorId;
        appearance.baseColor = resolvedVisuals.baseColor || appearance.baseColor;
        appearance.accentColor = resolvedVisuals.accentColor || appearance.accentColor;
        appearance.imprintColor = resolvedVisuals.imprintColor || appearance.imprintColor;
        if (defaults.imprint) {
            appearance.imprintFront = `${defaults.imprint}`.trim().slice(0, 24);
            appearance.imprint = appearance.imprintFront;
        } else {
            appearance.imprintFront = '';
            appearance.imprint = '';
        }
        appearance.sourceMode = 'api';
        appearance.selectedSourceKey = `${defaults.key || ''}`.trim();
        appearance.sourceLabel = `${defaults.label || defaults.name || ''}`.trim();
        appearance.sourceNdc = `${defaults.ndc || ''}`.trim();
        appearance.template = this.resolveAvatarTemplateFilenameWithAppearance(med, appearance);
        appearance.apiAutofillAttempted = true;
        avatarLog('selection', 'Avatar source applied', {
            medication: med.name || '',
            selectedSourceKey: appearance.selectedSourceKey || '',
            sourceLabel: appearance.sourceLabel || '',
            shape: appearance.shape || '',
            colorId: appearance.colorId || '',
            imprintFront: appearance.imprintFront || '',
            sourceNdc: appearance.sourceNdc || '',
        });
    }

    applyAvatarPaletteToMedication(med, colorId) {
        if (!med) {
            return;
        }
        const appearance = this.ensureMedicationAppearance(med);
        const palette = this.getAvatarPalette(colorId);
        appearance.colorId = palette.id;
        appearance.baseColor = palette.baseColor;
        appearance.accentColor = palette.accentColor;
        appearance.imprintColor = palette.imprintColor;
    }

    markAvatarAppearanceManual(med) {
        if (!med) {
            return;
        }
        const appearance = this.ensureMedicationAppearance(med);
        appearance.sourceMode = 'manual';
        appearance.selectedSourceKey = '';
        appearance.sourceLabel = '';
        appearance.sourceNdc = '';
        avatarLog('selection', 'Avatar source reset to manual', {
            medication: med.name || '',
        });
    }

    pumpAvatarRequestQueue() {
        while (this.avatarRequestActiveCount < this.avatarRequestConcurrency && this.avatarRequestQueue.length > 0) {
            const task = this.avatarRequestQueue.shift();
            if (!task) {
                break;
            }
            delete this.avatarRequestQueued[task.cacheKey];
            this.avatarRequestActiveCount += 1;
            debugAvatarLog('Avatar request dequeued', {
                query: task.query,
                active: this.avatarRequestActiveCount,
                queued: this.avatarRequestQueue.length,
            });
            task.run(() => {
                this.avatarRequestActiveCount = Math.max(0, this.avatarRequestActiveCount - 1);
                debugAvatarLog('Avatar request completed', {
                    query: task.query,
                    active: this.avatarRequestActiveCount,
                    queued: this.avatarRequestQueue.length,
                });
                this.pumpAvatarRequestQueue();
            });
        }
    }

    enqueueAvatarCandidateRequest(query, cacheKey, run) {
        if (this.avatarRequestQueued[cacheKey]) {
            debugAvatarLog('Avatar request already queued', { query });
            return;
        }
        this.avatarRequestQueued[cacheKey] = true;
        this.avatarRequestQueue.push({ query, cacheKey, run });
        debugAvatarLog('Avatar request queued', {
            query,
            active: this.avatarRequestActiveCount,
            queued: this.avatarRequestQueue.length,
        });
        this.pumpAvatarRequestQueue();
    }

    requestAvatarCandidatesForMedication(med, forceRefresh = false) {
        if (!med) {
            return;
        }
        const query = `${med.name || ''}`.trim();
        if (!query) {
            return;
        }
        const cacheKey = query.toLowerCase();
        if (forceRefresh) {
            delete this.avatarLookupCache[cacheKey];
            delete this.avatarLookupInflight[cacheKey];
            this.avatarRequestQueue = this.avatarRequestQueue.filter((item) => item.cacheKey !== cacheKey);
            delete this.avatarRequestQueued[cacheKey];
            debugAvatarLog('Avatar cache cleared', { query, forceRefresh: true });
        }
        if (Array.isArray(this.avatarLookupCache[cacheKey]) || this.avatarLookupInflight[cacheKey]) {
            debugAvatarLog('Avatar cache hit or inflight', {
                query,
                cached: Array.isArray(this.avatarLookupCache[cacheKey]),
                inflight: !!this.avatarLookupInflight[cacheKey],
                count: Array.isArray(this.avatarLookupCache[cacheKey]) ? this.avatarLookupCache[cacheKey].length : 0,
            });
            return;
        }
        this.enqueueAvatarCandidateRequest(query, cacheKey, (done) => {
            this.fetchAvatarCandidatesFastByName(query, (candidates) => {
                if (!this.avatarLookupInflight[cacheKey]) {
                    return;
                }
                if (Array.isArray(candidates) && candidates.length > 0) {
                    this.avatarLookupCache[cacheKey] = candidates;
                    debugAvatarLog('Medication avatar fast candidates stored', {
                        query,
                        count: candidates.length,
                        labels: candidates.slice(0, 10).map((item) => item.label || item.name || ''),
                    });
                    this.markSetupAvatarListStale(`fast-candidates:${query}`);
                }
            });
            this.fetchAvatarCandidatesByName(query, (err, candidates) => {
                if (!err && Array.isArray(candidates)) {
                    this.avatarLookupCache[cacheKey] = candidates;
                    if (this.cacheAvatarCandidatesForMedication(med, candidates)) {
                        this.persistData();
                    }
                }
                debugAvatarLog('Medication avatar candidates stored', {
                    query,
                    error: err ? `${err}` : '',
                    count: Array.isArray(candidates) ? candidates.length : 0,
                });
                this.markSetupAvatarListStale(`candidates:${query}`);
                done();
            });
        });
    }

    requestAvatarAutofillIfNeeded(med, forceRefresh = false) {
        if (!med) {
            return;
        }
        const appearance = this.ensureMedicationAppearance(med);
        if (appearance.sourceMode === 'manual' && !forceRefresh) {
            return;
        }
        if ((appearance.apiAutofillAttempted && !forceRefresh)
            || this.getAvatarImprintForSide(med, 'front')
            || this.getAvatarImprintForSide(med, 'back')
            || !(med.name || '').trim()) {
            return;
        }
        appearance.apiAutofillAttempted = true;
        if (forceRefresh) {
            const cacheKey = `${med.name || ''}`.trim().toLowerCase();
            delete this.avatarLookupCache[cacheKey];
        }
        this.fetchAvatarCandidatesByName(med.name, (_err, candidates) => {
            const live = this.medications.find((candidate) => candidate.id === med.id);
            if (!live) {
                return;
            }
            const defaults = this.resolveAvatarSelectionDefaults('', Array.isArray(candidates) ? candidates : []);
            if (defaults) {
                this.applyAvatarDefaultsToMedication(live, defaults);
                this.persistData();
            }
            this.markSetupAvatarListStale(`autofill:${med.name || ''}`);
        });
    }

    markSetupAvatarListStale(reason = '') {
        this.setupAvatarListNeedsManualRefresh = true;
        debugAvatarLog('Setup avatar list marked stale', { reason });
    }

    queueSetupAvatarListRefresh(reason = '') {
        if (this.setupAvatarSourceDropdownOpenMedId) {
            this.setupAvatarListRefreshDeferred = true;
            debugAvatarLog('Setup avatar list refresh deferred', {
                reason,
                medicationId: this.setupAvatarSourceDropdownOpenMedId,
            });
            return;
        }
        this.setupAvatarListRefreshDeferred = false;
        this.refreshSetupAvatarList();
    }

    flushDeferredSetupAvatarListRefresh() {
        if (!this.setupAvatarListRefreshDeferred || this.setupAvatarSourceDropdownOpenMedId) {
            return;
        }
        this.setupAvatarListRefreshDeferred = false;
        debugAvatarLog('Setup avatar list refresh flushed', {});
        this.refreshSetupAvatarList();
    }

    loadCss() {
        const provider = new Gtk.CssProvider();
        try {
            provider.load_from_path(GLib.build_filenamev([GLib.get_current_dir(), 'styles.css']));
        } catch (err) {
            print(`Failed loading CSS: ${err.message}`);
        }

        Gtk.StyleContext.add_provider_for_display(
            Gdk.Display.get_default(),
            provider,
            Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION
        );
    }

    resolveMedicationNamesFilePath() {
        const cwd = GLib.get_current_dir();
        const candidates = [
            GLib.build_filenamev([cwd, 'medication_names.txt']),
            GLib.build_filenamev([cwd, 'scripts', 'medication_names.txt']),
        ];

        try {
            const invocationPath = System.programInvocationName || '';
            const binDir = invocationPath ? GLib.path_get_dirname(invocationPath) : '';
            if (binDir) {
                candidates.push(GLib.build_filenamev([binDir, '..', 'share', APP_STORAGE_DIR, 'medication_names.txt']));
                candidates.push(GLib.build_filenamev([binDir, '..', 'share', LEGACY_APP_STORAGE_DIR, 'medication_names.txt']));
            }
        } catch (_err) {
            // Ignore and continue with remaining path candidates.
        }

        const systemDataDirs = GLib.get_system_data_dirs() || [];
        for (const dir of systemDataDirs) {
            candidates.push(GLib.build_filenamev([dir, APP_STORAGE_DIR, 'medication_names.txt']));
            candidates.push(GLib.build_filenamev([dir, LEGACY_APP_STORAGE_DIR, 'medication_names.txt']));
        }
        candidates.push(GLib.build_filenamev([GLib.get_user_data_dir(), APP_STORAGE_DIR, 'medication_names.txt']));
        candidates.push(GLib.build_filenamev([GLib.get_user_data_dir(), LEGACY_APP_STORAGE_DIR, 'medication_names.txt']));

        for (const path of candidates) {
            try {
                const file = Gio.File.new_for_path(path);
                if (file.query_exists(null)) {
                    return path;
                }
            } catch (_err) {
                // Ignore invalid candidate path and continue.
            }
        }

        // Fallback so callers still have a deterministic path.
        return candidates[0];
    }

    resolveTrayHelperPath() {
        const cwd = GLib.get_current_dir();
        const candidates = [
            GLib.build_filenamev([cwd, 'tray-indicator.js']),
        ];

        try {
            const invocationPath = System.programInvocationName || '';
            const binDir = invocationPath ? GLib.path_get_dirname(invocationPath) : '';
            if (binDir) {
                candidates.push(GLib.build_filenamev([binDir, '..', 'share', APP_STORAGE_DIR, 'tray-indicator.js']));
                candidates.push(GLib.build_filenamev([binDir, '..', 'share', LEGACY_APP_STORAGE_DIR, 'tray-indicator.js']));
            }
        } catch (_err) {
            // Ignore and continue.
        }

        const systemDataDirs = GLib.get_system_data_dirs() || [];
        for (const dir of systemDataDirs) {
            candidates.push(GLib.build_filenamev([dir, APP_STORAGE_DIR, 'tray-indicator.js']));
            candidates.push(GLib.build_filenamev([dir, LEGACY_APP_STORAGE_DIR, 'tray-indicator.js']));
        }
        candidates.push(GLib.build_filenamev([GLib.get_user_data_dir(), APP_STORAGE_DIR, 'tray-indicator.js']));
        candidates.push(GLib.build_filenamev([GLib.get_user_data_dir(), LEGACY_APP_STORAGE_DIR, 'tray-indicator.js']));

        for (const path of candidates) {
            try {
                const file = Gio.File.new_for_path(path);
                if (file.query_exists(null)) {
                    return path;
                }
            } catch (_err) {
                // Ignore invalid candidate.
            }
        }
        return candidates[0];
    }

    startTrayHelper() {
        if (this.trayHelperProcess) {
            return;
        }
        const gjsPath = GLib.find_program_in_path('gjs');
        if (!gjsPath) {
            return;
        }
        const trayPath = this.resolveTrayHelperPath();
        const trayFile = Gio.File.new_for_path(trayPath);
        if (!trayFile.query_exists(null)) {
            return;
        }

        const appScriptPath = GLib.build_filenamev([GLib.get_current_dir(), 'app.js']);
        try {
            this.trayHelperProcess = Gio.Subprocess.new(
                [gjsPath, trayPath, APP_ID, appScriptPath, '0'],
                Gio.SubprocessFlags.NONE
            );
        } catch (err) {
            print(`Failed starting tray helper: ${err.message}`);
            this.trayHelperProcess = null;
        }
    }

    setUniformControlHeight(widget, height = 40) {
        if (!widget) {
            return;
        }
        widget.set_size_request(-1, height);
        widget.set_valign(Gtk.Align.CENTER);
    }

    buildForcedFormOptions(formOptions, displayName) {
        const normalized = [...new Set((formOptions || [])
            .map((form) => this.normalizeFormLabel(form))
            .filter((form) => !!form))];

        const signalText = `${displayName || ''} ${(formOptions || []).join(' ')}`.toLowerCase();
        if (/\b(odt|orally[-\s]*disintegrating|orodispersible|disintegrating)\b/.test(signalText) && !normalized.includes('ODT')) {
            normalized.push('ODT');
        }
        if (/\bfilm\b/.test(signalText) && !normalized.includes('Film')) {
            normalized.push('Film');
        }
        if (/\b(suppositor(y|ies)|rectal)\b/.test(signalText) && !normalized.includes('Suppository')) {
            normalized.push('Suppository');
        }

        if (normalized.length === 0) {
            normalized.push('Unspecified');
        }
        return normalized;
    }

    requestJson(url, onSuccess, onError, attempt = 0, usedFallback = false) {
        if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
            debugAvatarLog('HTTP request start', { url, attempt, usedFallback });
        }
        const message = Soup.Message.new('GET', url);
        message.request_headers.append('Accept', 'application/json');
        this.httpSession.send_and_read_async(message, GLib.PRIORITY_DEFAULT, null, (_session, result) => {
            try {
                const bytes = this.httpSession.send_and_read_finish(result);
                const statusCode = message.get_status();
                const text = this.gbytesToString(bytes);

                if (statusCode < 200 || statusCode >= 300) {
                    if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                        debugAvatarLog('HTTP request error', { url, statusCode, attempt, usedFallback });
                    }
                    onError(`HTTP ${statusCode}`);
                    return;
                }

                try {
                    if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                        debugAvatarLog('HTTP request success', { url, statusCode, bytes: text.length, attempt, usedFallback });
                    }
                    onSuccess(JSON.parse(text));
                } catch (_parseErr) {
                    if (!usedFallback) {
                        runtimeLog('http', 'Soup JSON parse failed; using curl fallback', { url, attempt });
                        if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                            debugAvatarLog('HTTP parse failed, trying curl fallback', { url, attempt });
                        }
                        this.requestJsonViaCurl(url, onSuccess, onError);
                        return;
                    }
                    const preview = (text || '').slice(0, 180).replace(/\s+/g, ' ').trim();
                    if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                        debugAvatarLog('HTTP parse error', { url, preview, attempt, usedFallback });
                    }
                    onError(`Could not parse HTTP response${preview ? `: ${preview}` : ''}`);
                }
            } catch (err) {
                // Some environments intermittently fail Soup parses on first attempt.
                if (attempt === 0) {
                    if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                        debugAvatarLog('HTTP request exception, retrying', { url, error: err.message, attempt, usedFallback });
                    }
                    this.requestJson(url, onSuccess, onError, 1, usedFallback);
                    return;
                }
                if (!usedFallback) {
                    runtimeLog('http', 'Soup request failed; using curl fallback', { url, attempt, error: err.message });
                    if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                        debugAvatarLog('HTTP request exception, trying curl fallback', { url, error: err.message, attempt });
                    }
                    this.requestJsonViaCurl(url, onSuccess, onError);
                    return;
                }
                if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                    debugAvatarLog('HTTP request failed', { url, error: err.message, attempt, usedFallback });
                }
                onError(err.message);
            }
        });
    }

    gbytesToString(gbytes) {
        try {
            return ByteArray.toString(ByteArray.fromGBytes(gbytes));
        } catch (_err1) {
            try {
                return ByteArray.toString(gbytes.toArray());
            } catch (_err2) {
                try {
                    return ByteArray.toString(gbytes.get_data());
                } catch (_err3) {
                    return '';
                }
            }
        }
    }

    requestJsonViaCurl(url, onSuccess, onError) {
        const curlPath = GLib.find_program_in_path('curl');
        if (!curlPath) {
            runtimeLog('http', 'curl fallback unavailable', { url });
            if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                debugAvatarLog('curl fallback unavailable', { url });
            }
            onError('Could not parse HTTP response');
            return;
        }
        runtimeLog('http', 'Running curl fallback request', { url, curlPath });

        let proc;
        try {
            proc = Gio.Subprocess.new(
                [curlPath, '-fsSL', '--max-time', '20', url],
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
        } catch (_spawnErr) {
            runtimeLog('http', 'curl fallback spawn failed', { url });
            if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                debugAvatarLog('curl fallback spawn failed', { url });
            }
            onError('Could not parse HTTP response');
            return;
        }

        proc.communicate_utf8_async(null, null, (p, result) => {
            try {
                const [, stdout, stderr] = p.communicate_utf8_finish(result);
                const text = (stdout || '').trim();
                if (!text) {
                    const errText = (stderr || '').trim();
                    runtimeLog('http', 'curl fallback failed', { url, error: errText });
                    if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                        debugAvatarLog('curl fallback failed', { url, error: errText });
                    }
                    onError(errText ? `HTTP fallback failed: ${errText}` : 'Could not parse HTTP response');
                    return;
                }
                runtimeLog('http', 'curl fallback succeeded', { url, bytes: text.length });
                if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                    debugAvatarLog('curl fallback success', { url, bytes: text.length });
                }
                onSuccess(JSON.parse(text));
            } catch (_err) {
                runtimeLog('http', 'curl fallback parse failed', { url });
                if (/rxnav\.nlm\.nih\.gov|dailymed\.nlm\.nih\.gov/i.test(url)) {
                    debugAvatarLog('curl fallback parse failed', { url });
                }
                onError('Could not parse HTTP response');
            }
        });
    }

    sqliteEscape(value) {
        return `${value || ''}`.replace(/'/g, "''");
    }

    normalizePredictionName(name) {
        let text = `${name || ''}`.trim();
        if (!text) {
            return '';
        }

        text = text.toLowerCase();
        text = text.replace(/^\s*[a-z]{1,4}\s+rating\b[\s:-]*/i, ' ');
        text = text.replace(/^\s*rating\b[\s:-]*/i, ' ');

        // Remove common dosage/strength fragments (e.g., "500 mg", "1 ml", "10 mg/5 ml").
        text = text.replace(/\b\d+(\.\d+)?\s*(mg|mcg|ug|g|kg|ml|l|iu|units?|meq|mmol|%)\b/gi, ' ');
        text = text.replace(/\b\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?\s*(mg|mcg|ug|g|kg|ml|l|iu|units?|meq|mmol|%)\b/gi, ' ');
        text = text.replace(/\b\d+(\.\d+)?\s*(hr|hour|hours)\b/gi, ' ');

        // Remove release/profile variants and dosage-form terms so variants collapse.
        text = text.replace(/\b(extended|immediate|delayed|sustained|controlled|prolonged|long|short)\s*(release|acting)?\b/gi, ' ');
        text = text.replace(/\b(er|xr|xl|sr|cr|dr|ir|ec|odt)\b/gi, ' ');
        text = text.replace(/\b(prefilled|syringe|autoinjector|auto-injector|injector|pen|pen-injector|tablet|tablets|capsule|capsules|caplet|caplets|chewable|odt|orally disintegrating|orodispersible|disintegrating|film|films|solution|solutions|suspension|suspensions|syrup|syrups|injection|injections|injectable|injectables|cream|creams|ointment|ointments|gel|gels|patch|patches|spray|sprays|drops?|suppository|suppositories|rectal|powder|powders|kit|kits|pack|packs|transdermal|system)\b/gi, ' ');

        // Collapse combo/descriptor tails and keep the lead medication phrase.
        text = text.split(/[\/+;,]/)[0] || text;
        text = text.replace(/\[[^\]]*\]/g, ' ');
        text = text.replace(/\([^)]*\)/g, ' ');

        // Remove common salt/ester/counterion suffixes to keep base ingredient.
        const removableSuffixes = new Set([
            'base', 'freebase', 'palmitate', 'hydrochloride', 'hydrobromide', 'hydroiodide', 'hcl', 'hbr', 'hfa',
            'sodium', 'potassium', 'calcium', 'magnesium', 'zinc', 'acetate', 'tartrate', 'phosphate', 'diphosphate',
            'nitrate', 'maleate', 'mesylate', 'besylate', 'tosylate', 'fumarate', 'succinate', 'citrate', 'carbonate',
            'bitartrate', 'lactate', 'gluconate', 'chloride', 'bromide', 'iodide', 'oxalate', 'sulfate', 'bisulfate',
            'sulphate', 'napsylate', 'pamoate', 'stearate', 'oleate', 'mandelate', 'benzoate', 'propionate',
            'dihydrate', 'monohydrate', 'trihydrate', 'tetrahydrate', 'hemihydrate', 'sesquihydrate', 'anhydrous',
            'monobasic', 'dibasic',
        ]);
        const removableSuffixPhrases = [
            'free base',
            'hydrochloride base',
            'hydrobromide base',
            'sodium salt',
            'potassium salt',
            'calcium salt',
            'magnesium salt',
            'zinc salt',
            'transdermal system',
        ];
        const removableTailTokens = new Set([
            'release', 'extended', 'immediate', 'delayed', 'controlled', 'sustained', 'modified',
            'long', 'short', 'acting', 'er', 'xr', 'xl', 'sr', 'cr', 'dr', 'ir', 'ec', 'la', 'sa',
            'cd', 'od', 'qd', 'bid', 'tid', 'qid', 'once', 'daily', 'transdermal', 'system',
        ]);
        let parts = text.split(/\s+/).filter(Boolean);
        // Remove trailing salt+release chains like "hydrochloride-release", "hydrochloride cd", etc.
        parts = parts.map((part) => part.replace(/[-_/]+/g, ' ')).join(' ').split(/\s+/).filter(Boolean);

        // Supplements/vitamins often require the salt/counterion in the actual display name
        // (e.g., "magnesium citrate", "calcium carbonate", "potassium chloride").
        const supplementSignals = new Set([
            'vitamin', 'multivitamin', 'mineral', 'electrolyte', 'supplement',
            'magnesium', 'calcium', 'potassium', 'zinc', 'iron',
        ]);
        const preserveSupplementSuffixes = parts.some((token) => supplementSignals.has(token));

        while (parts.length > 1 && removableTailTokens.has(parts[parts.length - 1])) {
            parts.pop();
        }
        while (parts.length > 1) {
            const tail2 = `${parts[parts.length - 2]} ${parts[parts.length - 1]}`;
            if (!removableSuffixPhrases.includes(tail2)) {
                break;
            }
            parts.pop();
            parts.pop();
        }
        while (!preserveSupplementSuffixes && parts.length > 1 && removableSuffixes.has(parts[parts.length - 1])) {
            parts.pop();
        }
        text = parts.join(' ');

        // Clean up leftover separators from removed fragments.
        text = text.replace(/^[\s,;:/().-]+|[\s,;:/().-]+$/g, ' ');
        text = text.replace(/\s+/g, ' ').trim();
        return text;
    }

    stripNamePrefixes(name) {
        let text = `${name || ''}`.trim();
        if (!text) {
            return '';
        }
        // Global cleanup for non-ingredient leading prefixes (e.g., "BX Rating ...").
        text = text.replace(/^\s*[a-z]{1,4}\s+rating\b[\s:-]*/i, '');
        text = text.replace(/^\s*rating\b[\s:-]*/i, '');
        text = text.replace(/^\s*(brand|generic)\s*[:\-]\s*/i, '');
        return text.trim();
    }

    buildAvatarLookupQueries(name) {
        const raw = `${name || ''}`.trim();
        const stripped = this.stripNamePrefixes(raw);
        const generic = this.extractGenericName(stripped || raw);
        const beforeParen = `${(stripped || raw).split(/[,(]/)[0] || ''}`.trim();
        const variants = [];
        const add = (value) => {
            const text = `${value || ''}`.replace(/\s+/g, ' ').trim();
            if (!text || variants.includes(text)) {
                return;
            }
            variants.push(text);
        };
        add(raw);
        add(stripped);
        add(generic);
        add(beforeParen);
        return variants;
    }

    runSqliteSync(sql) {
        if (!this.sqlitePath) {
            return { ok: false, stdout: '', stderr: 'sqlite3 not installed' };
        }
        try {
            const proc = Gio.Subprocess.new(
                [this.sqlitePath, APP_DB_FILE],
                Gio.SubprocessFlags.STDIN_PIPE | Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
            const [, stdout, stderr] = proc.communicate_utf8(sql, null);
            const ok = proc.get_successful();
            return { ok, stdout: stdout || '', stderr: stderr || '' };
        } catch (err) {
            return { ok: false, stdout: '', stderr: err.message };
        }
    }

    runSqliteAsync(sql, onDone) {
        if (!this.sqlitePath) {
            onDone(false, '', 'sqlite3 not installed');
            return;
        }
        let proc;
        try {
            proc = Gio.Subprocess.new(
                [this.sqlitePath, APP_DB_FILE],
                Gio.SubprocessFlags.STDIN_PIPE | Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
        } catch (err) {
            onDone(false, '', err.message);
            return;
        }

        proc.communicate_utf8_async(sql, null, (p, result) => {
            try {
                const [, stdout, stderr] = p.communicate_utf8_finish(result);
                onDone(p.get_successful(), stdout || '', stderr || '');
            } catch (err) {
                onDone(false, '', err.message);
            }
        });
    }

    addPredictionName(name) {
        const trimmed = this.normalizePredictionName(name);
        if (!trimmed || !this.sqlitePath) {
            return;
        }
        const escaped = this.sqliteEscape(trimmed);
        this.runSqliteAsync(`INSERT OR IGNORE INTO med_names(name) VALUES('${escaped}');`, () => {});
    }

    readMedicationNamesFile() {
        const values = [];
        try {
            const file = Gio.File.new_for_path(this.namesFilePath);
            if (!file.query_exists(null)) {
                return values;
            }
            const [, bytes] = file.load_contents(null);
            const text = imports.byteArray.toString(bytes);
            for (const line of text.split('\n')) {
                const t = (line || '').trim();
                if (t) {
                    values.push(t);
                }
            }
        } catch (err) {
            print(`Failed reading ${this.namesFilePath}: ${err.message}`);
        }
        return values;
    }

    getFileMtime(path) {
        try {
            const file = Gio.File.new_for_path(path);
            if (!file.query_exists(null)) {
                return '';
            }
            const info = file.query_info('time::modified', Gio.FileQueryInfoFlags.NONE, null);
            return `${info.get_attribute_uint64('time::modified')}`;
        } catch (_err) {
            return '';
        }
    }

    getPredictionMeta(key) {
        const escaped = this.sqliteEscape(key);
        const res = this.runSqliteSync(`SELECT value FROM app_meta WHERE key='${escaped}' LIMIT 1;`);
        if (!res.ok) {
            return '';
        }
        return (res.stdout || '').trim();
    }

    setPredictionMeta(key, value) {
        const k = this.sqliteEscape(key);
        const v = this.sqliteEscape(value);
        this.runSqliteSync(`INSERT OR REPLACE INTO app_meta(key, value) VALUES('${k}', '${v}');`);
    }

    insertPredictionNamesBulk(names) {
        if (!Array.isArray(names) || names.length === 0) {
            return;
        }
        const normalized = [];
        const seen = {};
        for (const name of names) {
            const n = this.normalizePredictionName(name);
            if (!n || seen[n]) {
                continue;
            }
            seen[n] = true;
            normalized.push(n);
        }
        if (normalized.length === 0) {
            return;
        }

        const chunkSize = 2000;
        for (let i = 0; i < normalized.length; i += chunkSize) {
            const chunk = normalized.slice(i, i + chunkSize);
            const inserts = chunk
                .map((name) => `INSERT OR IGNORE INTO med_names(name) VALUES('${this.sqliteEscape(name)}');`)
                .join('\n');
            const sql = `BEGIN TRANSACTION;\n${inserts}\nCOMMIT;\n`;
            const res = this.runSqliteSync(sql);
            if (!res.ok) {
                print(`Failed inserting medication names chunk: ${res.stderr}`);
                return;
            }
        }
    }

    initializePredictionDatabase() {
        if (!this.sqlitePath) {
            print('sqlite3 not found; local text prediction DB is disabled.');
            return;
        }

        const schemaSql = `
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS med_names (
  name TEXT PRIMARY KEY COLLATE NOCASE
);
CREATE TABLE IF NOT EXISTS app_meta (
  key TEXT PRIMARY KEY,
  value TEXT
);
CREATE TABLE IF NOT EXISTS app_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_med_names_name ON med_names(name COLLATE NOCASE);
`;
        const schemaRes = this.runSqliteSync(schemaSql);
        if (!schemaRes.ok) {
            print(`Failed initializing medication name DB: ${schemaRes.stderr}`);
            return;
        }

        const legacyNamesFile = Gio.File.new_for_path(LEGACY_NAMES_DB_FILE);
        if (LEGACY_NAMES_DB_FILE !== APP_DB_FILE && legacyNamesFile.query_exists(null)) {
            const importSql = `
ATTACH DATABASE '${this.sqliteEscape(LEGACY_NAMES_DB_FILE)}' AS legacy_names;
INSERT OR IGNORE INTO med_names(name)
SELECT name FROM legacy_names.med_names;
DETACH DATABASE legacy_names;
`;
            const importRes = this.runSqliteSync(importSql);
            if (!importRes.ok) {
                print(`Failed importing legacy medication names DB: ${importRes.stderr}`);
            }
        }

        const values = [];
        for (const seedName of SEED_MEDICATION_NAMES) {
            const t = (seedName || '').trim();
            if (t) {
                values.push(t);
            }
        }

        // Always include file names when the source file changed.
        const currentMtime = this.getFileMtime(this.namesFilePath);
        const importedMtime = this.getPredictionMeta('names_file_mtime');
        if (currentMtime && currentMtime !== importedMtime) {
            const fileNames = this.readMedicationNamesFile();
            for (const name of fileNames) {
                values.push(name);
            }
            this.setPredictionMeta('names_file_mtime', currentMtime);
        }

        for (const med of this.medications) {
            const t = (med.name || '').trim();
            if (t) {
                values.push(t);
            }
        }

        this.insertPredictionNamesBulk(values);
    }

    fetchPredictionMatches(query, onDone) {
        const q = (query || '').trim();
        if (q.length < 3 || !this.sqlitePath) {
            onDone([]);
            return;
        }
        const escaped = this.sqliteEscape(q.toLowerCase());
        const sql = `
SELECT name
FROM med_names
WHERE lower(name) LIKE '%${escaped}%'
ORDER BY CASE WHEN lower(name) LIKE '${escaped}%' THEN 0 ELSE 1 END, name
LIMIT 20;
`;
        this.runSqliteAsync(sql, (ok, stdout) => {
            if (!ok) {
                onDone([]);
                return;
            }
            const items = (stdout || '')
                .split('\n')
                .map((line) => line.trim())
                .map((line) => this.normalizePredictionName(line))
                .filter((line) => line.length > 0);
            onDone([...new Set(items)]);
        });
    }

    attachLocalPredictionCompletion(entry) {
        const list = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: false });
        list.add_css_class('med-list');

        const scroll = new Gtk.ScrolledWindow({
            min_content_height: 0,
            vexpand: false,
            hexpand: true,
            has_frame: false,
        });
        this.configureScrollContainer(scroll);
        scroll.set_child(list);

        const revealer = new Gtk.Revealer({
            reveal_child: false,
            transition_type: Gtk.RevealerTransitionType.SLIDE_DOWN,
            transition_duration: 120,
        });
        revealer.set_child(scroll);

        let requestId = 0;
        let debounceId = 0;
        let suppressNextChanged = false;
        const widgetHasFocus = (widget) => {
            if (!widget) {
                return false;
            }
            try {
                if (typeof widget.has_focus === 'function') {
                    return !!widget.has_focus();
                }
                if (typeof widget.has_focus === 'boolean') {
                    return !!widget.has_focus;
                }
                if (typeof widget.is_focus === 'function') {
                    return !!widget.is_focus();
                }
            } catch (_err) {
                return false;
            }
            return false;
        };

        const resizeSuggestionPanel = (rows) => {
            const windowH = Number(this.initialWindowHeight) || 760;
            const maxPanelHeight = Math.max(64, Math.floor(windowH * 0.35));
            const targetRows = Math.max(1, Number(rows) || 1);
            const rowHeight = 42;
            const wanted = Math.min(maxPanelHeight, targetRows * rowHeight);
            scroll.set_max_content_height(maxPanelHeight);
            scroll.set_min_content_height(wanted);
        };

        const hideSuggestions = () => {
            if (debounceId > 0) {
                GLib.source_remove(debounceId);
                debounceId = 0;
            }
            requestId += 1;
            this.clearListBox(list);
            scroll.set_min_content_height(0);
            revealer.set_reveal_child(false);
        };

        const renderSuggestions = (query) => {
            const q = (query || '').trim();
            if (q.length < 3) {
                hideSuggestions();
                return;
            }

            requestId += 1;
            const currentRequest = requestId;
            this.fetchPredictionMatches(q, (matches) => {
                if (currentRequest !== requestId) {
                    return;
                }

                this.clearListBox(list);
                if (!matches || matches.length === 0) {
                    const infoRow = new Gtk.ListBoxRow();
                    infoRow.set_activatable(false);
                    const infoLabel = new Gtk.Label({
                        label: this.sqlitePath
                            ? `No local suggestions for "${q}". Press Enter to query API.`
                            : 'Local suggestion DB unavailable. Press Enter to query API.',
                        xalign: 0,
                        wrap: true,
                        margin_top: 8,
                        margin_bottom: 8,
                        margin_start: 10,
                        margin_end: 10,
                    });
                    infoLabel.add_css_class('panel-hint');
                    infoRow.set_child(infoLabel);
                    list.append(infoRow);
                    resizeSuggestionPanel(1);
                    revealer.set_reveal_child(true);
                    return;
                }

                for (const match of matches) {
                    const row = new Gtk.ListBoxRow();
                    row.__prediction = match;
                    const label = new Gtk.Label({
                        label: match,
                        xalign: 0,
                        margin_top: 8,
                        margin_bottom: 8,
                        margin_start: 10,
                        margin_end: 10,
                    });
                    row.set_child(label);
                    list.append(row);
                }
                resizeSuggestionPanel(matches.length);
                revealer.set_reveal_child(true);
            });
        };

        entry.connect('changed', () => {
            if (suppressNextChanged) {
                suppressNextChanged = false;
                return;
            }
            if (debounceId > 0) {
                GLib.source_remove(debounceId);
                debounceId = 0;
            }
            const text = entry.get_text();
            debounceId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 140, () => {
                debounceId = 0;
                renderSuggestions(text);
                return GLib.SOURCE_REMOVE;
            });
        });

        list.connect('row-activated', (_list, row) => {
            if (!row || !row.__prediction) {
                return;
            }
            suppressNextChanged = true;
            entry.set_text(row.__prediction);
            entry.set_position(-1);
            hideSuggestions();
            entry.emit('activate');
        });

        entry.connect('activate', () => {
            hideSuggestions();
        });

        entry.connect('notify::has-focus', () => {
            if (!widgetHasFocus(entry)) {
                GLib.timeout_add(GLib.PRIORITY_DEFAULT, 120, () => {
                    if (!widgetHasFocus(entry) && !widgetHasFocus(list)) {
                        hideSuggestions();
                    }
                    return GLib.SOURCE_REMOVE;
                });
            }
        });

        return revealer;
    }

    extractDosageOptionsFromName(name) {
        const text = `${name || ''}`;
        const found = {};
        const amountUnits = '(mg|mcg|ug|ng|pg|g|kg|iu|units?|meq|mmol|mol|%)';
        const volumeUnits = '(ml|l)';
        const timeUnits = '(h|hr|hrs|hour|hours|day|days|week|weeks|month|months)';
        const doseUnits = '(actuation|actuations|dose|doses|spray|sprays|puff|puffs|tablet|tablets|capsule|capsules|patch|patches|film|films|suppository|suppositories|vial|vials)';
        const denomUnits = `(${volumeUnits.slice(1, -1)}|${timeUnits.slice(1, -1)}|${doseUnits.slice(1, -1)})`;

        const collect = (re) => {
            const matches = text.match(re) || [];
            for (const item of matches) {
                const normalized = item.replace(/\s+/g, ' ').trim();
                if (normalized) {
                    found[normalized] = true;
                }
            }
        };

        // Ratio/concentration strengths (e.g., "10 mg/5 mL", "156 mg/mL", "50 mcg/hr", "90 mcg/actuation").
        collect(new RegExp(`\\b\\d+(\\.\\d+)?\\s*${amountUnits}\\s*\\/\\s*\\d+(\\.\\d+)?\\s*${denomUnits}\\b`, 'gi'));
        collect(new RegExp(`\\b\\d+(\\.\\d+)?\\s*${amountUnits}\\s*\\/\\s*${denomUnits}\\b`, 'gi'));
        // Plain strengths and volumes (e.g., "500 mg", "1 mL", "0.5%").
        collect(new RegExp(`\\b\\d+(\\.\\d+)?\\s*(${amountUnits.slice(1, -1)}|${volumeUnits.slice(1, -1)})\\b`, 'gi'));

        const sanitizeDosageOption = (value) => {
            const v = `${value || ''}`.replace(/\s+/g, ' ').trim();
            if (!v) {
                return '';
            }
            // Keep release profile text out of dosage dropdowns.
            if (/\b(release|extended|immediate|delayed|sustained|controlled|modified|er|xr|sr|cr|dr|ir)\b/i.test(v)) {
                return '';
            }
            // Drop bare numeric split ratios (e.g., 20/80) from dosage; they belong in modifier.
            if (/^\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?$/.test(v)) {
                return '';
            }
            // Require at least one dosage unit token.
            if (!/\b(mg|mcg|ug|ng|pg|g|kg|iu|unit|units|meq|mmol|mol|ml|l|%)\b/i.test(v)) {
                return '';
            }
            return v;
        };

        const cleaned = Object.keys(found)
            .map((item) => sanitizeDosageOption(item))
            .filter((item) => item.length > 0)
            .filter((item, idx, arr) => arr.indexOf(item) === idx);
        return this.sortDosageOptions(cleaned);
    }

    normalizeDoseUnit(unit) {
        const u = `${unit || ''}`.trim().toLowerCase();
        if (u === 'units') {
            return 'unit';
        }
        if (u === 'hrs' || u === 'hours') {
            return 'hr';
        }
        return u;
    }

    getDosageSortMeta(dose) {
        const raw = `${dose || ''}`.replace(/\s+/g, ' ').trim();
        const lower = raw.toLowerCase();
        const ratio = lower.match(/^(\d+(\.\d+)?)\s*([a-z%]+)\s*\/\s*(\d+(\.\d+)?)?\s*([a-z%]+)$/i);
        if (ratio) {
            const numVal = Number.parseFloat(ratio[1]);
            const numUnit = this.normalizeDoseUnit(ratio[3]);
            const denVal = ratio[4] ? Number.parseFloat(ratio[4]) : 1;
            const denUnit = this.normalizeDoseUnit(ratio[6]);
            return {
                group: `${numUnit}/${denUnit}`,
                unit: numUnit,
                primary: Number.isFinite(numVal) ? numVal : 0,
                secondary: Number.isFinite(denVal) ? denVal : 1,
                text: raw,
            };
        }

        const plain = lower.match(/^(\d+(\.\d+)?)\s*([a-z%]+)$/i);
        if (plain) {
            const value = Number.parseFloat(plain[1]);
            const unit = this.normalizeDoseUnit(plain[3]);
            return {
                group: unit,
                unit,
                primary: Number.isFinite(value) ? value : 0,
                secondary: 0,
                text: raw,
            };
        }

        return {
            group: 'zz',
            unit: 'zz',
            primary: Number.POSITIVE_INFINITY,
            secondary: Number.POSITIVE_INFINITY,
            text: raw,
        };
    }

    sortDosageOptions(options) {
        const unitPriority = {
            mg: 0, mcg: 1, ug: 1, ng: 2, pg: 3, g: 4, kg: 5, meq: 6, mmol: 7, mol: 8,
            unit: 9, iu: 10, ml: 11, l: 12, '%': 13,
        };
        const deduped = [];
        const seen = {};
        for (const item of (options || [])) {
            const v = `${item || ''}`.replace(/\s+/g, ' ').trim();
            if (!v || seen[v]) {
                continue;
            }
            seen[v] = true;
            deduped.push(v);
        }

        return deduped.sort((a, b) => {
            const am = this.getDosageSortMeta(a);
            const bm = this.getDosageSortMeta(b);
            const ap = Object.prototype.hasOwnProperty.call(unitPriority, am.unit) ? unitPriority[am.unit] : 99;
            const bp = Object.prototype.hasOwnProperty.call(unitPriority, bm.unit) ? unitPriority[bm.unit] : 99;
            if (ap !== bp) {
                return ap - bp;
            }
            if (am.group !== bm.group) {
                return am.group.localeCompare(bm.group);
            }
            if (am.primary !== bm.primary) {
                return am.primary - bm.primary;
            }
            if (am.secondary !== bm.secondary) {
                return am.secondary - bm.secondary;
            }
            return am.text.localeCompare(bm.text, undefined, { sensitivity: 'base' });
        });
    }

    extractDosageFromName(name) {
        const options = this.extractDosageOptionsFromName(name);
        return options.length > 0 ? options[0] : '';
    }

    normalizeModifierLabel(modifier) {
        const text = `${modifier || ''}`.trim();
        if (!text) {
            return 'Standard/IR';
        }
        if (/^other$/i.test(text)) {
            return OTHER_MODIFIER_LABEL;
        }
        return text;
    }

    normalizeFormLabel(form) {
        const text = `${form || ''}`.trim();
        if (!text) {
            return 'Unspecified';
        }
        if (/^other$/i.test(text)) {
            return 'Unspecified';
        }
        if (/^chewable(\s+tablet)?$/i.test(text)) {
            return 'Tablet';
        }
        if (/^odt$/i.test(text) || /\b(orally[-\s]*disintegrating|orodispersible|disintegrating)\b/i.test(text)) {
            return 'ODT';
        }
        if (/^oral\s+tablet$/i.test(text)) {
            return 'Tablet';
        }
        if (/^oral\s+capsule$/i.test(text)) {
            return 'Capsule';
        }
        if (/^film$/i.test(text)) {
            return 'Film';
        }
        if (/suppositor(y|ies)/i.test(text) || /\brectal\b/i.test(text)) {
            return 'Suppository';
        }
        if (/^transdermal(\s+system)?$/i.test(text)) {
            return 'Patch';
        }
        return text;
    }

    formUsesDaySupply(form) {
        const normalized = this.normalizeFormLabel(form);
        const dayTrackedForms = new Set([
            'Solution',
            'Suspension',
            'Syrup',
            'Drops',
            'Ointment',
            'Cream',
            'Gel',
            'Patch',
            'Spray',
            'Injection',
            'Syringe',
            'Prefilled Syringe',
            'Autoinjector',
            'Pen',
            'Pen Injector',
            'Unspecified',
        ]);
        return dayTrackedForms.has(normalized);
    }

    medicationUsesDaySupply(med) {
        if (!med) {
            return false;
        }
        const mode = `${med.supplyTrackingMode || ''}`.trim().toLowerCase();
        if (mode === 'days') {
            return true;
        }
        if (mode === 'units') {
            return false;
        }
        return this.formUsesDaySupply(med.form);
    }

    medicationSupportsCutting(med) {
        if (this.medicationUsesDaySupply(med)) {
            return false;
        }
        const form = this.normalizeFormLabel(med && med.form ? med.form : '');
        if (/capsule/i.test(form)) {
            return false;
        }
        return true;
    }

    medicationUsesDosage(med) {
        return !this.medicationUsesDaySupply(med);
    }

    ensureMedicationSupplyTracking(med) {
        if (!med) {
            return { mode: 'units', changed: false };
        }
        let changed = false;
        const usesDaySupply = this.formUsesDaySupply(med.form);
        const nextMode = usesDaySupply ? 'days' : 'units';
        if (med.supplyTrackingMode !== nextMode) {
            med.supplyTrackingMode = nextMode;
            changed = true;
        }

        if (nextMode === 'days') {
            const existingDays = Math.max(0, Math.round(Number(med.currentSupplyDays) || 0));
            const fallbackDays = Math.max(0, Math.round(Number(med.currentPills) || 0));
            const nextDays = existingDays > 0 ? existingDays : (fallbackDays > 0 ? fallbackDays : 30);
            if (nextDays !== existingDays) {
                med.currentSupplyDays = nextDays;
                changed = true;
            }
            if ((med.cutting || 'Not cut') !== 'Not cut') {
                med.cutting = 'Not cut';
                changed = true;
            }
            if ((med.dosage || '') !== '') {
                med.dosage = '';
                changed = true;
            }
            if (typeof med.needsSupplyCalibrationReminder !== 'boolean') {
                med.needsSupplyCalibrationReminder = true;
                changed = true;
            }
        } else {
            if (typeof med.currentSupplyDays !== 'number' || Number.isNaN(med.currentSupplyDays)) {
                med.currentSupplyDays = 0;
                changed = true;
            }
            if (typeof med.needsSupplyCalibrationReminder !== 'boolean') {
                med.needsSupplyCalibrationReminder = false;
                changed = true;
            }
        }
        return { mode: nextMode, changed };
    }

    getMedicationSupplyAmount(med) {
        if (this.medicationUsesDaySupply(med)) {
            return Math.max(0, Math.round(Number(med && med.currentSupplyDays) || 0));
        }
        return Math.max(0, Math.round(Number(med && med.currentPills) || 0));
    }

    setMedicationSupplyAmount(med, value) {
        const nextValue = Math.max(0, Math.round(Number(value) || 0));
        if (this.medicationUsesDaySupply(med)) {
            med.currentSupplyDays = nextValue;
            return;
        }
        med.currentPills = nextValue;
    }

    getMedicationSupplyNoun(med, pluralAmount = null) {
        const amount = pluralAmount === null ? this.getMedicationSupplyAmount(med) : pluralAmount;
        if (this.medicationUsesDaySupply(med)) {
            return amount === 1 ? 'day' : 'days';
        }
        return amount === 1 ? 'pill' : 'pills';
    }

    normalizePillAdjustmentHistoryEntry(entry) {
        if (!entry || typeof entry !== 'object') {
            return null;
        }
        const amount = Math.round(Number(entry.amount) || 0);
        if (!amount) {
            return null;
        }
        const beforeAmount = Math.max(0, Math.round(Number(entry.beforeAmount) || 0));
        const afterAmount = Math.max(0, Math.round(Number(entry.afterAmount) || 0));
        const supplyMode = `${entry.supplyMode || ''}`.trim().toLowerCase() === 'days' ? 'days' : 'units';
        const timestamp = this.normalizeAutoDoseSyncTimestamp(entry.timestamp) || new Date().toISOString();
        return {
            id: `${entry.id || GLib.uuid_string_random()}`.trim() || GLib.uuid_string_random(),
            medId: `${entry.medId || ''}`.trim(),
            medName: `${entry.medName || 'Unnamed medication'}`.trim() || 'Unnamed medication',
            dosage: `${entry.dosage || ''}`.trim(),
            amount,
            beforeAmount,
            afterAmount,
            supplyMode,
            supplyNoun: `${entry.supplyNoun || (supplyMode === 'days' ? 'days' : 'pills')}`.trim() || (supplyMode === 'days' ? 'days' : 'pills'),
            source: `${entry.source || 'manual-adjustment'}`.trim() || 'manual-adjustment',
            timestamp,
        };
    }

    appendPillAdjustmentHistory(med, amount, beforeAmount, afterAmount, source = 'manual-adjustment') {
        const normalizedAmount = Math.round(Number(amount) || 0);
        if (!med || !normalizedAmount) {
            return;
        }
        const entry = this.normalizePillAdjustmentHistoryEntry({
            medId: med.id || '',
            medName: med.name || 'Unnamed medication',
            dosage: med.dosage || '',
            amount: normalizedAmount,
            beforeAmount,
            afterAmount,
            supplyMode: this.medicationUsesDaySupply(med) ? 'days' : 'units',
            supplyNoun: this.medicationUsesDaySupply(med) ? 'days' : 'pills',
            source,
            timestamp: new Date().toISOString(),
        });
        if (!entry) {
            return;
        }
        this.pillAdjustmentHistory.unshift(entry);
        if (this.pillAdjustmentHistory.length > 500) {
            this.pillAdjustmentHistory.length = 500;
        }
    }

    applyMedicationSupplyDelta(med, delta, source = 'manual-adjustment') {
        const normalizedDelta = Math.round(Number(delta) || 0);
        if (!med || normalizedDelta === 0) {
            return false;
        }
        const beforeAmount = this.getMedicationSupplyAmount(med);
        const afterAmount = Math.max(0, beforeAmount + normalizedDelta);
        const appliedDelta = afterAmount - beforeAmount;
        if (appliedDelta === 0) {
            return false;
        }
        this.setMedicationSupplyAmount(med, afterAmount);
        this.appendPillAdjustmentHistory(med, appliedDelta, beforeAmount, afterAmount, source);
        return true;
    }

    setMedicationSupplyAmountWithHistory(med, nextAmount, source = 'manual-adjustment') {
        if (!med) {
            return false;
        }
        const beforeAmount = this.getMedicationSupplyAmount(med);
        const afterAmount = Math.max(0, Math.round(Number(nextAmount) || 0));
        if (afterAmount === beforeAmount) {
            return false;
        }
        this.setMedicationSupplyAmount(med, afterAmount);
        this.appendPillAdjustmentHistory(med, afterAmount - beforeAmount, beforeAmount, afterAmount, source);
        return true;
    }

    getPendingSupplyAdjustment(medId) {
        if (!medId) {
            return 0;
        }
        return Math.round(Number(this.pendingSupplyAdjustments[medId]) || 0);
    }

    setPendingSupplyAdjustment(medId, value) {
        if (!medId) {
            return;
        }
        const normalized = Math.round(Number(value) || 0);
        if (normalized === 0) {
            delete this.pendingSupplyAdjustments[medId];
        } else {
            this.pendingSupplyAdjustments[medId] = normalized;
        }
        this.updatePendingSupplyApplyUI();
    }

    getPendingSupplyAdjustmentCount() {
        return Object.values(this.pendingSupplyAdjustments)
            .reduce((count, value) => count + (Math.round(Number(value) || 0) !== 0 ? 1 : 0), 0);
    }

    updatePendingSupplyApplyUI() {
        const pendingCount = this.getPendingSupplyAdjustmentCount();
        if (this.applyAllSupplyChangesBtn) {
            this.applyAllSupplyChangesBtn.set_sensitive(pendingCount > 0);
        }
        if (this.pendingSupplySummaryLabel) {
            if (pendingCount === 0) {
                this.pendingSupplySummaryLabel.set_label('No pending changes');
            } else if (pendingCount === 1) {
                this.pendingSupplySummaryLabel.set_label('1 medication has a pending change');
            } else {
                this.pendingSupplySummaryLabel.set_label(`${pendingCount} medications have pending changes`);
            }
        }
    }

    applyAllPendingSupplyChanges() {
        let appliedCount = 0;
        for (const med of this.medications) {
            const delta = this.getPendingSupplyAdjustment(med.id);
            if (delta === 0) {
                continue;
            }
            if (this.applyMedicationSupplyDelta(med, delta, 'manual-adjustment')) {
                appliedCount += 1;
            }
        }
        this.pendingSupplyAdjustments = {};
        this.updatePendingSupplyApplyUI();
        if (appliedCount > 0) {
            this.persistData();
            this.refreshDerivedViewsWithoutSetupList();
        } else {
            this.refreshReceivedPillsList();
        }
    }

    formatPillHistoryTimestamp(timestamp) {
        const stamp = new Date(timestamp);
        if (!Number.isFinite(stamp.getTime())) {
            return 'Unknown time';
        }
        return stamp.toLocaleString();
    }

    formatPillHistorySource(source) {
        const key = `${source || ''}`.trim();
        if (key === 'manual-adjustment') {
            return 'Change pill totals';
        }
        if (key === 'refill-reminder') {
            return 'Reminder receive dialog';
        }
        return key || 'Unknown source';
    }

    normalizeReminderCompletionHistoryEntry(entry) {
        if (!entry || typeof entry !== 'object') {
            return null;
        }
        const reminderKey = `${entry.reminderKey || entry.key || ''}`.trim();
        if (!reminderKey) {
            return null;
        }
        const completedAt = this.normalizeAutoDoseSyncTimestamp(entry.completedAt) || new Date().toISOString();
        return {
            id: `${entry.id || GLib.uuid_string_random()}`.trim() || GLib.uuid_string_random(),
            reminderKey,
            medId: `${entry.medId || ''}`.trim(),
            medName: `${entry.medName || 'Unnamed medication'}`.trim() || 'Unnamed medication',
            kind: `${entry.kind || 'Reminder'}`.trim() || 'Reminder',
            dueDate: this.normalizeAutoDoseSyncTimestamp(entry.dueDate) || '',
            dueLabel: `${entry.dueLabel || ''}`.trim(),
            dosage: `${entry.dosage || ''}`.trim(),
            schedule2: !!entry.schedule2,
            restoreCalibrationReminder: !!entry.restoreCalibrationReminder,
            completedAt,
        };
    }

    appendReminderCompletionHistory(item, extra = {}) {
        const entry = this.normalizeReminderCompletionHistoryEntry({
            reminderKey: item && item.key ? item.key : '',
            medId: item && item.medId ? item.medId : '',
            medName: item && item.medName ? item.medName : '',
            kind: item && item.kind ? item.kind : '',
            dueDate: item && item.dueDate ? item.dueDate.format('%Y-%m-%dT00:00:00') : '',
            dueLabel: item ? this.describeDueIn(item.dueInDays) : '',
            dosage: extra.dosage || '',
            schedule2: !!(item && item.schedule2),
            restoreCalibrationReminder: !!extra.restoreCalibrationReminder,
            completedAt: new Date().toISOString(),
        });
        if (!entry) {
            return;
        }
        this.reminderCompletionHistory = this.reminderCompletionHistory
            .filter((candidate) => candidate && candidate.reminderKey !== entry.reminderKey);
        this.reminderCompletionHistory.unshift(entry);
        if (this.reminderCompletionHistory.length > 250) {
            this.reminderCompletionHistory.length = 250;
        }
    }

    undoReminderCompletion(entry) {
        const normalized = this.normalizeReminderCompletionHistoryEntry(entry);
        if (!normalized) {
            return;
        }
        delete this.dismissedReminderKeys[normalized.reminderKey];
        this.reminderCompletionHistory = this.reminderCompletionHistory
            .filter((candidate) => candidate && candidate.reminderKey !== normalized.reminderKey);
        if (normalized.restoreCalibrationReminder) {
            const med = this.medications.find((candidate) => candidate.id === normalized.medId);
            if (med) {
                med.needsSupplyCalibrationReminder = true;
            }
        }
        this.persistData();
        this.refreshDerivedViewsWithoutSetupList();
    }

    getHistorySupplyNoun(item, amount) {
        const rounded = Math.abs(Math.round(Number(amount) || 0));
        if (`${item && item.supplyMode ? item.supplyMode : ''}`.trim().toLowerCase() === 'days') {
            return rounded === 1 ? 'day' : 'days';
        }
        return rounded === 1 ? 'pill' : 'pills';
    }

    normalizeAutoDoseSyncTimestamp(value) {
        const text = `${value || ''}`.trim();
        if (!text) {
            return '';
        }
        const stamp = new Date(text);
        return Number.isFinite(stamp.getTime()) ? stamp.toISOString() : '';
    }

    getLocalDayNumber(date) {
        const d = date instanceof Date ? date : new Date(date);
        return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    }

    getDoseEventDate(dayDate, timeText) {
        const normalized = normalizeTimeValue(timeText);
        if (!normalized) {
            return null;
        }
        const parts = normalized.split(':').map((part) => Number(part));
        if (parts.length !== 2 || !parts.every((part) => Number.isFinite(part))) {
            return null;
        }
        return new Date(
            dayDate.getFullYear(),
            dayDate.getMonth(),
            dayDate.getDate(),
            parts[0],
            parts[1],
            0,
            0
        );
    }

    isMedicationScheduledOnDate(med, date, anchorDayNumber) {
        const cadence = Math.max(1, Math.round(Number(med && med.scheduleEveryDays) || 1));
        const delta = this.getLocalDayNumber(date) - anchorDayNumber;
        return ((delta % cadence) + cadence) % cadence === 0;
    }

    computeAutomaticDoseConsumptionSince(med, fromDate, toDate) {
        if (!med || !!med.prn || this.medicationUsesDaySupply(med)) {
            return 0;
        }
        const start = fromDate instanceof Date ? fromDate : new Date(fromDate);
        const end = toDate instanceof Date ? toDate : new Date(toDate);
        if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end.getTime() <= start.getTime()) {
            return 0;
        }

        const cutting = `${med && med.cutting ? med.cutting : ''}`.trim().toLowerCase();
        let cuttingMultiplier = 1;
        if (cutting === 'half') {
            cuttingMultiplier = 0.5;
        } else if (cutting === 'quarter') {
            cuttingMultiplier = 0.25;
        } else if (cutting === 'third') {
            cuttingMultiplier = 1 / 3;
        } else if (med && med.cutInHalf === true) {
            cuttingMultiplier = 0.5;
        }

        const doses = sortDoses(Array.isArray(med.doses) ? med.doses : [])
            .map((dose) => ({
                time: normalizeTimeValue(dose && dose.time),
                pills: Math.max(0, Number(dose && dose.pills) || 0),
            }))
            .filter((dose) => !!dose.time && dose.pills > 0);
        if (doses.length === 0) {
            return 0;
        }

        const now = new Date();
        const anchorDayNumber = this.getLocalDayNumber(now);
        const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, 0, 0, 0);
        const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 0, 0, 0, 0);
        let consumed = 0;

        for (let day = new Date(startDay); day.getTime() <= endDay.getTime(); day.setDate(day.getDate() + 1)) {
            if (!this.isMedicationScheduledOnDate(med, day, anchorDayNumber)) {
                continue;
            }
            for (const dose of doses) {
                const eventDate = this.getDoseEventDate(day, dose.time);
                if (!eventDate) {
                    continue;
                }
                if (eventDate.getTime() > start.getTime() && eventDate.getTime() <= end.getTime()) {
                    consumed += dose.pills * cuttingMultiplier;
                }
            }
        }

        return consumed;
    }

    applyAutomaticDoseProgression() {
        const now = new Date();
        let changed = false;
        for (const med of this.medications) {
            if (!med) {
                continue;
            }
            if (!!med.prn || this.medicationUsesDaySupply(med)) {
                if (!this.normalizeAutoDoseSyncTimestamp(med.autoDoseSyncAt)) {
                    med.autoDoseSyncAt = now.toISOString();
                    changed = true;
                }
                continue;
            }

            const normalizedSync = this.normalizeAutoDoseSyncTimestamp(med.autoDoseSyncAt);
            if (!normalizedSync) {
                med.autoDoseSyncAt = now.toISOString();
                changed = true;
                continue;
            }

            const lastSync = new Date(normalizedSync);
            if (!Number.isFinite(lastSync.getTime()) || lastSync.getTime() >= now.getTime()) {
                if (!Number.isFinite(lastSync.getTime())) {
                    med.autoDoseSyncAt = now.toISOString();
                    changed = true;
                }
                continue;
            }

            const consumed = this.computeAutomaticDoseConsumptionSince(med, lastSync, now);
            if (consumed > 0) {
                const current = Math.max(0, Number(med.currentPills) || 0);
                const next = Math.max(0, current - consumed);
                if (Math.abs(next - current) > 1e-9) {
                    med.currentPills = next;
                    changed = true;
                }
                med.autoDoseSyncAt = now.toISOString();
                changed = true;
            }
        }
        return changed;
    }

    startAutoDoseProgressTimer() {
        if (this.autoDoseProgressTimerId) {
            return;
        }
        this.autoDoseProgressTimerId = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 60, () => {
            if (this.applyAutomaticDoseProgression()) {
                this.persistData();
                this.refreshDerivedViewsWithoutSetupList();
            }
            return GLib.SOURCE_CONTINUE;
        });
    }

    extractModifierFromName(name) {
        const text = (name || '').toLowerCase();

        const normalizeSpace = (s) => `${s || ''}`.replace(/\s+/g, ' ').trim();
        const hourMatch = text.match(/\b(\d+(\.\d+)?)\s*[-]?\s*(h|hr|hrs|hour|hours)\b/);
        if (hourMatch) {
            return `ER/XR ${normalizeSpace(hourMatch[1])} hr`;
        }
        const splitReleaseMatch = text.match(/\b(\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?)\b/);
        if (splitReleaseMatch && /\b(release|er|xr|sr|cr|dr|ir)\b/.test(text)) {
            return `ER/XR ${normalizeSpace(splitReleaseMatch[1]).replace(/\s*\/\s*/g, '/')}`;
        }

        const checks = [
            { pattern: /\b(immediate release|immediate-release|ir)\b/, value: 'IR' },
            { pattern: /\b(extended release|extended-release|er|xr|xl)\b/, value: 'ER/XR' },
            { pattern: /\b\d+\s*\/\s*\d+\s*release\b/, value: 'ER/XR' },
            { pattern: /\b\d+(\.\d+)?\s*[-]?\s*(h|hr|hrs|hour|hours)\s*release\b/, value: 'ER/XR' },
            { pattern: /\b\d+(\.\d+)?\s*[-]?\s*(h|hr|hrs|hour|hours)\b/, value: 'ER/XR' },
            { pattern: /\b(delayed release|delayed-release|dr|ec)\b/, value: 'DR/EC' },
            { pattern: /\b(sustained release|sustained-release|sr)\b/, value: 'SR' },
            { pattern: /\b(controlled release|controlled-release|cr)\b/, value: 'CR' },
            { pattern: /\b(long acting|long-acting|la)\b/, value: 'LA' },
            { pattern: /\b(short acting|short-acting|sa)\b/, value: 'SA' },
        ];

        for (const item of checks) {
            if (item.pattern.test(text)) {
                return item.value;
            }
        }
        if (/\b(modified release|mr|pr|tr|osmotic|depot|biphasic|chrono)\b/.test(text)) {
            return OTHER_MODIFIER_LABEL;
        }
        return 'Standard/IR';
    }

    extractModifierOptionsFromName(name) {
        const text = (name || '').toLowerCase();
        const out = [];
        const seen = {};
        const add = (value) => {
            const v = `${value || ''}`.trim();
            if (!v || seen[v]) {
                return;
            }
            seen[v] = true;
            out.push(v);
        };

        const normalizeSpace = (s) => `${s || ''}`.replace(/\s+/g, ' ').trim();
        const hourMatch = text.match(/\b(\d+(\.\d+)?)\s*[-]?\s*(h|hr|hrs|hour|hours)(\s*release)?\b/);
        if (hourMatch) {
            add(`ER/XR ${normalizeSpace(`${hourMatch[1]} hr${hourMatch[4] || ''}`)}`);
        }

        const splitReleaseMatch = text.match(/\b(\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?(\s*(release|er|xr|sr|cr|dr|ir))?)\b/);
        if (splitReleaseMatch && /\b(release|er|xr|sr|cr|dr|ir)\b/.test(text)) {
            add(`ER/XR ${normalizeSpace(splitReleaseMatch[1]).replace(/\s*\/\s*/g, '/')}`);
        }
        add(this.extractModifierFromName(name));
        if (out.length === 0) {
            add('Standard/IR');
        }
        return out;
    }

    extractFormOptionsFromName(name) {
        const text = (name || '').toLowerCase();
        const options = [];
        const seen = {};

        const add = (label) => {
            if (!label || seen[label]) {
                return;
            }
            seen[label] = true;
            options.push(label);
        };

        const patterns = [
            { re: /\b(prefilled syringe)\b/, label: 'Prefilled Syringe' },
            { re: /\b(auto-?injector|autoinjector)\b/, label: 'Autoinjector' },
            { re: /\b(pen-?injector)\b/, label: 'Pen Injector' },
            { re: /\b(orally[-\s]*disintegrating|orodispersible|odt)\b/, label: 'ODT' },
            { re: /\b(chewable tablet)\b/, label: 'Tablet' },
            { re: /\b(oral tablet)\b/, label: 'Oral Tablet' },
            { re: /\b(oral capsule)\b/, label: 'Oral Capsule' },
            { re: /\b(extended release tablet)\b/, label: 'Extended Release Tablet' },
            { re: /\b(delayed release tablet)\b/, label: 'Delayed Release Tablet' },
            { re: /\b(extended release capsule)\b/, label: 'Extended Release Capsule' },
            { re: /\b(delayed release capsule)\b/, label: 'Delayed Release Capsule' },
            { re: /\b(tablet)\b/, label: 'Tablet' },
            { re: /\b(capsule)\b/, label: 'Capsule' },
            { re: /\b(caplet)\b/, label: 'Caplet' },
            { re: /\b(softgel)\b/, label: 'Softgel' },
            { re: /\b(lozenge)\b/, label: 'Lozenge' },
            { re: /\b(oral film|sublingual film|buccal film|film)\b/, label: 'Film' },
            { re: /\b(solution)\b/, label: 'Solution' },
            { re: /\b(suspension)\b/, label: 'Suspension' },
            { re: /\b(syrup)\b/, label: 'Syrup' },
            { re: /\b(injection)\b/, label: 'Injection' },
            { re: /\b(syringe)\b/, label: 'Syringe' },
            { re: /\b(pen)\b/, label: 'Pen' },
            { re: /\b(patch)\b/, label: 'Patch' },
            { re: /\b(transdermal system)\b/, label: 'Patch' },
            { re: /\b(spray)\b/, label: 'Spray' },
            { re: /\b(drops?)\b/, label: 'Drops' },
            { re: /\b(rectal\s+suppositor(y|ies)|suppositor(y|ies)|rectal)\b/, label: 'Suppository' },
            { re: /\b(powder)\b/, label: 'Powder' },
            { re: /\b(ointment)\b/, label: 'Ointment' },
            { re: /\b(cream)\b/, label: 'Cream' },
            { re: /\b(gel)\b/, label: 'Gel' },
            { re: /\b(chewable)\b/, label: 'Tablet' },
        ];

        for (const pattern of patterns) {
            if (pattern.re.test(text)) {
                add(pattern.label);
            }
        }

        if (options.length === 0) {
            add('Unspecified');
        }
        return options;
    }

    extractBrandName(name) {
        const match = (name || '').match(/\[([^\]]+)\]/);
        return match ? match[1].trim() : '';
    }

    extractGenericName(name) {
        let text = this.stripNamePrefixes(name || '');
        if (!text) {
            return '';
        }
        const amountUnits = '(mg|mcg|ug|ng|pg|g|kg|iu|units?|meq|mmol|mol|%)';
        const volumeUnits = '(ml|l)';
        const timeUnits = '(h|hr|hrs|hour|hours|day|days|week|weeks|month|months)';
        const doseUnits = '(actuation|actuations|dose|doses|spray|sprays|puff|puffs|tablet|tablets|capsule|capsules|patch|patches|film|films|suppository|suppositories|vial|vials)';
        const denomUnits = `(${volumeUnits.slice(1, -1)}|${timeUnits.slice(1, -1)}|${doseUnits.slice(1, -1)})`;

        text = text.replace(/\[[^\]]+\]/g, ' ');
        text = text.replace(/\([^)]*\)/g, ' ');

        // Remove concentrations and strengths to keep the ingredient text.
        text = text.replace(new RegExp(`\\b\\d+(\\.\\d+)?\\s*${amountUnits}\\s*\\/\\s*\\d+(\\.\\d+)?\\s*${denomUnits}\\b`, 'gi'), ' ');
        text = text.replace(new RegExp(`\\b\\d+(\\.\\d+)?\\s*${amountUnits}\\s*\\/\\s*${denomUnits}\\b`, 'gi'), ' ');
        text = text.replace(/\b\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?(\s*\/\s*\d+(\.\d+)?)?\b(\s*(release|er|xr|sr|cr|dr|ir))?/gi, ' ');
        text = text.replace(new RegExp(`\\b\\d+(\\.\\d+)?\\s*(${amountUnits.slice(1, -1)}|${volumeUnits.slice(1, -1)})\\b`, 'gi'), ' ');
        text = text.replace(/\b\d+(\.\d+)?\s*[-]?\s*(h|hr|hrs|hour|hours)\b/gi, ' ');

        // Remove common non-name route/form words that can split rows.
        text = text.replace(/\b(extended|immediate|delayed|sustained|controlled|modified|release|prefilled|syringe|autoinjector|auto-injector|injector|pen|pen-injector|oral|injectable|injectables|injection|injections|intramuscular|intravenous|subcutaneous|topical|ophthalmic|otic|nasal|rectal|transdermal|system|solution|solutions|suspension|suspensions|tablet|tablets|capsule|capsules|chewable|film|suppository|odt|orally disintegrating|orodispersible|disintegrating|pack|packs|kit|kits)\b/gi, ' ');

        text = text.replace(/\s+/g, ' ').trim();
        return text;
    }

    fetchRxNormNameDosageOptions(rxcui, fallbackName, onDone) {
        const relatedUrl = `https://rxnav.nlm.nih.gov/REST/rxcui/${encodeURIComponent(rxcui)}/related.json?tty=SCD+SBD`;
        debugAvatarLog('fetchRxNormNameDosageOptions start', { rxcui, fallbackName });
        this.requestJson(
            relatedUrl,
            (payload) => {
                const groups = (((payload || {}).relatedGroup || {}).conceptGroup) || [];
                const genericMap = {};
                const brandMap = {};

                const addOption = (map, key, displayName, dosage, modifier, form) => {
                    if (!key || !displayName || !dosage) {
                        return;
                    }
                    if (!map[key]) {
                        map[key] = {
                            displayName,
                            dosageSet: {},
                            modifierSet: {},
                            formSet: {},
                        };
                    }
                    map[key].dosageSet[dosage] = true;
                    map[key].modifierSet[modifier || 'Standard/IR'] = true;
                    map[key].formSet[this.normalizeFormLabel(form)] = true;
                };

                for (const group of groups) {
                    const props = group.conceptProperties || [];
                    for (const prop of props) {
                        if (!prop || !prop.name) {
                            continue;
                        }
                        const dosages = this.extractDosageOptionsFromName(prop.name);
                        if (!dosages || dosages.length === 0) {
                            continue;
                        }
                        const modifiers = this.extractModifierOptionsFromName(prop.name);
                        let formOptions = this.extractFormOptionsFromName(prop.name);
                        if (/\b(odt|orally[-\s]*disintegrat\w*|orodispers\w*|disintegrat\w*)\b/i.test(prop.name)) {
                            formOptions = [...new Set([...formOptions, 'ODT'])];
                        }
                        if (/\b(film|rectal|suppositor(y|ies))\b/i.test(prop.name)) {
                            formOptions = [...new Set([...formOptions, 'Tablet'])];
                        }

                        const genericName = this.extractGenericName(prop.name);
                        const tty = `${prop.tty || group.tty || ''}`.trim().toUpperCase();
                        let brandName = this.extractBrandName(prop.name);
                        if (!brandName && /(^|[^A-Z])(SBD|BPCK|GPCK)([^A-Z]|$)/.test(tty)) {
                            brandName = this.extractGenericName(prop.name);
                        }
                        const genericKey = this.normalizePredictionName(genericName);
                        const brandKey = this.normalizePredictionName(brandName);

                        if (genericName) {
                            for (const dosage of dosages) {
                                for (const modifier of modifiers) {
                                    for (const form of formOptions) {
                                        addOption(genericMap, genericKey || genericName.toLowerCase(), genericName, dosage, modifier, form);
                                    }
                                }
                            }
                        }
                        if (brandName) {
                            for (const dosage of dosages) {
                                for (const modifier of modifiers) {
                                    for (const form of formOptions) {
                                        addOption(brandMap, brandKey || brandName.toLowerCase(), brandName, dosage, modifier, form);
                                    }
                                }
                            }
                        }
                    }
                }

                const entries = [];
                for (const key of Object.keys(genericMap)) {
                    const item = genericMap[key];
                    entries.push({
                        rxcui,
                        nameType: 'Generic',
                        displayName: item.displayName,
                        dosageOptions: this.sortDosageOptions(Object.keys(item.dosageSet)),
                        modifierOptions: Object.keys(item.modifierSet).sort((a, b) => {
                            if (a === 'Standard/IR') {
                                return -1;
                            }
                            if (b === 'Standard/IR') {
                                return 1;
                            }
                            return a.localeCompare(b);
                        }),
                        formOptions: Object.keys(item.formSet).sort((a, b) => {
                            const preferred = { Tablet: 0, ODT: 1 };
                            const pa = Object.prototype.hasOwnProperty.call(preferred, a) ? preferred[a] : 100;
                            const pb = Object.prototype.hasOwnProperty.call(preferred, b) ? preferred[b] : 100;
                            if (pa !== pb) {
                                return pa - pb;
                            }
                            return a.localeCompare(b);
                        }),
                    });
                }
                for (const key of Object.keys(brandMap)) {
                    const item = brandMap[key];
                    entries.push({
                        rxcui,
                        nameType: 'Brand',
                        displayName: item.displayName,
                        dosageOptions: this.sortDosageOptions(Object.keys(item.dosageSet)),
                        modifierOptions: Object.keys(item.modifierSet).sort((a, b) => {
                            if (a === 'Standard/IR') {
                                return -1;
                            }
                            if (b === 'Standard/IR') {
                                return 1;
                            }
                            return a.localeCompare(b);
                        }),
                        formOptions: Object.keys(item.formSet).sort((a, b) => {
                            const preferred = { Tablet: 0, ODT: 1 };
                            const pa = Object.prototype.hasOwnProperty.call(preferred, a) ? preferred[a] : 100;
                            const pb = Object.prototype.hasOwnProperty.call(preferred, b) ? preferred[b] : 100;
                            if (pa !== pb) {
                                return pa - pb;
                            }
                            return a.localeCompare(b);
                        }),
                    });
                }

                if (entries.length > 0) {
                    debugAvatarLog('fetchRxNormNameDosageOptions finish', {
                        rxcui,
                        entryCount: entries.length,
                        labels: entries.slice(0, 8).map((item) => `${item.nameType}: ${item.displayName}`),
                    });
                    onDone(entries);
                    return;
                }

                const fallbackDosages = this.extractDosageOptionsFromName(fallbackName || '');
                if (fallbackName) {
                    debugAvatarLog('fetchRxNormNameDosageOptions fallback', { rxcui, fallbackName });
                    onDone([{
                        rxcui,
                        nameType: 'Generic',
                        displayName: fallbackName,
                        dosageOptions: fallbackDosages,
                        modifierOptions: ['Standard/IR'],
                        formOptions: this.extractFormOptionsFromName(fallbackName || ''),
                    }]);
                    return;
                }

                debugAvatarLog('fetchRxNormNameDosageOptions finish', { rxcui, entryCount: 0 });
                onDone([]);
            },
            () => {
                const fallbackDosages = this.extractDosageOptionsFromName(fallbackName || '');
                if (fallbackName) {
                    debugAvatarLog('fetchRxNormNameDosageOptions error-fallback', { rxcui, fallbackName });
                    onDone([{
                        rxcui,
                        nameType: 'Generic',
                        displayName: fallbackName,
                        dosageOptions: fallbackDosages,
                        modifierOptions: ['Standard/IR'],
                        formOptions: this.extractFormOptionsFromName(fallbackName || ''),
                    }]);
                    return;
                }
                debugAvatarLog('fetchRxNormNameDosageOptions error', { rxcui });
                onDone([]);
            }
        );
    }

    fetchOpenFdaScheduleByName(name, onDone) {
        const normalizedInput = this.stripNamePrefixes(name || '');
        const normalized = (normalizedInput || '').trim().toLowerCase();
        if (!normalized) {
            onDone(null);
            return;
        }

        const baseName = this.stripNamePrefixes((normalizedInput || '').split(/[,(]/)[0].trim());
        const canonicalKey = this.normalizePredictionName(baseName || normalizedInput || '').trim().toLowerCase() || normalized;

        if (Object.prototype.hasOwnProperty.call(this.scheduleLookupCache, normalized)) {
            onDone(this.scheduleLookupCache[normalized]);
            return;
        }
        if (!baseName) {
            this.scheduleLookupCache[normalized] = null;
            onDone(null);
            return;
        }
        if (Object.prototype.hasOwnProperty.call(this.scheduleLookupCache, canonicalKey)) {
            const cached = this.scheduleLookupCache[canonicalKey];
            this.scheduleLookupCache[normalized] = cached;
            onDone(cached);
            return;
        }
        if (this.scheduleLookupInflight[canonicalKey]) {
            this.scheduleLookupInflight[canonicalKey].push(onDone);
            return;
        }
        this.scheduleLookupInflight[canonicalKey] = [onDone];

        const finishLookup = (resolved) => {
            const listeners = this.scheduleLookupInflight[canonicalKey] || [];
            delete this.scheduleLookupInflight[canonicalKey];
            this.scheduleLookupCache[canonicalKey] = resolved;
            this.scheduleLookupCache[normalized] = resolved;
            for (const listener of listeners) {
                listener(resolved);
            }
        };

        const normalizeSchedule = (raw) => {
            const v = `${raw || ''}`.trim().toUpperCase();
            if (!v) {
                return null;
            }
            if (v === '2' || v === 'II' || v === 'C2' || v === 'CII' || v === 'SCHEDULE II') {
                return 'CII';
            }
            if (v === '3' || v === 'III' || v === 'C3' || v === 'CIII' || v === 'SCHEDULE III') {
                return 'CIII';
            }
            if (v === '4' || v === 'IV' || v === 'C4' || v === 'CIV' || v === 'SCHEDULE IV') {
                return 'CIV';
            }
            if (v === '5' || v === 'V' || v === 'C5' || v === 'CV' || v === 'SCHEDULE V') {
                return 'CV';
            }
            if (v === 'NOT CONTROLLED' || v === 'NONE') {
                return 'NOT_CONTROLLED';
            }
            return v;
        };
        const scheduleRank = { CII: 5, CIII: 4, CIV: 3, CV: 2, NOT_CONTROLLED: 1 };
        const betterSchedule = (candidate, current) => {
            if (!candidate) {
                return false;
            }
            if (!current) {
                return true;
            }
            const cr = Object.prototype.hasOwnProperty.call(scheduleRank, candidate) ? scheduleRank[candidate] : 0;
            const rr = Object.prototype.hasOwnProperty.call(scheduleRank, current) ? scheduleRank[current] : 0;
            return cr > rr;
        };

        const fields = [
            'generic_name',
            'brand_name',
            'openfda.generic_name',
            'openfda.brand_name',
        ];
        const rawVariants = [
            baseName,
            this.normalizePredictionName(baseName),
        ];
        const variants = [];
        for (const v of rawVariants) {
            const candidate = `${v || ''}`.trim();
            if (!candidate || candidate.length < 2) {
                continue;
            }
            if (!variants.includes(candidate)) {
                variants.push(candidate);
            }
        }

        let matchedAnyResult = false;
        let bestSchedule = null;
        const maxQueries = fields.length * variants.length;
        const runLookup = (queryIndex) => {
            if (queryIndex >= maxQueries) {
                finishLookup(bestSchedule || (matchedAnyResult ? 'NOT_CONTROLLED' : null));
                return;
            }

            const field = fields[queryIndex % fields.length];
            const variant = variants[Math.floor(queryIndex / fields.length)] || baseName;
            const escaped = variant.replace(/"/g, '\\"');
            const searchExpr = `${field}:"${escaped}"`;
            const url = `https://api.fda.gov/drug/ndc.json?search=${encodeURIComponent(searchExpr)}&limit=25`;

            this.requestJson(
                url,
                (payload) => {
                    const results = Array.isArray(payload.results) ? payload.results : [];
                    if (results.length > 0) {
                        matchedAnyResult = true;
                    }
                    for (const item of results) {
                        const normalizedItemSchedule = normalizeSchedule(item && item.dea_schedule);
                        if (betterSchedule(normalizedItemSchedule, bestSchedule)) {
                            bestSchedule = normalizedItemSchedule;
                        }
                        if (bestSchedule === 'CII') {
                            finishLookup(bestSchedule);
                            return;
                        }
                    }

                    runLookup(queryIndex + 1);
                },
                () => runLookup(queryIndex + 1)
            );
        };

        runLookup(0);
    }

    queueScheduleRefreshForMedication(med, delayMs = 700) {
        if (!med || !med.id) {
            return;
        }
        const key = med.id;
        if (this.scheduleRefreshTimers[key]) {
            GLib.source_remove(this.scheduleRefreshTimers[key]);
            delete this.scheduleRefreshTimers[key];
        }
        this.scheduleRefreshTimers[key] = GLib.timeout_add(GLib.PRIORITY_DEFAULT, Math.max(100, delayMs), () => {
            delete this.scheduleRefreshTimers[key];
            const live = this.medications.find((m) => m.id === med.id);
            if (!live) {
                return GLib.SOURCE_REMOVE;
            }
            const q = `${live.name || ''}`.trim();
            if (!q) {
                return GLib.SOURCE_REMOVE;
            }
            this.fetchOpenFdaScheduleByName(q, (schedule) => {
                const current = this.medications.find((m) => m.id === med.id);
                if (!current) {
                    return;
                }
                const resolvedSchedule2 = schedule === 'CII';
                if (current.schedule2 !== resolvedSchedule2) {
                    current.schedule2 = resolvedSchedule2;
                    this.persistData();
                    this.refreshDerivedViewsWithoutSetupList();
                }
            });
            return GLib.SOURCE_REMOVE;
        });
    }

    syncAllMedicationSchedulesFromApi() {
        for (const med of this.medications) {
            this.queueScheduleRefreshForMedication(med, 150);
        }
    }

    fetchApproximateRxNormTerm(term, onDone) {
        const t = `${term || ''}`.trim();
        if (!t) {
            onDone('');
            return;
        }
        const url = `https://rxnav.nlm.nih.gov/REST/approximateTerm.json?term=${encodeURIComponent(t)}&maxEntries=3`;
        this.requestJson(
            url,
            (payload) => {
                const candidates = (((payload || {}).approximateGroup || {}).candidate) || [];
                for (const candidate of candidates) {
                    const name = `${candidate && candidate.name ? candidate.name : ''}`.trim();
                    if (name) {
                        onDone(name);
                        return;
                    }
                }
                onDone('');
            },
            () => onDone('')
        );
    }

    lookupMedicationApi(query, onDone, triedApproximate = false) {
        const trimmed = (query || '').trim();
        if (!trimmed) {
            onDone(null, []);
            return;
        }
        debugAvatarLog('lookupMedicationApi start', { query: trimmed, triedApproximate });

        const url = `https://rxnav.nlm.nih.gov/REST/rxcui.json?name=${encodeURIComponent(trimmed)}&search=2`;
        this.requestJson(
            url,
            (payload) => {
                const ids = (((payload || {}).idGroup || {}).rxnormId || []).slice(0, 8);
                if (ids.length === 0) {
                    if (!triedApproximate) {
                        this.fetchApproximateRxNormTerm(trimmed, (approx) => {
                            const a = `${approx || ''}`.trim();
                            if (!a || a.toLowerCase() === trimmed.toLowerCase()) {
                                debugAvatarLog('lookupMedicationApi finish', { query: trimmed, resultCount: 0, reason: 'no-rxcui-no-approx' });
                                onDone(null, []);
                                return;
                            }
                            debugAvatarLog('lookupMedicationApi retry-approximate', { query: trimmed, approximate: a });
                            this.lookupMedicationApi(a, onDone, true);
                        });
                        return;
                    }
                    debugAvatarLog('lookupMedicationApi finish', { query: trimmed, resultCount: 0, reason: 'no-rxcui' });
                    onDone(null, []);
                    return;
                }

                const results = [];
                let pending = ids.length;

                const finishGroup = (entries) => {
                    if (entries && entries.length > 0) {
                        for (const entry of entries) {
                            results.push(entry);
                        }
                    }
                    pending -= 1;
                    if (pending === 0) {
                        results.sort((a, b) => {
                            const ad = Array.isArray(a.dosageOptions) ? a.dosageOptions.length : 0;
                            const bd = Array.isArray(b.dosageOptions) ? b.dosageOptions.length : 0;
                            if (ad !== bd) {
                                return bd - ad;
                            }
                            return `${a.displayName || ''}`.localeCompare(`${b.displayName || ''}`);
                        });
                        debugAvatarLog('lookupMedicationApi finish', {
                            query: trimmed,
                            resultCount: results.length,
                            labels: results.slice(0, 10).map((item) => `${item.nameType}: ${item.displayName}`),
                        });
                        onDone(null, results);
                    }
                };

                for (const rxcui of ids) {
                    debugAvatarLog('lookupMedicationApi rxcui', { query: trimmed, rxcui });
                    const propUrl = `https://rxnav.nlm.nih.gov/REST/rxcui/${encodeURIComponent(rxcui)}/properties.json`;
                    this.requestJson(
                        propUrl,
                        (propPayload) => {
                            const props = (propPayload || {}).properties;
                            if (!props || !props.name) {
                                debugAvatarLog('lookupMedicationApi missing-properties', { query: trimmed, rxcui });
                                finishGroup([]);
                                return;
                            }

                            const baseName = props.name;
                            debugAvatarLog('lookupMedicationApi properties', { query: trimmed, rxcui, baseName });
                            this.fetchRxNormNameDosageOptions(rxcui, baseName, (nameOptions) => {
                                if (!nameOptions || nameOptions.length === 0) {
                                    debugAvatarLog('lookupMedicationApi no-name-options', { query: trimmed, rxcui, baseName });
                                    finishGroup([]);
                                    return;
                                }
                                const entries = nameOptions.map((option) => ({
                                    ...option,
                                    schedule2: null,
                                    scheduleLabel: 'Unknown',
                                }));
                                debugAvatarLog('lookupMedicationApi enriched-options', {
                                    query: trimmed,
                                    rxcui,
                                    count: entries.length,
                                    labels: entries.slice(0, 8).map((item) => `${item.nameType}: ${item.displayName}`),
                                    scheduleSource: 'deferred',
                                });
                                finishGroup(entries);
                            });
                        },
                        () => {
                            debugAvatarLog('lookupMedicationApi properties-error', { query: trimmed, rxcui });
                            finishGroup([]);
                        }
                    );
                }
            },
            (err) => {
                debugAvatarLog('lookupMedicationApi error', { query: trimmed, error: `${err || 'Lookup failed'}` });
                onDone(err || 'Lookup failed', []);
            }
        );
    }

    buildHeader() {
        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 10 });
        wrap.add_css_class('header-wrap');

        const titleRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 10 });

        const titleBlock = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, hexpand: true });

        const title = new Gtk.Label({ label: APP_DISPLAY_NAME, halign: Gtk.Align.START });
        title.add_css_class('title-main');
        titleBlock.append(title);

        const actionButtons = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8, valign: Gtk.Align.CENTER });

        this.updateDbBtn = new Gtk.Button({ label: 'Update Med DB', valign: Gtk.Align.CENTER });
        this.updateDbBtn.add_css_class('pill-btn');
        this.updateDbBtn.connect('clicked', () => {
            this.updateMedicationNameDatabase();
        });

        this.settingsBtn = new Gtk.Button({ label: 'Settings', valign: Gtk.Align.CENTER });
        this.settingsBtn.add_css_class('pill-btn');
        this.settingsBtn.connect('clicked', () => {
            this.showSecuritySettingsDialog();
        });

        this.pillConfigBtn = new Gtk.Button({ label: 'Pill Configuration', valign: Gtk.Align.CENTER });
        this.pillConfigBtn.add_css_class('pill-btn');
        this.pillConfigBtn.connect('clicked', () => {
            this.setScreenByName('setup');
        });

        actionButtons.append(this.settingsBtn);
        actionButtons.append(this.pillConfigBtn);
        actionButtons.append(this.updateDbBtn);

        titleRow.append(titleBlock);
        titleRow.append(actionButtons);

        const stepperRow = this.buildStepperRow();

        const statsRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 12 });
        this.totalPillsCard = this.makeStatCard('Total Pills On Hand', '0');
        this.minDaysCard = this.makeStatCard('Get Pills Before', 'N/A');
        this.reminderCountCard = this.makeStatCard('Upcoming Reminder Items', '0');
        statsRow.append(this.totalPillsCard.box);
        statsRow.append(this.minDaysCard.box);
        statsRow.append(this.reminderCountCard.box);

        wrap.append(titleRow);
        wrap.append(stepperRow);
        wrap.append(statsRow);

        return wrap;
    }

    resolveMedicationNamesOutputPath() {
        const cwd = GLib.get_current_dir();
        const scriptsDir = GLib.build_filenamev([cwd, 'scripts']);
        try {
            const scriptsFile = Gio.File.new_for_path(scriptsDir);
            if (scriptsFile.query_exists(null)) {
                return GLib.build_filenamev([scriptsDir, 'medication_names.txt']);
            }
        } catch (_err) {
            // Fall through to cwd.
        }
        return GLib.build_filenamev([cwd, 'medication_names.txt']);
    }

    rebuildPredictionDatabaseFromNamesFile() {
        this.initializePredictionDatabase();
        const resetRes = this.runSqliteSync(`
BEGIN TRANSACTION;
DELETE FROM med_names;
DELETE FROM app_meta WHERE key IN ('medication_names_file_mtime', 'medication_names_file_path');
COMMIT;
`);
        if (!resetRes.ok) {
            print(`Failed resetting prediction names in ${APP_DB_FILE}: ${resetRes.stderr}`);
        }
        const legacyNamesFile = Gio.File.new_for_path(LEGACY_NAMES_DB_FILE);
        try {
            if (LEGACY_NAMES_DB_FILE !== APP_DB_FILE && legacyNamesFile.query_exists(null)) {
                legacyNamesFile.delete(null);
            }
        } catch (err) {
            print(`Failed removing legacy names DB ${LEGACY_NAMES_DB_FILE}: ${err.message}`);
        }
        this.syncPredictionNamesFromMedications();
    }

    importPredictionNamesFileToDatabase(filePath) {
        const sourcePath = `${filePath || this.namesFilePath || ''}`.trim();
        if (!sourcePath) {
            return { ok: false, count: 0, error: 'No source file path provided' };
        }

        this.initializePredictionDatabase();
        const resetRes = this.runSqliteSync(`
BEGIN TRANSACTION;
DELETE FROM med_names;
DELETE FROM app_meta WHERE key IN ('names_file_mtime', 'medication_names_file_mtime', 'medication_names_file_path');
COMMIT;
`);
        if (!resetRes.ok) {
            return { ok: false, count: 0, error: resetRes.stderr || 'Failed resetting local medication DB' };
        }

        this.namesFilePath = sourcePath;
        const values = [];
        for (const seedName of SEED_MEDICATION_NAMES) {
            const t = `${seedName || ''}`.trim();
            if (t) {
                values.push(t);
            }
        }
        for (const name of this.readMedicationNamesFile()) {
            values.push(name);
        }
        for (const med of this.medications) {
            const t = `${med && med.name ? med.name : ''}`.trim();
            if (t) {
                values.push(t);
            }
        }

        this.insertPredictionNamesBulk(values);
        const currentMtime = this.getFileMtime(sourcePath);
        if (currentMtime) {
            this.setPredictionMeta('names_file_mtime', currentMtime);
            this.setPredictionMeta('medication_names_file_mtime', currentMtime);
        }
        this.setPredictionMeta('medication_names_file_path', sourcePath);

        const countRes = this.runSqliteSync('SELECT COUNT(*) FROM med_names;');
        const count = countRes.ok ? Math.max(0, Number(`${countRes.stdout || ''}`.trim()) || 0) : 0;
        return { ok: true, count, error: '' };
    }

    getAvatarRefreshMedicationNames() {
        const names = [];
        const seen = {};
        for (const med of this.medications) {
            const text = `${med && med.name ? med.name : ''}`.trim();
            if (!text) {
                continue;
            }
            const key = text.toLowerCase();
            if (seen[key]) {
                continue;
            }
            seen[key] = true;
            names.push(text);
        }
        return names.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
    }

    refreshAvatarMatchCacheForCurrentMedications(onProgress, onDone) {
        const medicationNames = this.getAvatarRefreshMedicationNames();
        const total = medicationNames.length;
        if (typeof onProgress === 'function') {
            onProgress(0, total, total === 0 ? '' : medicationNames[0]);
        }
        if (total === 0) {
            onDone(0, 0);
            return;
        }

        let index = 0;
        let refreshed = 0;
        const runNext = () => {
            if (index >= total) {
                onDone(refreshed, total);
                return;
            }

            const name = medicationNames[index];
            const cacheKey = name.toLowerCase();
            delete this.avatarLookupCache[cacheKey];
            delete this.avatarLookupInflight[cacheKey];
            if (typeof onProgress === 'function') {
                onProgress(index, total, name);
            }

            this.fetchAvatarCandidatesByName(name, () => {
                refreshed += 1;
                index += 1;
                if (typeof onProgress === 'function') {
                    onProgress(index, total, index < total ? medicationNames[index] : '');
                }
                runNext();
            });
        };

        runNext();
    }

    readSubprocessLines(stream, onLine, onDone) {
        if (!stream) {
            onDone();
            return;
        }
        const baseStream = typeof stream.fd === 'number'
            ? GioUnix.InputStream.new(stream.fd, false)
            : stream;
        const input = new Gio.DataInputStream({ base_stream: baseStream });
        const pump = () => {
            input.read_line_async(GLib.PRIORITY_DEFAULT, null, (_input, result) => {
                try {
                    const [line] = input.read_line_finish_utf8(result);
                    if (line === null) {
                        onDone();
                        return;
                    }
                    if (typeof onLine === 'function') {
                        onLine(`${line}`);
                    }
                    pump();
                } catch (err) {
                    onDone(err);
                }
            });
        };
        pump();
    }

    updateMedicationNameDatabase() {
        const scriptPath = GLib.build_filenamev([GLib.get_current_dir(), 'scripts', 'build-medication-names.sh']);
        const scriptFile = Gio.File.new_for_path(scriptPath);
        if (!scriptFile.query_exists(null)) {
            const dialog = new Gtk.MessageDialog({
                transient_for: this.window,
                modal: true,
                message_type: Gtk.MessageType.ERROR,
                buttons: Gtk.ButtonsType.CLOSE,
                text: `Missing script: ${scriptPath}`,
            });
            dialog.connect('response', () => dialog.close());
            dialog.present();
            return;
        }

        const outputPath = this.resolveMedicationNamesOutputPath();
        const progressDialog = new Gtk.Dialog({
            transient_for: this.window,
            modal: true,
            title: 'Updating Medication Database',
        });
        progressDialog.set_default_size(520, 180);

        const content = progressDialog.get_content_area();
        const box = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 10,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
        });
        const statusLabel = new Gtk.Label({
            label: 'Downloading latest medication names from openFDA. This may take a minute...',
            xalign: 0,
            wrap: true,
        });
        statusLabel.add_css_class('panel-hint');
        const progressLabel = new Gtk.Label({
            label: '0 medications processed',
            xalign: 0,
            wrap: true,
        });
        progressLabel.add_css_class('panel-hint');
        const bitrateLabel = new Gtk.Label({
            label: 'API bitrate: waiting for first download sample',
            xalign: 0,
            wrap: true,
        });
        bitrateLabel.add_css_class('panel-hint');
        const bytesLabel = new Gtk.Label({
            label: 'API bytes downloaded: 0 B',
            xalign: 0,
            wrap: true,
        });
        bytesLabel.add_css_class('panel-hint');
        const spinner = new Gtk.Spinner({ spinning: true, halign: Gtk.Align.START });
        const closeBtn = new Gtk.Button({ label: 'Close', halign: Gtk.Align.CENTER });
        closeBtn.add_css_class('pill-btn');
        closeBtn.set_sensitive(false);
        closeBtn.connect('clicked', () => progressDialog.close());
        box.append(statusLabel);
        box.append(progressLabel);
        box.append(bitrateLabel);
        box.append(bytesLabel);
        box.append(spinner);
        box.append(closeBtn);
        content.append(box);

        if (this.updateDbBtn) {
            this.updateDbBtn.set_sensitive(false);
        }

        let proc;
        try {
            proc = Gio.Subprocess.new(
                [scriptPath, outputPath],
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
        } catch (err) {
            statusLabel.set_label(`Failed to start updater: ${err.message}`);
            spinner.set_spinning(false);
            closeBtn.set_sensitive(true);
            if (this.updateDbBtn) {
                this.updateDbBtn.set_sensitive(true);
            }
            progressDialog.present();
            return;
        }

        const stderrLines = [];
        let stdoutClosed = false;
        let stderrClosed = false;
        let waitFinished = false;
        let success = false;
        let waitError = '';
        const maybeFinish = () => {
            if (!stdoutClosed || !stderrClosed || !waitFinished) {
                return;
            }
            if (success) {
                this.namesFilePath = outputPath;
                const importResult = this.importPredictionNamesFileToDatabase(outputPath);
                if (!importResult.ok) {
                    statusLabel.set_label(`Medication DB download finished, but local import failed:\n${importResult.error}`);
                    progressLabel.set_label('Local DB import failed');
                    bitrateLabel.set_label('API bitrate: unavailable');
                    bytesLabel.set_label('API bytes downloaded: import incomplete');
                    spinner.set_spinning(false);
                    closeBtn.set_sensitive(true);
                    if (this.updateDbBtn) {
                        this.updateDbBtn.set_sensitive(true);
                    }
                    return;
                }
                statusLabel.set_label(`Medication DB downloaded and imported locally.\nSource: ${outputPath}\nLocal DB: ${APP_DB_FILE}`);
                progressLabel.set_label(`${formatWholeNumber(importResult.count)} local medication names stored`);
                bitrateLabel.set_label('API bitrate: final openFDA sample captured');
                bytesLabel.set_label('API bytes downloaded: final openFDA total captured');
                spinner.set_spinning(false);
                closeBtn.set_sensitive(true);
                if (this.updateDbBtn) {
                    this.updateDbBtn.set_sensitive(true);
                }
                return;
            } else {
                const errText = (waitError || stderrLines.join('\n') || 'Unknown updater error').trim();
                statusLabel.set_label(`Update failed:\n${errText.slice(0, 1200)}`);
            }

            progressLabel.set_label('0 medications processed');
            bitrateLabel.set_label('API bitrate: unavailable');
            bytesLabel.set_label('API bytes downloaded: unavailable');
            spinner.set_spinning(false);
            closeBtn.set_sensitive(true);
            if (this.updateDbBtn) {
                this.updateDbBtn.set_sensitive(true);
            }
        };

        this.readSubprocessLines(
            proc.get_stdout_pipe(),
            (line) => {
                const text = `${line || ''}`.trim();
                if (!text) {
                    return;
                }
                const processedMatch = text.match(/Medications processed:\s*([0-9]+)/i);
                if (processedMatch) {
                    progressLabel.set_label(`${formatWholeNumber(processedMatch[1])} medications processed`);
                    return;
                }
                const bitrateMatch = text.match(/API bitrate:\s*(.+)$/i);
                if (bitrateMatch) {
                    bitrateLabel.set_label(`API bitrate: ${bitrateMatch[1].trim()}`);
                    return;
                }
                const bytesMatch = text.match(/API bytes downloaded:\s*([0-9]+)/i);
                if (bytesMatch) {
                    bytesLabel.set_label(`API bytes downloaded: ${formatByteCount(bytesMatch[1])} (${formatWholeNumber(bytesMatch[1])} bytes)`);
                    return;
                }
                statusLabel.set_label(text);
            },
            (_err) => {
                stdoutClosed = true;
                maybeFinish();
            }
        );

        this.readSubprocessLines(
            proc.get_stderr_pipe(),
            (line) => {
                const text = `${line || ''}`.trim();
                if (!text) {
                    return;
                }
                stderrLines.push(text);
            },
            (_err) => {
                stderrClosed = true;
                maybeFinish();
            }
        );

        proc.wait_check_async(null, (p, result) => {
            try {
                success = p.wait_check_finish(result);
            } catch (err) {
                waitError = err.message;
                success = false;
            }
            waitFinished = true;
            maybeFinish();
        });

        progressDialog.present();
    }

    buildStepperRow() {
        const row = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 10, hexpand: true });
        row.add_css_class('stepper-row');

        const lampBar = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8, hexpand: true, halign: Gtk.Align.CENTER });
        const stepDisplayOrder = ['dashboard', 'medications', 'change-pill-totals', 'pill-history'];

        const screenLabels = {
            dashboard: 'Dashboard',
            medications: 'Medications',
            'change-pill-totals': 'Change Pill Totals',
            'pill-history': 'History',
        };

        this.stepButtons = stepDisplayOrder.map((name) => {
            const index = SCREEN_ORDER.indexOf(name);
            const btn = new Gtk.Button({ label: screenLabels[name] });
            btn.add_css_class('step-lamp');
            btn.connect('clicked', () => this.setScreenByIndex(index));
            lampBar.append(btn);
            return { btn, index };
        });

        row.append(lampBar);

        return row;
    }

    makeStatCard(labelText, valueText) {
        const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4, hexpand: true });
        box.add_css_class('stat-card');

        const label = new Gtk.Label({ label: labelText, halign: Gtk.Align.START });
        label.add_css_class('stat-label');

        const value = new Gtk.Label({ label: valueText, halign: Gtk.Align.START });
        value.add_css_class('stat-value');

        box.append(label);
        box.append(value);

        return { box, value };
    }

    buildSetupScreen() {
        const panel = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 12,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
            vexpand: true,
            hexpand: true,
        });
        panel.add_css_class('panel-shell');

        const title = new Gtk.Label({ label: 'Setup Your Medications', halign: Gtk.Align.START });
        title.add_css_class('panel-title');

        panel.append(title);

        const setupStepper = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const step1Btn = new Gtk.Button({ label: 'Daily Times' });
        step1Btn.add_css_class('step-lamp');
        step1Btn.connect('clicked', () => this.setSetupStep(0));
        const step2Btn = new Gtk.Button({ label: 'Pharmacies' });
        step2Btn.add_css_class('step-lamp');
        step2Btn.connect('clicked', () => this.setSetupStep(1));
        const step3Btn = new Gtk.Button({ label: 'Assign Medications' });
        step3Btn.add_css_class('step-lamp');
        step3Btn.connect('clicked', () => this.setSetupStep(2));
        const step4Btn = new Gtk.Button({ label: 'Pill Avatars' });
        step4Btn.add_css_class('step-lamp');
        step4Btn.connect('clicked', () => this.setSetupStep(3));
        const step5Btn = new Gtk.Button({ label: 'Supply Counts' });
        step5Btn.add_css_class('step-lamp');
        step5Btn.connect('clicked', () => this.setSetupStep(4));
        const step6Btn = new Gtk.Button({ label: 'Reminder Timing' });
        step6Btn.add_css_class('step-lamp');
        step6Btn.connect('clicked', () => this.setSetupStep(5));
        this.setupStepButtons = [step1Btn, step2Btn, step3Btn, step4Btn, step5Btn, step6Btn];
        setupStepper.append(step1Btn);
        setupStepper.append(step2Btn);
        setupStepper.append(step3Btn);
        setupStepper.append(step4Btn);
        setupStepper.append(step5Btn);
        setupStepper.append(step6Btn);
        panel.append(setupStepper);

        this.setupStack = new Gtk.Stack({
            hexpand: true,
            vexpand: true,
            transition_type: Gtk.StackTransitionType.CROSSFADE,
            transition_duration: 180,
        });
        this.setupStack.add_named(this.buildSetupTimesStep(), 'times');
        this.setupStack.add_named(this.buildSetupPharmaciesStep(), 'pharmacies');
        this.setupStack.add_named(this.buildSetupAssignmentStep(), 'assign');
        this.setupStack.add_named(this.buildSetupAvatarStep(), 'avatars');
        this.setupStack.add_named(this.buildSetupCountsStep(), 'counts');
        this.setupStack.add_named(this.buildSetupReminderTimingStep(), 'reminders');
        panel.append(this.setupStack);
        this.setSetupStep(this.setupStepIndex);

        return panel;
    }

    buildSetupTimesStep() {
        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 10, vexpand: true, hexpand: true });
        wrap.add_css_class('editor-frame');

        const title = new Gtk.Label({ label: 'Daily Pill Times', xalign: 0 });
        title.add_css_class('panel-title');
        const hint = new Gtk.Label({
            label: 'Define the standard times first. You will assign these to each medication in Assign Medications.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        const addRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const timeEntry = new Gtk.Entry({ hexpand: true });
        timeEntry.set_placeholder_text('HH:MM (24-hour, e.g. 08:00)');
        const addBtn = new Gtk.Button({ label: 'Add Time' });
        addBtn.add_css_class('pill-btn');
        const status = new Gtk.Label({ label: '', xalign: 0, wrap: true });
        status.add_css_class('panel-hint');

        const doAdd = () => {
            const normalized = normalizeTimeValue(timeEntry.get_text());
            if (!normalized) {
                status.set_label('Enter a valid time like 08:00 or 21:30.');
                return;
            }
            if (this.globalDoseTimes.includes(normalized)) {
                status.set_label(`${normalized} is already in the list.`);
                return;
            }
            this.globalDoseTimes = this.normalizeGlobalDoseTimes([...this.globalDoseTimes, normalized]);
            this.pruneMedicationTimesAgainstGlobal();
            this.persistData();
            this.refreshAll();
            status.set_label(`Added ${normalized}.`);
            timeEntry.set_text('');
        };
        addBtn.connect('clicked', doAdd);
        timeEntry.connect('activate', doAdd);

        addRow.append(timeEntry);
        addRow.append(addBtn);

        this.setupTimesList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: false, valign: Gtk.Align.START });
        this.setupTimesList.add_css_class('med-list');
        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.setupTimesList);

        wrap.append(title);
        wrap.append(hint);
        wrap.append(addRow);
        wrap.append(status);
        wrap.append(scroll);
        this.refreshGlobalTimesList();
        return wrap;
    }

    buildSetupAssignmentStep() {
        const split = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 12, vexpand: true, hexpand: true });

        const lookupFrame = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, vexpand: true, hexpand: true });
        lookupFrame.add_css_class('editor-frame');
        lookupFrame.append(new Gtk.Label({ label: 'Medication Select', xalign: 0, css_classes: ['panel-title'] }));
        const lookupBlock = this.buildSetupLookupBlock();
        lookupFrame.append(lookupBlock);

        const selectedFrame = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, vexpand: true, hexpand: true });
        selectedFrame.add_css_class('editor-frame');
        selectedFrame.append(new Gtk.Label({ label: 'Selected Medications (times + pharmacy + cadence + PRN)', xalign: 0, css_classes: ['panel-title'] }));

        this.setupMedList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.setupMedList.add_css_class('med-list');

        const selectedScroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(selectedScroll);
        selectedScroll.set_child(this.setupMedList);
        this.setupMedScroll = selectedScroll;
        selectedFrame.append(selectedScroll);

        split.append(lookupFrame);
        split.append(selectedFrame);
        return split;
    }

    buildSetupPharmaciesStep() {
        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 10, vexpand: true, hexpand: true });
        wrap.add_css_class('editor-frame');

        const title = new Gtk.Label({ label: 'Set Up Pharmacies', xalign: 0 });
        title.add_css_class('panel-title');
        const hint = new Gtk.Label({
            label: 'Add each pharmacy, whether it delivers to the door, and default lead times for standard and Schedule II medications. You can fine-tune reminder timing per medication later.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        const addBtn = new Gtk.Button({ label: 'Add Pharmacy' });
        addBtn.add_css_class('pill-btn');
        addBtn.connect('clicked', () => {
            this.pharmacies.push(defaultPharmacy(`Pharmacy ${this.pharmacies.length + 1}`));
            this.persistData();
            this.refreshAll();
        });

        this.setupPharmaciesList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.setupPharmaciesList.add_css_class('med-list');
        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.setupPharmaciesList);
        this.setupPharmaciesScroll = scroll;

        wrap.append(title);
        wrap.append(hint);
        wrap.append(addBtn);
        wrap.append(scroll);
        this.refreshSetupPharmaciesList();
        return wrap;
    }

    buildSetupAvatarStep() {
        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, vexpand: true, hexpand: true });
        wrap.add_css_class('editor-frame');

        const title = new Gtk.Label({ label: 'Create Medication Avatars', xalign: 0 });
        title.add_css_class('panel-title');
        const hint = new Gtk.Label({
            label: 'Fine-tune the visual avatar for each medication. You can pick an API match for a brand/manufacturer-style appearance, or switch to Custom and set the shape, colors, and markings yourself.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        this.setupAvatarList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.setupAvatarList.add_css_class('med-list');
        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.setupAvatarList);
        this.setupAvatarScroll = scroll;

        wrap.append(title);
        wrap.append(hint);
        wrap.append(scroll);
        this.refreshSetupAvatarList();
        return wrap;
    }

    buildSetupCountsStep() {
        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, vexpand: true, hexpand: true });
        wrap.add_css_class('editor-frame');

        const title = new Gtk.Label({ label: 'Assign Pill Counts', xalign: 0 });
        title.add_css_class('panel-title');
        const hint = new Gtk.Label({
            label: 'Set current pills on hand or remaining days for each medication. This directly drives totals and runout timing.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        this.setupCountsList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.setupCountsList.add_css_class('med-list');
        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.setupCountsList);
        this.setupCountsScroll = scroll;

        wrap.append(title);
        wrap.append(hint);
        wrap.append(scroll);
        this.refreshSetupCountsList();
        return wrap;
    }

    buildSetupReminderTimingStep() {
        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, vexpand: true, hexpand: true });
        wrap.add_css_class('editor-frame');

        const title = new Gtk.Label({ label: 'Set Reminder Timing', xalign: 0 });
        title.add_css_class('panel-title');
        const hint = new Gtk.Label({
            label: 'As a final setup step, choose how many days before runout each reminder should fire for each medication.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        this.setupReminderTimingList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.setupReminderTimingList.add_css_class('med-list');
        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.setupReminderTimingList);
        this.setupReminderTimingScroll = scroll;

        wrap.append(title);
        wrap.append(hint);
        wrap.append(scroll);
        this.refreshSetupReminderTimingList();
        return wrap;
    }

    refreshGlobalTimesList() {
        if (!this.setupTimesList) {
            return;
        }
        this.clearListBox(this.setupTimesList);

        if (!this.globalDoseTimes || this.globalDoseTimes.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No daily times yet. Add at least one time in Daily Times.',
                xalign: 0,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.setupTimesList.append(row);
            return;
        }

        for (const time of this.globalDoseTimes) {
            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 8,
                valign: Gtk.Align.START,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            });
            const label = new Gtk.Label({ label: time, xalign: 0, hexpand: true, valign: Gtk.Align.CENTER });
            label.add_css_class('med-row-title');
            const removeBtn = new Gtk.Button({ label: 'Remove', valign: Gtk.Align.CENTER });
            removeBtn.add_css_class('destructive-action');
            removeBtn.add_css_class('pill-btn');
            removeBtn.connect('clicked', () => {
                this.globalDoseTimes = this.globalDoseTimes.filter((t) => t !== time);
                this.pruneMedicationTimesAgainstGlobal();
                this.persistData();
                this.refreshAll();
            });
            shell.append(label);
            shell.append(removeBtn);
            row.set_child(shell);
            this.setupTimesList.append(row);
        }
    }

    refreshSetupPharmaciesList() {
        if (!this.setupPharmaciesList) {
            return;
        }

        let previousScrollY = null;
        if (this.setupPharmaciesScroll) {
            const vadj = this.setupPharmaciesScroll.get_vadjustment();
            previousScrollY = vadj ? vadj.get_value() : null;
        }

        this.clearListBox(this.setupPharmaciesList);
        if (this.pharmacies.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No pharmacies yet. Add one in Pharmacies.',
                xalign: 0,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.setupPharmaciesList.append(row);
            return;
        }

        for (const pharmacy of this.pharmacies) {
            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 10,
                valign: Gtk.Align.START,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            });

            const nameWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, hexpand: true });
            const nameLabel = new Gtk.Label({ label: 'Pharmacy name', xalign: 0 });
            nameLabel.add_css_class('panel-hint');
            const nameEntry = new Gtk.Entry({ text: pharmacy.name || '', hexpand: true });
            let lastCommittedName = pharmacy.name || 'Unnamed Pharmacy';
            const commitPharmacyNameRefresh = () => {
                const nextName = pharmacy.name || 'Unnamed Pharmacy';
                if (nextName === lastCommittedName) {
                    return;
                }
                lastCommittedName = nextName;
                this.refreshDerivedViews();
            };
            nameEntry.connect('changed', (w) => {
                pharmacy.name = (w.get_text() || '').trim() || 'Unnamed Pharmacy';
                this.persistData();
            });
            nameEntry.connect('activate', () => commitPharmacyNameRefresh());
            nameEntry.connect('notify::has-focus', (w) => {
                if (!w.has_focus) {
                    commitPharmacyNameRefresh();
                }
            });
            nameWrap.append(nameLabel);
            nameWrap.append(nameEntry);

            const deliveryWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
            const deliveryLabel = new Gtk.Label({ label: 'Delivery', xalign: 0 });
            deliveryLabel.add_css_class('panel-hint');
            const deliverySwitch = new Gtk.Switch({ active: !!pharmacy.isDelivery });
            deliverySwitch.connect('state-set', (_sw, state) => {
                pharmacy.isDelivery = state;
                this.persistData();
                this.refreshDerivedViews();
                return false;
            });
            deliveryWrap.append(deliveryLabel);
            deliveryWrap.append(deliverySwitch);

            const standardWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
            const standardLabel = new Gtk.Label({ label: 'Standard lead days', xalign: 0 });
            standardLabel.add_css_class('panel-hint');
            const standardSpin = new Gtk.SpinButton({
                adjustment: new Gtk.Adjustment({
                    lower: 0,
                    upper: 30,
                    step_increment: 1,
                    page_increment: 3,
                    value: Math.max(0, Math.round(Number(pharmacy.standardLeadDays) || 1)),
                }),
                numeric: true,
                digits: 0,
                width_chars: 4,
            });
            standardSpin.connect('value-changed', (w) => {
                pharmacy.standardLeadDays = Math.max(0, Math.round(w.get_value()));
                this.persistData();
                this.refreshDerivedViews();
            });
            standardWrap.append(standardLabel);
            standardWrap.append(standardSpin);

            const schedule2Wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
            const schedule2Label = new Gtk.Label({ label: 'Schedule II lead days', xalign: 0 });
            schedule2Label.add_css_class('panel-hint');
            const schedule2Spin = new Gtk.SpinButton({
                adjustment: new Gtk.Adjustment({
                    lower: 0,
                    upper: 30,
                    step_increment: 1,
                    page_increment: 3,
                    value: Math.max(0, Math.round(Number(pharmacy.schedule2LeadDays) || 3)),
                }),
                numeric: true,
                digits: 0,
                width_chars: 4,
            });
            schedule2Spin.connect('value-changed', (w) => {
                pharmacy.schedule2LeadDays = Math.max(0, Math.round(w.get_value()));
                this.persistData();
                this.refreshDerivedViews();
            });
            schedule2Wrap.append(schedule2Label);
            schedule2Wrap.append(schedule2Spin);

            const removeBtn = new Gtk.Button({ label: 'Remove' });
            removeBtn.add_css_class('destructive-action');
            removeBtn.add_css_class('pill-btn');
            removeBtn.set_sensitive(this.pharmacies.length > 1);
            removeBtn.connect('clicked', () => {
                const removedId = pharmacy.id;
                this.pharmacies = this.pharmacies.filter((candidate) => candidate.id !== removedId);
                const fallback = this.pharmacies[0] || null;
                for (const med of this.medications) {
                    if (med.pharmacyId === removedId) {
                        med.pharmacyId = fallback ? fallback.id : '';
                    }
                }
                this.persistData();
                this.refreshAll();
            });

            shell.append(nameWrap);
            shell.append(deliveryWrap);
            shell.append(standardWrap);
            shell.append(schedule2Wrap);
            shell.append(removeBtn);
            row.set_child(shell);
            this.setupPharmaciesList.append(row);
        }

        if (this.setupPharmaciesScroll && previousScrollY !== null) {
            const restoreY = previousScrollY;
            GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
                if (!this.setupPharmaciesScroll) {
                    return GLib.SOURCE_REMOVE;
                }
                const vadj = this.setupPharmaciesScroll.get_vadjustment();
                if (vadj) {
                    const min = vadj.get_lower();
                    const max = Math.max(min, vadj.get_upper() - vadj.get_page_size());
                    vadj.set_value(clamp(restoreY, min, max));
                }
                return GLib.SOURCE_REMOVE;
            });
        }
    }

    refreshSetupCountsList() {
        if (!this.setupCountsList) {
            return;
        }

        let previousScrollY = null;
        if (this.setupCountsScroll) {
            const vadj = this.setupCountsScroll.get_vadjustment();
            previousScrollY = vadj ? vadj.get_value() : null;
        }

        this.clearListBox(this.setupCountsList);
        if (this.medications.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No medications selected yet.',
                xalign: 0,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.setupCountsList.append(row);
            return;
        }

        for (const med of this.medications) {
            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 10,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            });
            const label = new Gtk.Label({
                label: this.medicationUsesDosage(med)
                    ? `${med.name} (${med.dosage || 'No dosage'})`
                    : `${med.name}`,
                xalign: 0,
                hexpand: true,
                wrap: true,
            });
            label.add_css_class('med-row-title');
            const titleWrap = this.makeMedicationNameWithAvatar(med, label);

            const spin = new Gtk.SpinButton({
                adjustment: new Gtk.Adjustment({
                    lower: 0,
                    upper: 100000,
                    step_increment: 1,
                    page_increment: 10,
                    value: this.getMedicationSupplyAmount(med),
                }),
                numeric: true,
                digits: 0,
                width_chars: 8,
            });
            const applyBtn = new Gtk.Button({ label: 'Apply' });
            applyBtn.add_css_class('pill-btn');
            this.setUniformControlHeight(applyBtn);

            const syncApplyButton = () => {
                const nextAmount = Math.max(0, Math.round(Number(spin.get_value()) || 0));
                const currentAmount = this.getMedicationSupplyAmount(med);
                applyBtn.set_sensitive(nextAmount !== currentAmount);
            };
            spin.connect('value-changed', syncApplyButton);
            applyBtn.connect('clicked', () => {
                if (!this.setMedicationSupplyAmountWithHistory(med, spin.get_value(), 'manual-adjustment')) {
                    syncApplyButton();
                    return;
                }
                this.persistData();
                this.refreshDerivedViewsWithoutSetupList();
            });
            syncApplyButton();

            const fieldWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, valign: Gtk.Align.START });
            const fieldLabel = new Gtk.Label({
                label: this.medicationUsesDaySupply(med) ? 'Current days remaining' : 'Current pills on hand',
                xalign: 0,
            });
            fieldLabel.add_css_class('panel-hint');
            fieldWrap.append(fieldLabel);
            const controlRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
            controlRow.append(spin);
            controlRow.append(applyBtn);
            fieldWrap.append(controlRow);

            shell.append(titleWrap);
            shell.append(fieldWrap);
            row.set_child(shell);
            this.setupCountsList.append(row);
        }

        if (this.setupCountsScroll && previousScrollY !== null) {
            const restoreY = previousScrollY;
            GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
                if (!this.setupCountsScroll) {
                    return GLib.SOURCE_REMOVE;
                }
                const vadj = this.setupCountsScroll.get_vadjustment();
                if (vadj) {
                    const min = vadj.get_lower();
                    const max = Math.max(min, vadj.get_upper() - vadj.get_page_size());
                    vadj.set_value(clamp(restoreY, min, max));
                }
                return GLib.SOURCE_REMOVE;
            });
        }
    }

    refreshSetupReminderTimingList() {
        if (!this.setupReminderTimingList) {
            return;
        }

        let previousScrollY = null;
        if (this.setupReminderTimingScroll) {
            const vadj = this.setupReminderTimingScroll.get_vadjustment();
            previousScrollY = vadj ? vadj.get_value() : null;
        }

        this.clearListBox(this.setupReminderTimingList);
        if (this.medications.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No medications selected yet.',
                xalign: 0,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.setupReminderTimingList.append(row);
            return;
        }

        for (const med of this.medications) {
            const reminderLeadDays = this.ensureMedicationReminderLeadDays(med);
            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 8,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            });

            const label = new Gtk.Label({
                label: this.medicationUsesDosage(med)
                    ? `${med.name} (${med.dosage || 'No dosage'})`
                    : `${med.name}`,
                xalign: 0,
                hexpand: true,
                wrap: true,
            });
            label.add_css_class('med-row-title');
            const titleWrap = this.makeMedicationNameWithAvatar(med, label);
            shell.append(titleWrap);

            const remindersPopoverBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6, margin_top: 8, margin_bottom: 8, margin_start: 8, margin_end: 8 });
            const remindersMenu = new Gtk.MenuButton({ label: 'Reminders' });
            remindersMenu.add_css_class('pill-btn');
            const remindersPopover = new Gtk.Popover();
            remindersPopover.set_autohide(true);
            remindersPopover.set_child(remindersPopoverBox);
            remindersMenu.set_popover(remindersPopover);

            const hint = new Gtk.Label({
                label: 'Days before this medication runs out.',
                xalign: 0,
                wrap: true,
            });
            hint.add_css_class('panel-hint');
            remindersPopoverBox.append(hint);

            const appendReminderSpin = (labelText, key, fallbackValue = 0) => {
                const controlRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 10 });
                const fieldWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, valign: Gtk.Align.START, hexpand: true });
                const fieldLabel = new Gtk.Label({ label: labelText, xalign: 0, wrap: true });
                fieldLabel.add_css_class('panel-hint');
                const spin = new Gtk.SpinButton({
                    adjustment: new Gtk.Adjustment({
                        lower: 0,
                        upper: 60,
                        step_increment: 1,
                        page_increment: 5,
                        value: Math.max(0, Math.round(Number(reminderLeadDays[key]) || fallbackValue)),
                    }),
                    numeric: true,
                    digits: 0,
                    width_chars: 5,
                });
                spin.connect('value-changed', (w) => {
                    const nextReminderLeadDays = this.ensureMedicationReminderLeadDays(med);
                    nextReminderLeadDays[key] = Math.max(0, Math.round(w.get_value()));
                    med.reminderLeadDays = nextReminderLeadDays;
                    this.scheduleReminderTimingPersistAndRefresh();
                });
                fieldWrap.append(fieldLabel);
                controlRow.append(fieldWrap);
                controlRow.append(spin);
                remindersPopoverBox.append(controlRow);
            };

            appendReminderSpin('Count pills to verify totals', 'countVerifyTotals', 14);
            appendReminderSpin('Check prescription ready', 'checkPrescriptionReady', 7);
            appendReminderSpin('Order refill', 'orderRefill', 7);
            appendReminderSpin('Pick up refill or track delivery', 'receiveRefill', this.getMedicationRefillLeadDayDefault(med));
            appendReminderSpin('Unpack and count received medication', 'unpackReceived', this.getMedicationRefillLeadDayDefault(med));

            shell.append(remindersMenu);
            row.set_child(shell);
            this.setupReminderTimingList.append(row);
        }

        if (this.setupReminderTimingScroll && previousScrollY !== null) {
            const restoreY = previousScrollY;
            GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
                if (!this.setupReminderTimingScroll) {
                    return GLib.SOURCE_REMOVE;
                }
                const vadj = this.setupReminderTimingScroll.get_vadjustment();
                if (vadj) {
                    const min = vadj.get_lower();
                    const max = Math.max(min, vadj.get_upper() - vadj.get_page_size());
                    vadj.set_value(clamp(restoreY, min, max));
                }
                return GLib.SOURCE_REMOVE;
            });
        }
    }

    refreshSetupAvatarList() {
        if (!this.setupAvatarList) {
            return;
        }
        this.setupAvatarListNeedsManualRefresh = false;

        let previousScrollY = null;
        if (this.setupAvatarScroll) {
            const vadj = this.setupAvatarScroll.get_vadjustment();
            previousScrollY = vadj ? vadj.get_value() : null;
        }

        this.clearListBox(this.setupAvatarList);
        if (this.medications.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No medications selected yet.',
                xalign: 0,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.setupAvatarList.append(row);
            return;
        }

        const shapeOptions = Object.keys(SOLID_SHAPE_ASSET_MAP).sort((a, b) => a.localeCompare(b));
        const colorIds = this.getAvatarColorIds();

        for (const med of this.medications) {
            this.ensureMedicationAppearance(med);
            this.requestAvatarCandidatesForMedication(med);
            this.requestAvatarAutofillIfNeeded(med);
            const appearance = this.ensureMedicationAppearance(med);
            appearance.template = this.resolveAvatarTemplateFilename(med);
            const candidateCacheKey = `${med.name || ''}`.trim().toLowerCase();
            const apiCandidates = Array.isArray(this.avatarLookupCache[candidateCacheKey]) ? this.avatarLookupCache[candidateCacheKey] : [];

            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 12,
                margin_top: 10,
                margin_bottom: 10,
                margin_start: 10,
                margin_end: 10,
            });

            const previewWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6 });
            previewWrap.append(this.makeAvatarPreviewPanel(med));
            const sourceLabel = new Gtk.Label({
                label: appearance.sourceMode === 'api' && appearance.sourceLabel
                    ? `API Match: ${appearance.sourceLabel}${appearance.sourceNdc ? ` (NDC ${appearance.sourceNdc})` : ''}`
                    : 'API Match: None',
                xalign: 0,
                wrap: true,
            });
            sourceLabel.add_css_class('med-row-sub');
            previewWrap.append(sourceLabel);
            const assetLabel = new Gtk.Label({
                label: `Template: ${appearance.template}`,
                xalign: 0,
                wrap: true,
            });
            assetLabel.add_css_class('panel-hint');
            previewWrap.append(assetLabel);
            let shapeDropdown = null;
            let sizeDropdown = null;
            let cuttingLinesDropdown = null;
            let paletteDropdown = null;
            let frontColorDropdown = null;
            let backColorDropdown = null;
            let colorPanelsWrap = null;
            let syncingAvatarRowControls = false;
            const refreshAvatarRowPreview = () => {
                let currentAppearance = this.ensureMedicationAppearance(med);
                const existingPreview = previewWrap.get_first_child();
                if (existingPreview) {
                    previewWrap.remove(existingPreview);
                }
                previewWrap.prepend(this.makeAvatarPreviewPanel(med));
                sourceLabel.set_label(
                    currentAppearance.sourceMode === 'api' && currentAppearance.sourceLabel
                        ? `API Match: ${currentAppearance.sourceLabel}${currentAppearance.sourceNdc ? ` (NDC ${currentAppearance.sourceNdc})` : ''}`
                        : 'API Match: None'
                );
                assetLabel.set_label(`Template: ${currentAppearance.template}`);
                syncingAvatarRowControls = true;
                if (shapeDropdown) {
                    shapeDropdown.set_active_id(currentAppearance.shape || 'ROUND');
                }
                if (sizeDropdown) {
                    sizeDropdown.set_active_id(currentAppearance.sizePreset || 'large');
                }
                if (cuttingLinesDropdown) {
                    cuttingLinesDropdown.set_active_id(currentAppearance.cuttingLines || 'NONE');
                }
                if (paletteDropdown) {
                    paletteDropdown.set_selected_id(currentAppearance.colorId || 'WHITE');
                }
                if (frontColorDropdown) {
                    frontColorDropdown.set_selected_id(this.getAvatarColorIdForHex(currentAppearance.baseColor));
                }
                if (backColorDropdown) {
                    backColorDropdown.set_selected_id(this.getAvatarColorIdForHex(currentAppearance.accentColor));
                }
                if (colorPanelsWrap) {
                    colorPanelsWrap.set_visible(
                        (paletteDropdown && paletteDropdown.panel.get_reveal_child())
                        || (frontColorDropdown && frontColorDropdown.panel.get_reveal_child())
                        || (backColorDropdown && backColorDropdown.panel.get_reveal_child())
                    );
                }
                syncingAvatarRowControls = false;
                avatarLog('selection', 'Avatar row refreshed', {
                    medication: med.name || '',
                    sourceMode: currentAppearance.sourceMode || '',
                    selectedSourceKey: currentAppearance.selectedSourceKey || '',
                    sourceLabel: currentAppearance.sourceLabel || '',
                    shape: currentAppearance.shape || '',
                    colorId: currentAppearance.colorId || '',
                });
            };

            const controls = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, hexpand: true });
            const title = new Gtk.Label({
                label: `${this.formatMedicationDisplayName(med.name, med.dosage)}  •  ${this.normalizeFormLabel(med.form)}`,
                xalign: 0,
                wrap: true,
            });
            title.add_css_class('med-row-title');
            controls.append(title);

            const topControls = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });

            if (this.solidFormsUseShapeCatalog(med.form)) {
                shapeDropdown = new Gtk.ComboBoxText();
                for (const option of shapeOptions) {
                    shapeDropdown.append(option, this.formatAvatarShapeLabel(option));
                }
                shapeDropdown.set_active_id(appearance.shape);
                this.setUniformControlHeight(shapeDropdown);
                shapeDropdown.connect('changed', (w) => {
                    if (syncingAvatarRowControls) {
                        return;
                    }
                    const liveAppearance = this.ensureMedicationAppearance(med);
                    liveAppearance.shape = w.get_active_id() || 'ROUND';
                    liveAppearance.template = this.resolveAvatarTemplateFilenameWithAppearance(med, liveAppearance);
                    this.markAvatarAppearanceManual(med);
                    this.persistData();
                    this.refreshDerivedViewsWithoutSetupList();
                });
                const shapeBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                shapeBox.append(new Gtk.Label({ label: 'Shape', xalign: 0, css_classes: ['panel-hint'] }));
                shapeBox.append(shapeDropdown);
                topControls.append(shapeBox);
            }

            sizeDropdown = new Gtk.ComboBoxText();
            sizeDropdown.append('large', 'Large (100%)');
            sizeDropdown.append('medium', 'Medium (75%)');
            sizeDropdown.append('small', 'Small (50%)');
            sizeDropdown.append('tiny', 'Tiny (25%)');
            sizeDropdown.set_active_id(appearance.sizePreset || 'large');
            this.setUniformControlHeight(sizeDropdown);
            sizeDropdown.connect('changed', (w) => {
                if (syncingAvatarRowControls) {
                    return;
                }
                const liveAppearance = this.ensureMedicationAppearance(med);
                const nextPreset = w.get_active_id() || 'large';
                liveAppearance.sizePreset = nextPreset;
                liveAppearance.sizeScale = AVATAR_RELATIVE_SIZE_FACTORS[nextPreset] || AVATAR_RELATIVE_SIZE_FACTORS.large;
                this.markAvatarAppearanceManual(med);
                this.persistData();
                this.refreshDerivedViewsWithoutSetupList();
            });
            const sizeBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
            sizeBox.append(new Gtk.Label({ label: 'Relative size', xalign: 0, css_classes: ['panel-hint'] }));
            sizeBox.append(sizeDropdown);
            topControls.append(sizeBox);

            if (`${appearance.shape || ''}`.trim().toUpperCase() === 'CAPSULE') {
                const cuttingLinesBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                cuttingLinesBox.append(new Gtk.Label({ label: 'Cutting lines', xalign: 0, css_classes: ['panel-hint'] }));
                const capsuleHint = new Gtk.Label({
                    label: 'Do not cut this capsule',
                    xalign: 0,
                    wrap: true,
                });
                capsuleHint.add_css_class('panel-hint');
                capsuleHint.add_css_class('badge');
                cuttingLinesBox.append(capsuleHint);
                topControls.append(cuttingLinesBox);
            } else if (this.avatarShapeSupportsCuttingLines(med)) {
                cuttingLinesDropdown = new Gtk.ComboBoxText();
                for (const option of AVATAR_CUTTING_LINE_OPTIONS) {
                    cuttingLinesDropdown.append(option.id, option.label);
                }
                cuttingLinesDropdown.set_active_id(appearance.cuttingLines || 'NONE');
                this.setUniformControlHeight(cuttingLinesDropdown);
                cuttingLinesDropdown.connect('changed', (w) => {
                    if (syncingAvatarRowControls) {
                        return;
                    }
                    const liveAppearance = this.ensureMedicationAppearance(med);
                    liveAppearance.cuttingLines = w.get_active_id() || 'NONE';
                    this.markAvatarAppearanceManual(med);
                    this.persistData();
                    this.refreshDerivedViewsWithoutSetupList();
                });
                const cuttingLinesBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                cuttingLinesBox.append(new Gtk.Label({ label: 'Cutting lines', xalign: 0, css_classes: ['panel-hint'] }));
                cuttingLinesBox.append(cuttingLinesDropdown);
                topControls.append(cuttingLinesBox);
            }

            if (`${appearance.shape || ''}`.trim().toUpperCase() === 'CAPSULE') {
                frontColorDropdown = this.createAvatarColorDropdown(
                    this.getAvatarColorIdForHex(appearance.baseColor),
                    (colorId) => {
                        if (syncingAvatarRowControls) {
                            return;
                        }
                        const liveAppearance = this.ensureMedicationAppearance(med);
                        const palette = this.getAvatarPalette(colorId || 'WHITE');
                        liveAppearance.baseColor = palette.baseColor;
                        liveAppearance.colorId = colorId || 'WHITE';
                        this.markAvatarAppearanceManual(med);
                        this.persistData();
                        this.refreshDerivedViewsWithoutSetupList();
                    }
                );
                backColorDropdown = this.createAvatarColorDropdown(
                    this.getAvatarColorIdForHex(appearance.accentColor),
                    (colorId) => {
                        if (syncingAvatarRowControls) {
                            return;
                        }
                        const liveAppearance = this.ensureMedicationAppearance(med);
                        const palette = this.getAvatarPalette(colorId || 'WHITE');
                        liveAppearance.accentColor = palette.baseColor;
                        this.markAvatarAppearanceManual(med);
                        this.persistData();
                        this.refreshDerivedViewsWithoutSetupList();
                    }
                );
                frontColorDropdown.button.connect('clicked', () => {
                    if (backColorDropdown && backColorDropdown.panel.get_reveal_child()) {
                        backColorDropdown.panel.set_reveal_child(false);
                    }
                });
                backColorDropdown.button.connect('clicked', () => {
                    if (frontColorDropdown && frontColorDropdown.panel.get_reveal_child()) {
                        frontColorDropdown.panel.set_reveal_child(false);
                    }
                });
                this.setUniformControlHeight(frontColorDropdown.button);
                this.setUniformControlHeight(backColorDropdown.button);
                const frontColorBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                frontColorBox.append(new Gtk.Label({ label: 'Front color', xalign: 0, css_classes: ['panel-hint'] }));
                frontColorBox.append(frontColorDropdown.button);
                const backColorBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                backColorBox.append(new Gtk.Label({ label: 'Back color', xalign: 0, css_classes: ['panel-hint'] }));
                backColorBox.append(backColorDropdown.button);
                topControls.append(frontColorBox);
                topControls.append(backColorBox);
            } else {
                paletteDropdown = this.createAvatarColorDropdown(
                    appearance.colorId || 'WHITE',
                    (colorId) => {
                        if (syncingAvatarRowControls) {
                            return;
                        }
                        const liveAppearance = this.ensureMedicationAppearance(med);
                        this.applyAvatarPaletteToMedication(med, colorId || liveAppearance.colorId || 'WHITE');
                        this.markAvatarAppearanceManual(med);
                        this.persistData();
                        this.refreshDerivedViewsWithoutSetupList();
                    }
                );
                this.setUniformControlHeight(paletteDropdown.button);
                const paletteBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                paletteBox.append(new Gtk.Label({ label: 'Color System', xalign: 0, css_classes: ['panel-hint'] }));
                paletteBox.append(paletteDropdown.button);
                topControls.append(paletteBox);
            }

            controls.append(topControls);

            colorPanelsWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, hexpand: true, visible: false });
            if (paletteDropdown) {
                colorPanelsWrap.append(paletteDropdown.panel);
            }
            if (frontColorDropdown) {
                colorPanelsWrap.append(frontColorDropdown.panel);
            }
            if (backColorDropdown) {
                colorPanelsWrap.append(backColorDropdown.panel);
            }
            if (colorPanelsWrap.get_first_child()) {
                controls.append(colorPanelsWrap);
                const bindPanelVisibility = (controller) => {
                    if (!controller || !controller.button || !controller.panel) {
                        return;
                    }
                    const syncVisibility = () => {
                        colorPanelsWrap.set_visible(
                            (paletteDropdown && paletteDropdown.panel.get_reveal_child())
                            || (frontColorDropdown && frontColorDropdown.panel.get_reveal_child())
                            || (backColorDropdown && backColorDropdown.panel.get_reveal_child())
                        );
                    };
                    controller.button.connect('clicked', syncVisibility);
                    controller.panel.connect('notify::reveal-child', syncVisibility);
                };
                bindPanelVisibility(paletteDropdown);
                bindPanelVisibility(frontColorDropdown);
                bindPanelVisibility(backColorDropdown);
            }

            const makeImprintControl = (labelText, key, placeholder) => {
                const imprintBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                const imprintLabel = new Gtk.Label({ label: labelText, xalign: 0 });
                imprintLabel.add_css_class('panel-hint');
                const imprintEntry = new Gtk.Entry({ text: appearance[key] || '', hexpand: true });
                imprintEntry.set_placeholder_text(placeholder);
                imprintEntry.connect('changed', (w) => {
                    const liveAppearance = this.ensureMedicationAppearance(med);
                    liveAppearance[key] = (w.get_text() || '').trim().slice(0, 24);
                    liveAppearance.imprint = liveAppearance.imprintFront || '';
                    this.markAvatarAppearanceManual(med);
                    this.persistData();
                    this.refreshDerivedViewsWithoutSetupList();
                });
                imprintBox.append(imprintLabel);
                imprintBox.append(imprintEntry);
                return imprintBox;
            };
            if (this.avatarFormShowsTwoSides(med.form)) {
                const imprintRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
                imprintRow.append(makeImprintControl('Front marking', 'imprintFront', 'Auto-filled from API when available'));
                imprintRow.append(makeImprintControl('Back marking', 'imprintBack', 'Type manually when the back is marked'));
                controls.append(imprintRow);
            } else {
                controls.append(makeImprintControl('Marking Text', 'imprintFront', 'Type manually if the API has no marking'));
            }

            const apiHint = new Gtk.Label({
                label: appearance.sourceMode === 'api' && appearance.sourceLabel
                    ? `Using API match: ${appearance.sourceLabel}${appearance.sourceNdc ? ` (NDC ${appearance.sourceNdc})` : ''}.`
                    : (apiCandidates.length > 0
                        ? 'API matches are cached for this medication. Adjust shape, color, and markings manually below.'
                        : 'No API matches cached yet. Type the markings manually below.'),
                xalign: 0,
                wrap: true,
            });
            apiHint.add_css_class('panel-hint');
            controls.append(apiHint);

            shell.append(previewWrap);
            shell.append(controls);
            row.set_child(shell);
            this.setupAvatarList.append(row);
        }

        if (this.setupAvatarScroll && previousScrollY !== null) {
            const restoreY = previousScrollY;
            GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
                if (!this.setupAvatarScroll) {
                    return GLib.SOURCE_REMOVE;
                }
                const vadj = this.setupAvatarScroll.get_vadjustment();
                if (vadj) {
                    const min = vadj.get_lower();
                    const max = Math.max(min, vadj.get_upper() - vadj.get_page_size());
                    vadj.set_value(clamp(restoreY, min, max));
                }
                return GLib.SOURCE_REMOVE;
            });
        }
    }

    buildDashboardScreen() {
        const panel = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 12,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
            vexpand: true,
            hexpand: true,
        });
        panel.add_css_class('panel-shell');

        const title = new Gtk.Label({ label: 'Dashboard', halign: Gtk.Align.START });
        title.add_css_class('panel-title');

        const hint = new Gtk.Label({
            label: 'At-a-glance view of what runs out first and what needs action next.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        const split = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 12, vexpand: true, hexpand: true });

        const riskWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, vexpand: true, hexpand: true });
        riskWrap.add_css_class('editor-frame');
        riskWrap.append(new Gtk.Label({ label: 'Lowest Inventory Risks', xalign: 0, css_classes: ['panel-title'] }));

        this.dashboardRiskList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.dashboardRiskList.add_css_class('med-list');
        const riskScroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(riskScroll);
        riskScroll.set_child(this.dashboardRiskList);
        riskWrap.append(riskScroll);

        const alertWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, vexpand: true, hexpand: true });
        alertWrap.add_css_class('editor-frame');
        const alertHeader = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        alertHeader.append(new Gtk.Label({ label: 'Refill Reminders', xalign: 0, hexpand: true, css_classes: ['panel-title'] }));
        this.reminderHistoryBtn = new Gtk.Button({ label: 'History/Undo' });
        this.reminderHistoryBtn.add_css_class('pill-btn');
        this.reminderHistoryBtn.connect('clicked', () => this.showReminderHistoryDialog());
        alertHeader.append(this.reminderHistoryBtn);
        alertWrap.append(alertHeader);
        const reminderHint = new Gtk.Label({
            label: 'Reminder timing is now configured per medication in the medication editor.',
            xalign: 0,
            wrap: true,
        });
        reminderHint.add_css_class('panel-hint');
        alertWrap.append(reminderHint);

        this.remindersList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.remindersList.add_css_class('reminder-list');
        const alertScroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(alertScroll);
        alertScroll.set_child(this.remindersList);
        alertWrap.append(alertScroll);

        riskWrap.set_hexpand(true);
        alertWrap.set_hexpand(true);
        split.append(riskWrap);
        split.append(alertWrap);

        panel.append(title);
        panel.append(hint);
        panel.append(split);

        return panel;
    }

    buildMedicationsScreen() {
        const content = new Gtk.Paned({
            orientation: Gtk.Orientation.HORIZONTAL,
            wide_handle: true,
            shrink_start_child: false,
            shrink_end_child: false,
            margin_top: 10,
            margin_bottom: 10,
            margin_start: 10,
            margin_end: 10,
            vexpand: true,
            hexpand: true,
        });
        content.add_css_class('content-pane');

        const left = this.buildMedicationsListPanel();
        const right = this.buildMedicationEditorPanel();

        content.set_start_child(left);
        content.set_end_child(right);
        content.set_resize_start_child(true);
        content.set_position(450);

        return content;
    }

    buildMedicationsListPanel() {
        const panel = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 10, margin_top: 6, margin_bottom: 6, margin_start: 6, margin_end: 6 });
        panel.add_css_class('panel-shell');

        const headingRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const title = new Gtk.Label({ label: 'Medications', halign: Gtk.Align.START, hexpand: true });
        title.add_css_class('panel-title');
        const addBtn = new Gtk.Button({ label: 'Add Medication', halign: Gtk.Align.END });
        addBtn.add_css_class('pill-btn');
        addBtn.connect('clicked', () => this.showAddMedicationDialog());
        headingRow.append(title);
        headingRow.append(addBtn);

        const hint = new Gtk.Label({ label: 'Select one to edit details', halign: Gtk.Align.START, wrap: true, xalign: 0 });
        hint.add_css_class('panel-hint');

        this.medList = new Gtk.ListBox({
            selection_mode: Gtk.SelectionMode.SINGLE,
            vexpand: true,
        });
        this.medList.add_css_class('med-list');
        this.medList.connect('row-selected', (_list, row) => {
            if (!row) {
                return;
            }
            const id = row.__medId;
            if (id && id !== this.selectedId) {
                this.selectedId = id;
                this.refreshEditor();
            }
        });

        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.medList);

        panel.append(headingRow);
        panel.append(hint);
        panel.append(scroll);

        return panel;
    }

    buildMedicationEditorPanel() {
        const panel = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 12, margin_top: 6, margin_bottom: 6, margin_start: 6, margin_end: 6 });
        panel.add_css_class('panel-shell');

        const editorFrame = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 10 });
        editorFrame.add_css_class('editor-frame');
        editorFrame.set_vexpand(true);

        const editorTitle = new Gtk.Label({ label: 'Medication Details', halign: Gtk.Align.START });
        editorTitle.add_css_class('panel-title');
        editorFrame.append(editorTitle);

        this.editorContent = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8 });
        editorFrame.append(this.editorContent);

        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(editorFrame);

        panel.append(scroll);

        return panel;
    }

    buildReceivedPillsScreen() {
        const panel = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 12,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
            hexpand: true,
            vexpand: true,
        });
        panel.add_css_class('panel-shell');

        const topRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const title = new Gtk.Label({ label: 'Change Pill Totals', halign: Gtk.Align.START, hexpand: true });
        title.add_css_class('panel-title');
        topRow.append(title);

        this.pendingSupplySummaryLabel = new Gtk.Label({ label: 'No pending changes', xalign: 0 });
        this.pendingSupplySummaryLabel.add_css_class('panel-hint');
        topRow.append(this.pendingSupplySummaryLabel);

        this.applyAllSupplyChangesBtn = new Gtk.Button({ label: 'Apply All Changes' });
        this.applyAllSupplyChangesBtn.add_css_class('suggested-action');
        this.applyAllSupplyChangesBtn.add_css_class('pill-btn');
        this.applyAllSupplyChangesBtn.set_sensitive(false);
        this.applyAllSupplyChangesBtn.connect('clicked', () => this.applyAllPendingSupplyChanges());
        topRow.append(this.applyAllSupplyChangesBtn);

        const historyBtn = new Gtk.Button({ label: 'View History' });
        historyBtn.add_css_class('pill-btn');
        historyBtn.connect('clicked', () => this.setScreenByName('pill-history'));
        topRow.append(historyBtn);

        const hint = new Gtk.Label({
            label: 'Use a positive number for pills or days added, or a negative number for supply used or lost.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        this.receivedPillsList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.receivedPillsList.add_css_class('med-list');

        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.receivedPillsList);

        panel.append(topRow);
        panel.append(hint);
        panel.append(scroll);
        this.updatePendingSupplyApplyUI();

        return panel;
    }

    buildPillHistoryScreen() {
        const panel = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 12,
            margin_top: 12,
            margin_bottom: 12,
            margin_start: 12,
            margin_end: 12,
            hexpand: true,
            vexpand: true,
        });
        panel.add_css_class('panel-shell');

        const topRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const title = new Gtk.Label({ label: 'Pill Change History', halign: Gtk.Align.START, hexpand: true });
        title.add_css_class('panel-title');
        topRow.append(title);

        const adjustBtn = new Gtk.Button({ label: 'Back To Changes' });
        adjustBtn.add_css_class('pill-btn');
        adjustBtn.connect('clicked', () => this.setScreenByName('change-pill-totals'));
        topRow.append(adjustBtn);

        const hint = new Gtk.Label({
            label: 'Newest entries first. Positive numbers are pills or days added, and negative numbers are supply taken, used, or lost.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');

        this.pillHistoryList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        this.pillHistoryList.add_css_class('med-list');

        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(this.pillHistoryList);

        panel.append(topRow);
        panel.append(hint);
        panel.append(scroll);

        return panel;
    }

    moveStep(delta) {
        this.setScreenByIndex(this.currentScreenIndex + delta);
    }

    setScreenByName(name) {
        const idx = SCREEN_ORDER.indexOf(name);
        if (idx !== -1) {
            this.setScreenByIndex(idx);
        }
    }

    setScreenByIndex(index) {
        this.currentScreenIndex = clamp(index, 0, SCREEN_ORDER.length - 1);
        const name = SCREEN_ORDER[this.currentScreenIndex];
        this.screenStack.set_visible_child_name(name);
        this.refreshStepperUI();
    }

    refreshStepperUI() {
        if (this.pillConfigBtn) {
            if (this.currentScreenIndex === SCREEN_ORDER.indexOf('setup')) {
                this.pillConfigBtn.add_css_class('step-lamp-active');
            } else {
                this.pillConfigBtn.remove_css_class('step-lamp-active');
            }
        }
        this.stepButtons.forEach(({ btn, index }) => {
            btn.set_sensitive(true);
            if (index === this.currentScreenIndex) {
                btn.add_css_class('step-lamp-active');
            } else {
                btn.remove_css_class('step-lamp-active');
            }
        });
    }

    computeLastDoseInfo(med, cuttingMultiplier) {
        if (!med || !!med.prn) {
            return {
                lastDoseDate: null,
                lastDoseTime: '',
                label: 'PRN (as needed)',
            };
        }

        const scheduleEveryDays = Math.max(1, Math.round(Number(med.scheduleEveryDays) || 1));
        const doses = sortDoses(Array.isArray(med.doses) ? med.doses : [])
            .map((dose) => ({
                time: normalizeTimeValue(dose && dose.time),
                pills: Math.max(0, Number(dose && dose.pills) || 0),
            }))
            .filter((dose) => !!dose.time && dose.pills > 0);

        if (doses.length === 0) {
            return {
                lastDoseDate: null,
                lastDoseTime: '',
                label: 'No fixed schedule',
            };
        }

        let remaining = Math.max(0, Number(med.currentPills) || 0);
        const perDoseMultiplier = Number.isFinite(cuttingMultiplier) && cuttingMultiplier > 0 ? cuttingMultiplier : 1;
        const now = GLib.DateTime.new_now_local();
        let lastDayOffset = null;
        let lastTime = '';
        let canContinue = true;

        // Hard stop guard for pathological data while still supporting long supplies.
        for (let dayOffset = 0; dayOffset <= 36500 && canContinue; dayOffset += scheduleEveryDays) {
            for (const dose of doses) {
                const required = dose.pills * perDoseMultiplier;
                if (required <= 0) {
                    continue;
                }
                if ((remaining + 1e-9) < required) {
                    canContinue = false;
                    break;
                }
                remaining -= required;
                lastDayOffset = dayOffset;
                lastTime = dose.time;
            }
        }

        if (lastDayOffset === null || !lastTime) {
            return {
                lastDoseDate: null,
                lastDoseTime: '',
                label: 'Insufficient pills for next dose',
            };
        }

        const date = now.add_days(lastDayOffset);
        const dateText = date ? date.format('%B %d, %Y') : 'Unknown date';
        return {
            lastDoseDate: date || null,
            lastDoseTime: lastTime,
            label: `${dateText} at ${lastTime}`,
        };
    }

    computeMedicationStats(med) {
        const usesDaySupply = this.medicationUsesDaySupply(med);
        const doses = Array.isArray(med.doses) ? med.doses : [];
        const dailyPillsRaw = doses.reduce((sum, d) => sum + Math.max(0, Number(d.pills) || 0), 0);
        const scheduleEveryDays = Math.max(1, Math.round(Number(med.scheduleEveryDays) || 1));
        const isPrn = !!med.prn;
        const cutting = usesDaySupply ? 'not cut' : `${med && med.cutting ? med.cutting : ''}`.trim().toLowerCase();
        let cuttingMultiplier = 1;
        if (cutting === 'not cut') {
            cuttingMultiplier = 1;
        } else if (cutting === 'half') {
            cuttingMultiplier = 0.5;
        } else if (cutting === 'quarter') {
            cuttingMultiplier = 0.25;
        } else if (cutting === 'third') {
            cuttingMultiplier = 1 / 3;
        } else if (med && med.cutInHalf === true) {
            // Backward compatibility for previously saved data.
            cuttingMultiplier = 0.5;
        }
        const dailyPills = isPrn ? 0 : ((dailyPillsRaw * cuttingMultiplier) / scheduleEveryDays);
        const current = this.getMedicationSupplyAmount(med);
        const effectiveCurrent = cuttingMultiplier > 0 ? (current / cuttingMultiplier) : current;
        const daysLeft = usesDaySupply ? current : (dailyPills > 0 ? current / dailyPills : Infinity);
        const lastDoseInfo = usesDaySupply
            ? { lastDoseDate: null, lastDoseTime: '', label: `${current} ${this.getMedicationSupplyNoun(med, current)} remaining` }
            : this.computeLastDoseInfo(med, cuttingMultiplier);

        return {
            id: med.id || '',
            dailyPills,
            current,
            effectiveCurrent,
            cuttingMultiplier,
            supplyMode: usesDaySupply ? 'days' : 'units',
            supplyLabel: usesDaySupply ? `${current} days remaining` : `${current} pills`,
            scheduleEveryDays,
            prn: isPrn,
            daysLeft,
            lastDoseDate: lastDoseInfo.lastDoseDate,
            lastDoseTime: lastDoseInfo.lastDoseTime,
            lastDoseLabel: lastDoseInfo.label,
            name: med.name || 'Unnamed medication',
            dosage: med.dosage || '',
            schedule2: !!med.schedule2,
        };
    }

    formatMedicationDisplayName(name = '', dosage = '') {
        const cleanName = `${name || ''}`.trim() || 'Unnamed medication';
        const cleanDosage = `${dosage || ''}`.trim();
        return cleanDosage ? `${cleanName} (${cleanDosage})` : cleanName;
    }

    computeGlobalStats() {
        const perMed = this.medications.map((med) => this.computeMedicationStats(med));
        const unitTracked = perMed.filter((m) => m.supplyMode === 'units');
        const dayTracked = perMed.filter((m) => m.supplyMode === 'days');
        const totalPills = unitTracked.reduce((sum, m) => sum + m.current, 0);
        const totalEffectivePills = unitTracked.reduce((sum, m) => sum + m.effectiveCurrent, 0);
        const totalSupplyDays = dayTracked.reduce((sum, m) => sum + m.current, 0);

        let lowestDays = Infinity;
        for (const m of perMed) {
            if (Number.isFinite(m.daysLeft)) {
                lowestDays = Math.min(lowestDays, m.daysLeft);
            }
        }

        return {
            totalPills,
            totalEffectivePills,
            totalSupplyDays,
            lowestDays,
            meds: perMed,
        };
    }

    buildReminders() {
        const reminders = [];
        const now = GLib.DateTime.new_now_local();

        for (const med of this.medications) {
            const stats = this.computeMedicationStats(med);
            if (stats.prn || !Number.isFinite(stats.daysLeft) || (stats.supplyMode === 'units' && stats.dailyPills <= 0)) {
                continue;
            }

            const daysUntilRunOut = Math.floor(stats.daysLeft);
            const reminderLeadDays = this.ensureMedicationReminderLeadDays(med);
            const pharmacy = this.getPharmacyById(this.ensureMedicationPharmacy(med));

            const items = [
                { kind: 'Count pills to verify totals', offset: reminderLeadDays.countVerifyTotals },
                { kind: 'Check prescription ready', offset: reminderLeadDays.checkPrescriptionReady },
                { kind: 'Order refill', offset: reminderLeadDays.orderRefill },
            ];

            if (pharmacy && pharmacy.isDelivery) {
                items.push({ kind: 'Track delivery', offset: reminderLeadDays.receiveRefill });
            } else {
                items.push({ kind: 'Pick up refill', offset: reminderLeadDays.receiveRefill });
            }
            items.push({ kind: 'Unpack and count received medication', offset: reminderLeadDays.unpackReceived });

            if (stats.supplyMode === 'days' && med.needsSupplyCalibrationReminder) {
                items.push({ kind: 'Track how long this package lasts', offset: stats.daysLeft });
            }

            for (const item of items) {
                const dueInDays = daysUntilRunOut - item.offset;
                const dueDate = now.add_days(dueInDays);
                const dueDateKey = dueDate ? dueDate.format('%F') : `${dueInDays}`;
                const reminderKey = `${med.id || stats.name}|${item.kind}|${dueDateKey}`;
                if (this.dismissedReminderKeys[reminderKey]) {
                    continue;
                }
                reminders.push({
                    key: reminderKey,
                    medId: med.id,
                    medName: this.formatMedicationDisplayName(stats.name, stats.dosage),
                    kind: item.kind,
                    dueInDays,
                    dueDate,
                    isUrgent: dueInDays <= 1,
                    isPast: dueInDays < 0,
                    schedule2: !!med.schedule2,
                });
            }
        }

        reminders.sort((a, b) => a.dueInDays - b.dueInDays);
        return reminders;
    }

    clearListBox(listBox) {
        let child = listBox.get_first_child();
        while (child) {
            const next = child.get_next_sibling();
            listBox.remove(child);
            child = next;
        }
    }

    recalcDerived() {
        this.globalStats = this.computeGlobalStats();
        this.reminders = this.buildReminders();
    }

    refreshAll() {
        if (!this.selectedId && this.medications.length > 0) {
            this.selectedId = this.medications[0].id;
        }

        this.recalcDerived();
        this.refreshStatsCards();
        this.refreshMedList();
        this.refreshEditor();
        this.refreshReminders();
        this.refreshDashboard();
        this.refreshSetupMedList();
        this.refreshSetupPharmaciesList();
        this.refreshGlobalTimesList();
        this.refreshSetupAvatarList();
        this.refreshSetupCountsList();
        this.refreshReceivedPillsList();
        this.refreshPillHistoryList();
        this.refreshStepperUI();
        this.setSetupStep(this.setupStepIndex);
    }

    refreshDerivedViews() {
        this.recalcDerived();
        this.refreshStatsCards();
        this.refreshMedList();
        this.refreshReminders();
        this.refreshDashboard();
        this.refreshSetupMedList();
        this.refreshSetupPharmaciesList();
        this.refreshGlobalTimesList();
        this.refreshSetupAvatarList();
        this.refreshSetupCountsList();
        this.refreshSetupReminderTimingList();
        this.refreshReceivedPillsList();
        this.refreshPillHistoryList();
    }

    refreshDerivedViewsWithoutSetupList() {
        this.recalcDerived();
        this.refreshStatsCards();
        this.refreshMedList();
        this.refreshReminders();
        this.refreshDashboard();
        this.refreshSetupPharmaciesList();
        this.refreshSetupAvatarList();
        this.refreshSetupReminderTimingList();
        this.refreshReceivedPillsList();
        this.refreshPillHistoryList();
    }

    refreshDerivedViewsWithoutSetupReminderTimingList() {
        this.recalcDerived();
        this.refreshStatsCards();
        this.refreshMedList();
        this.refreshReminders();
        this.refreshDashboard();
        this.refreshSetupPharmaciesList();
        this.refreshSetupAvatarList();
        this.refreshReceivedPillsList();
        this.refreshPillHistoryList();
    }

    refreshReminderTimingViewsOnly() {
        this.reminders = this.buildReminders();
        if (this.reminderCountCard && this.reminderCountCard.value) {
            this.reminderCountCard.value.set_label(`${this.reminders.length} items`);
        }
        this.refreshReminders();
    }

    scheduleReminderTimingPersistAndRefresh(delayMs = 160) {
        if (this.reminderTimingRefreshTimerId) {
            GLib.source_remove(this.reminderTimingRefreshTimerId);
            this.reminderTimingRefreshTimerId = 0;
        }
        this.reminderTimingRefreshTimerId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, delayMs, () => {
            this.reminderTimingRefreshTimerId = 0;
            this.persistData();
            this.refreshReminderTimingViewsOnly();
            return GLib.SOURCE_REMOVE;
        });
    }

    refreshReceivedPillsList() {
        if (!this.receivedPillsList) {
            return;
        }

        this.clearListBox(this.receivedPillsList);

        if (this.medications.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No medications yet. Add a medication first.',
                xalign: 0,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.receivedPillsList.append(row);
            return;
        }

        for (const med of this.medications) {
            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 10,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            });

            const stats = this.computeMedicationStats(med);
            const label = new Gtk.Label({
                label: this.medicationUsesDosage(med)
                    ? `${stats.name} (${stats.dosage || 'No dosage'})`
                    : `${stats.name}`,
                xalign: 0,
                hexpand: true,
                wrap: true,
            });
            label.add_css_class('med-row-title');
            label.set_valign(Gtk.Align.START);
            const titleWrap = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 10,
                hexpand: true,
                vexpand: true,
                valign: Gtk.Align.FILL,
            });
            titleWrap.append(this.makeMedicationAvatarFillHeightWidget(med));
            titleWrap.append(label);

            const countSpin = new Gtk.SpinButton({
                adjustment: new Gtk.Adjustment({
                    lower: -100000,
                    upper: 100000,
                    step_increment: 1,
                    page_increment: 10,
                    value: this.getPendingSupplyAdjustment(med.id),
                }),
                numeric: true,
                digits: 0,
                climb_rate: 1,
                width_chars: 8,
            });
            countSpin.connect('value-changed', (w) => {
                this.setPendingSupplyAdjustment(med.id, w.get_value());
            });

            const fieldWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, valign: Gtk.Align.START });
            const fieldLabel = new Gtk.Label({
                label: `Current total: ${stats.current} ${this.getMedicationSupplyNoun(med, stats.current)}`,
                xalign: 0,
            });
            fieldLabel.add_css_class('panel-hint');
            const inputHint = new Gtk.Label({
                label: this.medicationUsesDaySupply(med)
                    ? 'Adjustment (+ days added, - days used/estimated lost)'
                    : 'Adjustment (+ received, - taken/lost)',
                xalign: 0,
            });
            inputHint.add_css_class('panel-hint');
            fieldWrap.append(fieldLabel);
            fieldWrap.append(inputHint);
            fieldWrap.append(countSpin);

            shell.append(titleWrap);
            shell.append(fieldWrap);
            row.set_child(shell);
            this.receivedPillsList.append(row);
        }

        this.updatePendingSupplyApplyUI();
    }

    refreshPillHistoryList() {
        if (!this.pillHistoryList) {
            return;
        }

        this.clearListBox(this.pillHistoryList);

        if (!Array.isArray(this.pillAdjustmentHistory) || this.pillAdjustmentHistory.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No pill changes logged yet. Apply a positive or negative change to start building history.',
                xalign: 0,
                wrap: true,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.pillHistoryList.append(row);
            return;
        }

        for (const item of this.pillAdjustmentHistory) {
            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 12,
                margin_top: 10,
                margin_bottom: 10,
                margin_start: 10,
                margin_end: 10,
            });

            const amountLabel = new Gtk.Label({
                label: `${item.amount > 0 ? '+' : ''}${item.amount} ${this.getHistorySupplyNoun(item, item.amount)}`,
                xalign: 1,
                halign: Gtk.Align.END,
                valign: Gtk.Align.CENTER,
            });
            amountLabel.add_css_class(item.amount > 0 ? 'stat-value' : 'stat-label');

            const details = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4, hexpand: true });
            const title = new Gtk.Label({
                label: this.formatMedicationDisplayName(item.medName, item.dosage),
                xalign: 0,
                hexpand: true,
                wrap: true,
            });
            title.add_css_class('med-row-title');
            const meta = new Gtk.Label({
                label: `${this.formatPillHistoryTimestamp(item.timestamp)}  •  ${this.formatPillHistorySource(item.source)}`,
                xalign: 0,
                wrap: true,
            });
            meta.add_css_class('panel-hint');
            const totals = new Gtk.Label({
                label: `${item.beforeAmount} -> ${item.afterAmount} ${this.getHistorySupplyNoun(item, item.afterAmount)}`,
                xalign: 0,
            });
            totals.add_css_class('panel-hint');

            details.append(title);
            details.append(meta);
            details.append(totals);

            const med = this.medications.find((candidate) => candidate.id === item.medId);
            shell.append(med ? this.makeMedicationAvatarFillHeightWidget(med) : this.makeMedicationAvatarFillHeightPlaceholder());
            shell.append(details);
            shell.append(amountLabel);
            row.set_child(shell);
            this.pillHistoryList.append(row);
        }
    }

    refreshStatsCards() {
        const physical = Math.round(this.globalStats.totalPills);
        const adjusted = Math.round(this.globalStats.totalEffectivePills);
        const daySupply = Math.round(this.globalStats.totalSupplyDays || 0);
        if (daySupply > 0 && physical > 0) {
            if (adjusted !== physical) {
                this.totalPillsCard.value.set_label(`${physical} pills + ${daySupply} days (${adjusted} with split pills)`);
            } else {
                this.totalPillsCard.value.set_label(`${physical} pills + ${daySupply} days`);
            }
        } else if (daySupply > 0) {
            this.totalPillsCard.value.set_label(`${daySupply} days`);
        } else if (adjusted !== physical) {
            this.totalPillsCard.value.set_label(`${physical} pills (${adjusted} with split pills)`);
        } else {
            this.totalPillsCard.value.set_label(`${physical} pills`);
        }

        if (Number.isFinite(this.globalStats.lowestDays)) {
            const now = GLib.DateTime.new_now_local();
            const runoutDate = now.add_days(Math.max(0, Math.floor(this.globalStats.lowestDays)));
            this.minDaysCard.value.set_label(runoutDate ? runoutDate.format('%B %d, %Y') : 'N/A');
        } else {
            this.minDaysCard.value.set_label('N/A');
        }

        this.reminderCountCard.value.set_label(`${this.reminders.length} items`);
    }

    refreshSetupMedList() {
        if (!this.setupMedList) {
            return;
        }

        let previousScrollY = null;
        let previousScrollX = null;
        if (this.setupMedScroll) {
            const hadj = this.setupMedScroll.get_hadjustment();
            const vadj = this.setupMedScroll.get_vadjustment();
            previousScrollX = hadj ? hadj.get_value() : null;
            previousScrollY = vadj ? vadj.get_value() : null;
        }

        this.clearListBox(this.setupMedList);
        if (this.medications.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({
                label: 'No medications selected yet.',
                xalign: 0,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            }));
            this.setupMedList.append(row);
            return;
        }

        for (const med of this.medications) {
            this.ensureMedicationSelectedTimes(med);
            this.ensureMedicationPharmacy(med);
            const row = new Gtk.ListBoxRow();
            const shell = new Gtk.Box({
                orientation: Gtk.Orientation.HORIZONTAL,
                spacing: 8,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            });

            const label = new Gtk.Label({
                label: this.medicationUsesDosage(med)
                    ? `${med.name} (${med.dosage || 'No dosage'} • ${this.normalizeModifierLabel(med.modifier)} • ${this.normalizeFormLabel(med.form)})`
                    : `${med.name} (${this.normalizeModifierLabel(med.modifier)} • ${this.normalizeFormLabel(med.form)})`,
                xalign: 0,
                hexpand: true,
                wrap: true,
            });
            label.add_css_class('med-row-title');

            const timesPopoverBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4, margin_top: 8, margin_bottom: 8, margin_start: 8, margin_end: 8 });
            const timesMenu = new Gtk.MenuButton({ label: 'Times (0)' });
            timesMenu.add_css_class('pill-btn');
            const timesPopover = new Gtk.Popover();
            timesPopover.set_autohide(true);
            timesPopover.set_child(timesPopoverBox);
            timesMenu.set_popover(timesPopover);

            const updateTimesMenuLabel = () => {
                const selected = this.ensureMedicationSelectedTimes(med);
                timesMenu.set_label(`Times (${selected.length})`);
            };

            const rebuildTimesChecks = () => {
                let child = timesPopoverBox.get_first_child();
                while (child) {
                    const next = child.get_next_sibling();
                    timesPopoverBox.remove(child);
                    child = next;
                }

                if (!this.globalDoseTimes || this.globalDoseTimes.length === 0) {
                    const none = new Gtk.Label({ label: 'Add daily times in Daily Times first.', xalign: 0, wrap: true });
                    none.add_css_class('panel-hint');
                    timesPopoverBox.append(none);
                    updateTimesMenuLabel();
                    return;
                }

                const selected = new Set(this.ensureMedicationSelectedTimes(med));
                for (const t of this.globalDoseTimes) {
                    const cb = new Gtk.CheckButton({ label: t, active: selected.has(t) });
                    cb.connect('toggled', (w) => {
                        const next = new Set(this.ensureMedicationSelectedTimes(med));
                        if (w.get_active()) {
                            next.add(t);
                        } else {
                            next.delete(t);
                        }
                        med.selectedTimes = this.normalizeGlobalDoseTimes([...next]);
                        this.syncMedicationDosesFromSelectedTimes(med);
                        this.persistData();
                        this.refreshDerivedViewsWithoutSetupList();
                        updateTimesMenuLabel();
                    });
                    timesPopoverBox.append(cb);
                }
                updateTimesMenuLabel();
            };
            rebuildTimesChecks();

            const pharmacyMenu = new Gtk.ComboBoxText({ valign: Gtk.Align.CENTER });
            for (const pharmacy of this.pharmacies) {
                pharmacyMenu.append(pharmacy.id, pharmacy.name || 'Unnamed Pharmacy');
            }
            const activePharmacyId = this.ensureMedicationPharmacy(med);
            if (activePharmacyId) {
                pharmacyMenu.set_active_id(activePharmacyId);
            } else if (this.pharmacies.length > 0) {
                pharmacyMenu.set_active(0);
                med.pharmacyId = this.pharmacies[0].id;
            }
            this.setUniformControlHeight(pharmacyMenu);
            pharmacyMenu.connect('changed', (w) => {
                med.pharmacyId = w.get_active_id() || this.ensureMedicationPharmacy(med);
                this.persistData();
                this.refreshDerivedViewsWithoutSetupList();
            });
            const pharmacyBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
            const pharmacyLbl = new Gtk.Label({ label: 'Pharmacy', xalign: 0 });
            pharmacyLbl.add_css_class('panel-hint');
            pharmacyBox.append(pharmacyLbl);
            pharmacyBox.append(pharmacyMenu);

            const everySpin = new Gtk.SpinButton({
                adjustment: new Gtk.Adjustment({
                    lower: 1,
                    upper: 365,
                    step_increment: 1,
                    page_increment: 7,
                    value: Math.max(1, Math.round(Number(med.scheduleEveryDays) || 1)),
                }),
                numeric: true,
                digits: 0,
                width_chars: 3,
            });
            everySpin.connect('value-changed', (w) => {
                med.scheduleEveryDays = Math.max(1, Math.round(w.get_value()));
                this.persistData();
                this.refreshDerivedViewsWithoutSetupList();
            });
            const everyBox = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
            const everyLbl = new Gtk.Label({ label: 'Every (days)', xalign: 0 });
            everyLbl.add_css_class('panel-hint');
            everyBox.append(everyLbl);
            everyBox.append(everySpin);

            const prnCheck = new Gtk.CheckButton({ label: 'PRN', active: !!med.prn, valign: Gtk.Align.CENTER });
            prnCheck.connect('toggled', (w) => {
                med.prn = w.get_active();
                this.persistData();
                this.refreshDerivedViewsWithoutSetupList();
            });

            const removeBtn = new Gtk.Button({ label: 'Remove' });
            removeBtn.add_css_class('destructive-action');
            removeBtn.add_css_class('pill-btn');
            removeBtn.connect('clicked', () => this.showDeleteMedicationDialog(med));

            shell.append(label);
            shell.append(timesMenu);
            shell.append(pharmacyBox);
            shell.append(everyBox);
            shell.append(prnCheck);
            shell.append(removeBtn);
            row.set_child(shell);
            this.setupMedList.append(row);
        }

        if (this.setupMedScroll && previousScrollY !== null) {
            const restoreX = previousScrollX;
            const restoreY = previousScrollY;
            GLib.idle_add(GLib.PRIORITY_DEFAULT_IDLE, () => {
                if (!this.setupMedScroll) {
                    return GLib.SOURCE_REMOVE;
                }
                const hadj = this.setupMedScroll.get_hadjustment();
                const vadj = this.setupMedScroll.get_vadjustment();
                if (hadj && restoreX !== null) {
                    const min = hadj.get_lower();
                    const max = Math.max(min, hadj.get_upper() - hadj.get_page_size());
                    hadj.set_value(clamp(restoreX, min, max));
                }
                if (vadj && restoreY !== null) {
                    const min = vadj.get_lower();
                    const max = Math.max(min, vadj.get_upper() - vadj.get_page_size());
                    vadj.set_value(clamp(restoreY, min, max));
                }
                return GLib.SOURCE_REMOVE;
            });
        }
    }

    refreshMedList() {
        this.clearListBox(this.medList);

        for (const med of this.medications) {
            const stats = this.computeMedicationStats(med);
            const row = new Gtk.ListBoxRow();
            row.__medId = med.id;

            const shell = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6, margin_top: 8, margin_bottom: 8, margin_start: 8, margin_end: 8 });
            shell.add_css_class('med-row');

            const line1 = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
            const title = new Gtk.Label({ label: stats.name, xalign: 0, hexpand: true, wrap: true });
            title.add_css_class('med-row-title');
            const titleWrap = this.makeMedicationNameWithAvatar(med, title);

            const scheduleBadge = new Gtk.Label({ label: med.schedule2 ? 'Schedule II' : 'Standard', xalign: 0, valign: Gtk.Align.CENTER });
            scheduleBadge.add_css_class('badge');
            scheduleBadge.add_css_class(med.schedule2 ? 'badge-s2' : 'badge-standard');

            line1.append(titleWrap);
            line1.append(scheduleBadge);

            const line2 = new Gtk.Label({ label: `${stats.dosage}  |  On hand: ${stats.current} pills  |  Daily: ${stats.dailyPills.toFixed(1)} pills`, xalign: 0, wrap: true });
            line2.add_css_class('med-row-sub');
            const modifier = this.normalizeModifierLabel(med.modifier);
            const form = this.normalizeFormLabel(med.form);
            const adjustedCurrent = Number.isFinite(stats.effectiveCurrent) ? stats.effectiveCurrent : stats.current;
            const onHandText = stats.supplyMode === 'days'
                ? `Remaining: ${stats.current} days`
                : (Math.round(adjustedCurrent) !== Math.round(stats.current)
                    ? `On hand: ${stats.current} pills (${adjustedCurrent.toFixed(1)} with split pills)`
                    : `On hand: ${stats.current} pills`);
            const cadenceText = stats.prn
                ? 'PRN'
                : (stats.scheduleEveryDays > 1 ? `Every ${stats.scheduleEveryDays} days` : 'Daily');
            const usageText = stats.prn
                ? 'Usage: as needed'
                : (stats.supplyMode === 'days'
                    ? `Package tracking: ${stats.current} days estimated remaining`
                    : `Daily avg: ${stats.dailyPills.toFixed(2)} pills`);
            line2.set_label(`${stats.dosage}  |  ${modifier}  |  ${form}  |  ${cadenceText}  |  ${onHandText}  |  ${usageText}`);

            const daysText = stats.supplyMode === 'days'
                ? `Estimated package duration: ${stats.lastDoseLabel || 'N/A'}`
                : `Last scheduled dose: ${stats.lastDoseLabel || 'N/A'}`;

            const line3 = new Gtk.Label({ label: daysText, xalign: 0 });
            line3.add_css_class('med-row-days');
            if (Number.isFinite(stats.daysLeft) && stats.daysLeft <= 7) {
                line3.add_css_class('danger-text');
            }

            shell.append(line1);
            shell.append(line2);
            shell.append(line3);

            row.set_child(shell);
            this.medList.append(row);

            if (med.id === this.selectedId) {
                this.medList.select_row(row);
            }
        }
    }

    refreshEditor() {
        let child = this.editorContent.get_first_child();
        while (child) {
            const next = child.get_next_sibling();
            this.editorContent.remove(child);
            child = next;
        }

        const med = this.medications.find((m) => m.id === this.selectedId);
        if (!med) {
            const empty = new Gtk.Label({ label: 'Add a medication to begin.', xalign: 0 });
            empty.add_css_class('panel-hint');
            this.editorContent.append(empty);
            return;
        }

        const nameEntry = this.makeEntryRow('Name', med.name, (value) => {
            med.name = value || 'Unnamed medication';
            const appearance = this.ensureMedicationAppearance(med);
            appearance.apiAutofillAttempted = false;
            appearance.sourceMode = 'auto';
            appearance.selectedSourceKey = '';
            appearance.sourceLabel = '';
            appearance.sourceNdc = '';
            this.persistData();
            this.refreshDerivedViews();
            this.refreshSetupAvatarList();
            this.queueScheduleRefreshForMedication(med, 900);
            this.requestAvatarAutofillIfNeeded(med);
        });

        const dosageRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const dosageLabel = new Gtk.Label({ label: 'Dosage', xalign: 0, hexpand: true });
        dosageLabel.add_css_class('field-label');
        const dosageInput = new Gtk.Entry({ text: med.dosage || '', hexpand: true });
        dosageInput.connect('changed', (w) => {
            med.dosage = w.get_text() || '';
            this.persistData();
            this.refreshDerivedViews();
        });
        const cuttingDropdown = new Gtk.ComboBoxText({ valign: Gtk.Align.CENTER });
        const cuttingOptions = ['Not cut', 'Half', 'Quarter', 'Third'];
        for (const option of cuttingOptions) {
            cuttingDropdown.append_text(option);
        }
        const currentCutting = `${med.cutting || ''}`.trim();
        const cuttingIndex = cuttingOptions.indexOf(currentCutting);
        cuttingDropdown.set_active(cuttingIndex >= 0 ? cuttingIndex : 0);
        this.setUniformControlHeight(cuttingDropdown);
        cuttingDropdown.connect('changed', (w) => {
            med.cutting = w.get_active_text() || 'Not cut';
            this.persistData();
            this.refreshDerivedViews();
        });
        const cuttingWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
        const cuttingLabel = new Gtk.Label({ label: 'Cutting', xalign: 0 });
        cuttingLabel.add_css_class('panel-hint');
        cuttingWrap.append(cuttingLabel);
        cuttingWrap.append(cuttingDropdown);
        if (this.medicationUsesDosage(med)) {
            dosageRow.append(dosageLabel);
            dosageRow.append(dosageInput);
        }
        if (this.medicationSupportsCutting(med)) {
            dosageRow.append(cuttingWrap);
        }
        const lookupBlock = this.buildMedicationLookupBlock(med);

        const pillsRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const pillsLabel = new Gtk.Label({
            label: this.medicationUsesDaySupply(med) ? 'Current days remaining' : 'Current pills on hand (use +/-)',
            xalign: 0,
            hexpand: true,
        });
        pillsLabel.add_css_class('field-label');

        const pillsSpin = new Gtk.SpinButton({
            adjustment: new Gtk.Adjustment({ lower: 0, upper: 100000, step_increment: 1, page_increment: 10, value: this.getMedicationSupplyAmount(med) }),
            numeric: true,
            climb_rate: 1,
            digits: 0,
            width_chars: 8,
        });
        pillsSpin.connect('value-changed', (w) => {
            if (!this.setMedicationSupplyAmountWithHistory(med, w.get_value(), 'manual-adjustment')) {
                return;
            }
            this.persistData();
            this.refreshDerivedViews();
        });

        pillsRow.append(pillsLabel);
        pillsRow.append(pillsSpin);

        const prnRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const prnLabel = new Gtk.Label({ label: 'PRN (as needed)', xalign: 0, hexpand: true });
        prnLabel.add_css_class('field-label');
        const prnSwitch = new Gtk.Switch({ active: !!med.prn });
        prnSwitch.connect('state-set', (_sw, state) => {
            med.prn = state;
            this.persistData();
            this.refreshDerivedViews();
            return false;
        });
        prnRow.append(prnLabel);
        prnRow.append(prnSwitch);

        const cadenceRow = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const cadenceLabel = new Gtk.Label({ label: 'Taken every (days)', xalign: 0, hexpand: true });
        cadenceLabel.add_css_class('field-label');
        const cadenceSpin = new Gtk.SpinButton({
            adjustment: new Gtk.Adjustment({
                lower: 1,
                upper: 365,
                step_increment: 1,
                page_increment: 7,
                value: Math.max(1, Math.round(Number(med.scheduleEveryDays) || 1)),
            }),
            numeric: true,
            climb_rate: 1,
            digits: 0,
            width_chars: 6,
        });
        cadenceSpin.connect('value-changed', (w) => {
            med.scheduleEveryDays = Math.max(1, Math.round(w.get_value()));
            this.persistData();
            this.refreshDerivedViews();
        });
        const cadenceHint = new Gtk.Label({ label: '1 = daily, 2 = every other day, 7 = weekly', xalign: 0 });
        cadenceHint.add_css_class('panel-hint');
        const cadenceWrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, hexpand: true });
        cadenceWrap.append(cadenceLabel);
        cadenceWrap.append(cadenceHint);
        cadenceRow.append(cadenceWrap);
        cadenceRow.append(cadenceSpin);

        const reminderLeadDays = this.ensureMedicationReminderLeadDays(med);
        const remindersBlock = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6 });
        remindersBlock.add_css_class('dose-block');
        const remindersTitle = new Gtk.Label({ label: 'Reminder timing (days before runout)', xalign: 0 });
        remindersTitle.add_css_class('field-label');
        const remindersHint = new Gtk.Label({
            label: 'Each reminder below is scheduled relative to this medication’s runout date.',
            xalign: 0,
            wrap: true,
        });
        remindersHint.add_css_class('panel-hint');
        remindersBlock.append(remindersTitle);
        remindersBlock.append(remindersHint);

        const appendReminderLeadRow = (labelText, key, fallbackValue = 0) => {
            const row = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
            const rowLabel = new Gtk.Label({ label: labelText, xalign: 0, hexpand: true, wrap: true });
            rowLabel.add_css_class('field-label');
            const spin = new Gtk.SpinButton({
                adjustment: new Gtk.Adjustment({
                    lower: 0,
                    upper: 60,
                    step_increment: 1,
                    page_increment: 5,
                    value: Math.max(0, Math.round(Number(reminderLeadDays[key]) || fallbackValue)),
                }),
                numeric: true,
                climb_rate: 1,
                digits: 0,
                width_chars: 5,
            });
            spin.connect('value-changed', (w) => {
                const nextReminderLeadDays = this.ensureMedicationReminderLeadDays(med);
                nextReminderLeadDays[key] = Math.max(0, Math.round(w.get_value()));
                med.reminderLeadDays = nextReminderLeadDays;
                this.scheduleReminderTimingPersistAndRefresh();
            });
            row.append(rowLabel);
            row.append(spin);
            remindersBlock.append(row);
        };
        appendReminderLeadRow('Count pills to verify totals', 'countVerifyTotals', 14);
        appendReminderLeadRow('Check prescription ready', 'checkPrescriptionReady', 7);
        appendReminderLeadRow('Order refill', 'orderRefill', 7);
        appendReminderLeadRow('Pick up or track delivery', 'receiveRefill', this.getMedicationRefillLeadDayDefault(med));
        appendReminderLeadRow('Unpack and count received medication', 'unpackReceived', this.getMedicationRefillLeadDayDefault(med));

        const dosesBlock = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6 });
        dosesBlock.add_css_class('dose-block');

        const doseHeader = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const doseTitle = new Gtk.Label({
            label: this.medicationUsesDaySupply(med) ? 'Dose schedule (time + uses per dose)' : 'Dose schedule (time + pills per dose)',
            xalign: 0,
            hexpand: true,
        });
        doseTitle.add_css_class('field-label');

        const addDoseBtn = new Gtk.Button({ label: 'Add Dose Time' });
        addDoseBtn.add_css_class('pill-btn');
        addDoseBtn.connect('clicked', () => {
            med.doses = Array.isArray(med.doses) ? med.doses : [];
            const used = new Set((med.doses || []).map((d) => normalizeTimeValue(d && d.time)).filter((t) => !!t));
            const nextGlobal = (this.globalDoseTimes || []).find((t) => !used.has(t));
            med.doses.push({ time: nextGlobal || '12:00', pills: 1 });
            this.syncMedicationSelectedTimesFromDoses(med);
            this.persistData();
            this.refreshEditor();
            this.refreshDerivedViews();
        });

        doseHeader.append(doseTitle);
        doseHeader.append(addDoseBtn);
        dosesBlock.append(doseHeader);

        const doses = sortDoses(Array.isArray(med.doses) ? med.doses : []);
        med.doses = doses;

        for (let i = 0; i < doses.length; i += 1) {
            const dose = doses[i];
            const row = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });

            const timeEntry = new Gtk.Entry({ text: dose.time || '08:00', width_chars: 8 });
            timeEntry.set_placeholder_text('HH:MM');
            timeEntry.connect('changed', (w) => {
                dose.time = w.get_text();
                this.syncMedicationSelectedTimesFromDoses(med);
                this.persistData();
                this.refreshDerivedViews();
            });

            const pillsPerDose = new Gtk.SpinButton({
                adjustment: new Gtk.Adjustment({ lower: 0, upper: 1000, step_increment: 1, page_increment: 5, value: Math.round(dose.pills || 1) }),
                numeric: true,
                climb_rate: 1,
                digits: 0,
                width_chars: 5,
            });
            pillsPerDose.connect('value-changed', (w) => {
                dose.pills = Math.max(0, Math.round(w.get_value()));
                this.persistData();
                this.refreshDerivedViews();
            });

            const removeBtn = new Gtk.Button({ label: 'Remove' });
            removeBtn.add_css_class('destructive-action');
            removeBtn.add_css_class('pill-btn');
            removeBtn.connect('clicked', () => {
                med.doses.splice(i, 1);
                this.syncMedicationSelectedTimesFromDoses(med);
                this.persistData();
                this.refreshEditor();
                this.refreshDerivedViews();
            });

            row.append(new Gtk.Label({ label: 'Time', xalign: 0 }));
            row.append(timeEntry);
            row.append(new Gtk.Label({ label: this.medicationUsesDaySupply(med) ? 'Uses' : 'Pills', xalign: 0 }));
            row.append(pillsPerDose);
            row.append(removeBtn);

            dosesBlock.append(row);
        }

        const deleteBtn = new Gtk.Button({ label: 'Delete Medication' });
        deleteBtn.add_css_class('destructive-action');
        deleteBtn.add_css_class('pill-btn');
        deleteBtn.connect('clicked', () => {
            this.showDeleteMedicationDialog(med);
        });

        this.editorContent.append(nameEntry);
        if (this.medicationUsesDosage(med) || this.medicationSupportsCutting(med)) {
            this.editorContent.append(dosageRow);
        }
        this.editorContent.append(lookupBlock);
        this.editorContent.append(pillsRow);
        this.editorContent.append(prnRow);
        this.editorContent.append(cadenceRow);
        this.editorContent.append(remindersBlock);
        this.editorContent.append(dosesBlock);
        this.editorContent.append(deleteBtn);
    }

    showDeleteMedicationDialog(med) {
        const dialog = new Gtk.Dialog({
            transient_for: this.window,
            modal: true,
            title: 'Confirm Deletion',
        });

        dialog.add_button('Cancel', Gtk.ResponseType.CANCEL);
        dialog.add_button('Delete Medication', Gtk.ResponseType.ACCEPT);

        const content = dialog.get_content_area();
        const message = new Gtk.Label({
            label: `Are you sure you want to delete \"${med.name || 'this medication'}\"? This cannot be undone.`,
            wrap: true,
            xalign: 0,
            margin_top: 10,
            margin_bottom: 10,
            margin_start: 10,
            margin_end: 10,
        });
        content.append(message);

        dialog.connect('response', (_dlg, response) => {
            if (response === Gtk.ResponseType.ACCEPT) {
                this.medications = this.medications.filter((m) => m.id !== med.id);
                if (this.selectedId === med.id) {
                    this.selectedId = this.medications.length > 0 ? this.medications[0].id : null;
                }
                this.persistData();
                this.refreshAll();
            }
            dialog.close();
        });

        dialog.present();
    }

    showAddMedicationDialog() {
        const dialog = new Gtk.Dialog({
            transient_for: this.window,
            modal: true,
            title: 'Confirm Add Medication',
        });

        dialog.add_button('Cancel', Gtk.ResponseType.CANCEL);
        dialog.add_button('Add Medication', Gtk.ResponseType.ACCEPT);

        const content = dialog.get_content_area();
        const message = new Gtk.Label({
            label: 'Are you sure you want to add a new medication?',
            wrap: true,
            xalign: 0,
            margin_top: 10,
            margin_bottom: 10,
            margin_start: 10,
            margin_end: 10,
        });
        content.append(message);

        dialog.connect('response', (_dlg, response) => {
            if (response === Gtk.ResponseType.ACCEPT) {
                const med = defaultMedication();
                this.ensureMedicationReminderLeadDays(med);
                this.medications.push(med);
                this.selectedId = med.id;
                this.persistData();
                this.refreshAll();
                this.setScreenByName('medications');
            }
            dialog.close();
        });

        dialog.present();
    }

    buildSetupLookupBlock() {
        const block = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8 });
        block.add_css_class('dose-block');

        const title = new Gtk.Label({ label: 'Lookup Medication (RxNorm + openFDA)', xalign: 0 });
        title.add_css_class('field-label');

        const row = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const queryEntry = new Gtk.Entry({ hexpand: true });
        queryEntry.set_placeholder_text('Search generic or brand name');
        const predictionPanel = this.attachLocalPredictionCompletion(queryEntry);
        row.append(queryEntry);

        const statusLabel = new Gtk.Label({ label: 'Search and add medications to your list.', xalign: 0, wrap: true });
        statusLabel.add_css_class('panel-hint');

        const resultList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        resultList.add_css_class('med-list');

        const resultScroll = new Gtk.ScrolledWindow({
            min_content_height: 0,
            vexpand: true,
            hexpand: true,
            has_frame: false,
        });
        this.configureScrollContainer(resultScroll);
        resultScroll.set_child(resultList);

        const executeLookup = () => {
            const query = queryEntry.get_text().trim();
            if (!query) {
                statusLabel.set_label('Type a medication name to search.');
                this.clearListBox(resultList);
                return;
            }

            const requestId = this.lookupRequestId + 1;
            this.lookupRequestId = requestId;
            statusLabel.set_label('Searching RxNorm and openFDA...');
            this.clearListBox(resultList);

            this.lookupMedicationApi(query, (err, results) => {
                if (requestId !== this.lookupRequestId) {
                    return;
                }

                if (err) {
                    statusLabel.set_label(`Lookup failed: ${err}`);
                    return;
                }

                if (!results || results.length === 0) {
                    statusLabel.set_label('No matches found.');
                    return;
                }

                for (const result of results) {
                    this.addPredictionName(result.displayName);
                }

                statusLabel.set_label(`${results.length} match(es) found. Pick one to add.`);
                for (const result of results) {
                    const listRow = new Gtk.ListBoxRow();
                    const shell = new Gtk.Box({
                        orientation: Gtk.Orientation.VERTICAL,
                        spacing: 4,
                        margin_top: 8,
                        margin_bottom: 8,
                        margin_start: 8,
                        margin_end: 8,
                    });

                    const top = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
                    const nameLabel = new Gtk.Label({
                        label: `${result.nameType}: ${result.displayName}`,
                        xalign: 0,
                        hexpand: true,
                        wrap: true,
                    });
                    nameLabel.add_css_class('med-row-title');

                    const dosageDropdown = new Gtk.ComboBoxText();
                    const dosageOptions = Array.isArray(result.dosageOptions) ? result.dosageOptions : [];
                    if (dosageOptions.length > 0) {
                        for (const dose of dosageOptions) {
                            dosageDropdown.append_text(dose);
                        }
                        dosageDropdown.set_active(0);
                    } else {
                        dosageDropdown.append_text('No dosage listed');
                        dosageDropdown.set_active(0);
                        dosageDropdown.set_sensitive(false);
                    }
                    this.setUniformControlHeight(dosageDropdown);

                    const modifierDropdown = new Gtk.ComboBoxText();
                    const modifierOptions = Array.isArray(result.modifierOptions) ? result.modifierOptions : ['Standard/IR'];
                    for (const modifier of modifierOptions) {
                        modifierDropdown.append_text(this.normalizeModifierLabel(modifier));
                    }
                    modifierDropdown.set_active(0);
                    this.setUniformControlHeight(modifierDropdown);

                    const formDropdown = new Gtk.ComboBoxText();
                    const formOptions = Array.isArray(result.formOptions) ? result.formOptions : ['Unspecified'];
                    const normalizedFormOptions = this.buildForcedFormOptions(formOptions, result.displayName);
                    for (const form of normalizedFormOptions) {
                        formDropdown.append_text(form);
                    }
                    formDropdown.set_active(0);
                    this.setUniformControlHeight(formDropdown);

                    const cuttingDropdown = new Gtk.ComboBoxText();
                    const cuttingOptions = ['Not cut', 'Half', 'Quarter', 'Third'];
                    for (const option of cuttingOptions) {
                        cuttingDropdown.append_text(option);
                    }
                    cuttingDropdown.set_active(0);
                    this.setUniformControlHeight(cuttingDropdown);

                    const syncLookupControlsForForm = () => {
                        const currentForm = this.normalizeFormLabel(formDropdown.get_active_text());
                        const supportsCutting = !this.formUsesDaySupply(currentForm);
                        const supportsDosage = !this.formUsesDaySupply(currentForm);
                        dosageDropdown.set_sensitive(supportsDosage && dosageOptions.length > 0);
                        cuttingDropdown.set_sensitive(supportsCutting);
                        if (!supportsCutting) {
                            cuttingDropdown.set_active(0);
                        }
                    };
                    formDropdown.connect('changed', syncLookupControlsForForm);
                    syncLookupControlsForForm();

                    const addBtn = new Gtk.Button({ label: 'Add' });
                    addBtn.add_css_class('pill-btn');
                    this.setUniformControlHeight(addBtn);

                    const makeLabeledControl = (labelText, control) => {
                        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                        const lbl = new Gtk.Label({ label: labelText, xalign: 0 });
                        lbl.add_css_class('panel-hint');
                        wrap.append(lbl);
                        wrap.append(control);
                        return wrap;
                    };

                    const scheduleText = result.scheduleLabel === 'Unknown'
                        ? 'Schedule unknown'
                        : (result.scheduleLabel === 'Not controlled'
                            ? 'Not controlled'
                            : `Schedule ${result.scheduleLabel}`);
                    const detail = new Gtk.Label({
                        label: `RxCUI ${result.rxcui}  |  ${scheduleText}`,
                        xalign: 0,
                        wrap: true,
                    });
                    detail.add_css_class('med-row-sub');

                    addBtn.connect('clicked', () => {
                        const modifier = this.normalizeModifierLabel(modifierDropdown.get_active_text());
                        const form = this.normalizeFormLabel(formDropdown.get_active_text());
                        const dosage = this.formUsesDaySupply(form) ? '' : (dosageDropdown.get_sensitive() ? (dosageDropdown.get_active_text() || '') : '');
                        const cutting = this.formUsesDaySupply(form) ? 'Not cut' : (cuttingDropdown.get_active_text() || 'Not cut');
                        const alreadyExists = this.medications.some((m) => {
                            const sameName = (m.name || '').trim().toLowerCase() === (result.displayName || '').trim().toLowerCase();
                            const sameDosage = this.formUsesDaySupply(form)
                                ? true
                                : (m.dosage || '').trim().toLowerCase() === (dosage || '').trim().toLowerCase();
                            const sameModifier = (m.modifier || '').trim().toLowerCase() === (modifier || '').trim().toLowerCase();
                            const sameForm = (m.form || '').trim().toLowerCase() === (form || '').trim().toLowerCase();
                            const sameCutting = (m.cutting || 'Not cut').trim().toLowerCase() === cutting.trim().toLowerCase();
                            return sameName && sameDosage && sameModifier && sameForm && sameCutting;
                        });
                        if (alreadyExists) {
                            statusLabel.set_label('That medication, dosage, release, and form is already selected.');
                            return;
                        }

                        const med = defaultMedication();
                        med.name = result.displayName;
                        med.dosage = dosage;
                        med.modifier = modifier;
                        med.form = form;
                        med.cutting = cutting;
                        this.ensureMedicationSupplyTracking(med);
                        this.setMedicationSupplyAmount(med, this.medicationUsesDaySupply(med) ? 30 : 0);
                        med.schedule2 = !!result.schedule2;
                        med.prn = false;
                        med.scheduleEveryDays = Math.max(1, Math.round(Number(med.scheduleEveryDays) || 1));
                        med.selectedTimes = this.globalDoseTimes.length > 0 ? [this.globalDoseTimes[0]] : [];
                        this.ensureMedicationReminderLeadDays(med);
                        this.syncMedicationDosesFromSelectedTimes(med);

                        this.medications.push(med);
                        this.addPredictionName(med.name);
                        this.selectedId = med.id;
                        const appearance = this.ensureMedicationAppearance(med);
                        appearance.apiAutofillAttempted = false;
                        appearance.sourceMode = 'auto';
                        appearance.selectedSourceKey = '';
                        appearance.sourceLabel = '';
                        appearance.sourceNdc = '';
                        this.persistData();
                        this.refreshAll();
                        this.requestAvatarAutofillIfNeeded(med);
                        statusLabel.set_label(this.medicationUsesDosage(med)
                            ? `Added ${med.name} (${med.dosage}, ${med.modifier}, ${med.form}).`
                            : `Added ${med.name} (${med.modifier}, ${med.form}).`);
                    });

                    top.append(nameLabel);
                    if (!this.formUsesDaySupply(this.normalizeFormLabel(formDropdown.get_active_text()))) {
                        top.append(makeLabeledControl('Dosage', dosageDropdown));
                    }
                    top.append(makeLabeledControl('Release', modifierDropdown));
                    top.append(makeLabeledControl('Form', formDropdown));
                    if (!this.formUsesDaySupply(this.normalizeFormLabel(formDropdown.get_active_text()))) {
                        top.append(makeLabeledControl('Cutting', cuttingDropdown));
                    }
                    top.append(makeLabeledControl(' ', addBtn));
                    shell.append(top);
                    shell.append(detail);
                    listRow.set_child(shell);
                    resultList.append(listRow);
                }
            });
        };

        queryEntry.connect('activate', executeLookup);
        queryEntry.connect('changed', () => {
            const text = queryEntry.get_text().trim();
            if (!text) {
                statusLabel.set_label('Type a medication name to search.');
                this.clearListBox(resultList);
                return;
            }
            statusLabel.set_label('Keep typing to pick a local suggestion, or press Enter to query the API.');
            this.clearListBox(resultList);
        });

        block.append(title);
        block.append(row);
        block.append(predictionPanel);
        block.append(statusLabel);
        block.append(resultScroll);
        return block;
    }

    buildMedicationLookupBlock(med) {
        const block = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8 });
        block.add_css_class('dose-block');

        const title = new Gtk.Label({ label: 'Lookup Medication (RxNorm + openFDA)', xalign: 0 });
        title.add_css_class('field-label');

        const row = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const queryEntry = new Gtk.Entry({ hexpand: true });
        queryEntry.set_placeholder_text('Search generic or brand name');
        const predictionPanel = this.attachLocalPredictionCompletion(queryEntry);
        row.append(queryEntry);

        const statusLabel = new Gtk.Label({ label: 'Search to normalize medication details.', xalign: 0, wrap: true });
        statusLabel.add_css_class('panel-hint');

        const resultList = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        resultList.add_css_class('med-list');

        const resultScroll = new Gtk.ScrolledWindow({
            min_content_height: 0,
            vexpand: true,
            hexpand: true,
            has_frame: false,
        });
        this.configureScrollContainer(resultScroll);
        resultScroll.set_child(resultList);

        const executeLookup = () => {
            const query = queryEntry.get_text().trim();
            if (!query) {
                statusLabel.set_label('Enter a medication name first.');
                return;
            }

            const requestId = this.lookupRequestId + 1;
            this.lookupRequestId = requestId;
            statusLabel.set_label('Searching RxNorm and openFDA...');
            this.clearListBox(resultList);

            this.lookupMedicationApi(query, (err, results) => {
                if (requestId !== this.lookupRequestId) {
                    return;
                }

                if (err) {
                    statusLabel.set_label(`Lookup failed: ${err}`);
                    return;
                }

                if (!results || results.length === 0) {
                    statusLabel.set_label('No matches found.');
                    return;
                }

                for (const result of results) {
                    this.addPredictionName(result.displayName);
                }

                statusLabel.set_label(`${results.length} match(es) found. Pick one to apply.`);
                for (const result of results) {
                    const listRow = new Gtk.ListBoxRow();
                    const shell = new Gtk.Box({
                        orientation: Gtk.Orientation.VERTICAL,
                        spacing: 4,
                        margin_top: 8,
                        margin_bottom: 8,
                        margin_start: 8,
                        margin_end: 8,
                    });

                    const top = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
                    const nameLabel = new Gtk.Label({
                        label: `${result.nameType}: ${result.displayName}`,
                        xalign: 0,
                        hexpand: true,
                        wrap: true,
                    });
                    nameLabel.add_css_class('med-row-title');

                    const dosageDropdown = new Gtk.ComboBoxText();
                    const dosageOptions = Array.isArray(result.dosageOptions) ? result.dosageOptions : [];
                    if (dosageOptions.length > 0) {
                        for (const dose of dosageOptions) {
                            dosageDropdown.append_text(dose);
                        }
                        dosageDropdown.set_active(0);
                    } else {
                        dosageDropdown.append_text('No dosage listed');
                        dosageDropdown.set_active(0);
                        dosageDropdown.set_sensitive(false);
                    }
                    this.setUniformControlHeight(dosageDropdown);

                    const modifierDropdown = new Gtk.ComboBoxText();
                    const modifierOptions = Array.isArray(result.modifierOptions) ? result.modifierOptions : ['Standard/IR'];
                    for (const modifier of modifierOptions) {
                        modifierDropdown.append_text(this.normalizeModifierLabel(modifier));
                    }
                    modifierDropdown.set_active(0);
                    this.setUniformControlHeight(modifierDropdown);

                    const formDropdown = new Gtk.ComboBoxText();
                    const formOptions = Array.isArray(result.formOptions) ? result.formOptions : ['Unspecified'];
                    const normalizedFormOptions = this.buildForcedFormOptions(formOptions, result.displayName);
                    for (const form of normalizedFormOptions) {
                        formDropdown.append_text(form);
                    }
                    formDropdown.set_active(0);
                    this.setUniformControlHeight(formDropdown);

                    const cuttingDropdown = new Gtk.ComboBoxText();
                    const cuttingOptions = ['Not cut', 'Half', 'Quarter', 'Third'];
                    for (const option of cuttingOptions) {
                        cuttingDropdown.append_text(option);
                    }
                    const targetCutting = `${med.cutting || 'Not cut'}`.trim();
                    const targetCuttingIndex = cuttingOptions.indexOf(targetCutting);
                    cuttingDropdown.set_active(targetCuttingIndex >= 0 ? targetCuttingIndex : 0);
                    this.setUniformControlHeight(cuttingDropdown);

                    const syncApplyControlsForForm = () => {
                        const currentForm = this.normalizeFormLabel(formDropdown.get_active_text());
                        const supportsCutting = !this.formUsesDaySupply(currentForm);
                        const supportsDosage = !this.formUsesDaySupply(currentForm);
                        dosageDropdown.set_sensitive(supportsDosage && dosageOptions.length > 0);
                        cuttingDropdown.set_sensitive(supportsCutting);
                        if (!supportsCutting) {
                            cuttingDropdown.set_active(0);
                        }
                    };
                    formDropdown.connect('changed', syncApplyControlsForForm);
                    syncApplyControlsForForm();

                    const applyBtn = new Gtk.Button({ label: 'Use This' });
                    applyBtn.add_css_class('pill-btn');
                    this.setUniformControlHeight(applyBtn);

                    const makeLabeledControl = (labelText, control) => {
                        const wrap = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2 });
                        const lbl = new Gtk.Label({ label: labelText, xalign: 0 });
                        lbl.add_css_class('panel-hint');
                        wrap.append(lbl);
                        wrap.append(control);
                        return wrap;
                    };

                    const scheduleText = result.scheduleLabel === 'Unknown'
                        ? 'Schedule unknown'
                        : (result.scheduleLabel === 'Not controlled'
                            ? 'Not controlled'
                            : `Schedule ${result.scheduleLabel}`);
                    const detail = new Gtk.Label({
                        label: `RxCUI ${result.rxcui}  |  ${scheduleText}`,
                        xalign: 0,
                        wrap: true,
                    });
                    detail.add_css_class('med-row-sub');

                    applyBtn.connect('clicked', () => {
                        const target = this.medications.find((m) => m.id === med.id);
                        if (!target) {
                            statusLabel.set_label('Medication no longer exists.');
                            return;
                        }

                        target.name = result.displayName;
                        if (this.formUsesDaySupply(target.form)) {
                            target.dosage = '';
                        } else if (dosageDropdown.get_sensitive()) {
                            const selectedDosage = dosageDropdown.get_active_text();
                            if (selectedDosage) {
                                target.dosage = selectedDosage;
                            }
                        }
                        const selectedModifier = modifierDropdown.get_active_text();
                        if (selectedModifier) {
                            target.modifier = this.normalizeModifierLabel(selectedModifier);
                        }
                        const selectedForm = formDropdown.get_active_text();
                        if (selectedForm) {
                            target.form = this.normalizeFormLabel(selectedForm);
                        }
                        const selectedCutting = cuttingDropdown.get_active_text();
                        if (selectedCutting && this.medicationSupportsCutting(target)) {
                            target.cutting = selectedCutting;
                        } else {
                            target.cutting = 'Not cut';
                        }
                        this.ensureMedicationSupplyTracking(target);
                        target.selectedTimes = this.ensureMedicationSelectedTimes(target);
                        this.syncMedicationDosesFromSelectedTimes(target);
                        if (typeof result.schedule2 === 'boolean') {
                            target.schedule2 = result.schedule2;
                        }
                        const appearance = this.ensureMedicationAppearance(target);
                        appearance.apiAutofillAttempted = false;
                        appearance.sourceMode = 'auto';
                        appearance.selectedSourceKey = '';
                        appearance.sourceLabel = '';
                        appearance.sourceNdc = '';

                        this.persistData();
                        this.refreshAll();
                        this.requestAvatarAutofillIfNeeded(target);
                        statusLabel.set_label(`Applied API result to ${target.name}.`);
                    });

                    top.append(nameLabel);
                    if (!this.formUsesDaySupply(this.normalizeFormLabel(formDropdown.get_active_text()))) {
                        top.append(makeLabeledControl('Dosage', dosageDropdown));
                    }
                    top.append(makeLabeledControl('Release', modifierDropdown));
                    top.append(makeLabeledControl('Form', formDropdown));
                    if (!this.formUsesDaySupply(this.normalizeFormLabel(formDropdown.get_active_text()))) {
                        top.append(makeLabeledControl('Cutting', cuttingDropdown));
                    }
                    top.append(makeLabeledControl(' ', applyBtn));
                    shell.append(top);
                    shell.append(detail);
                    listRow.set_child(shell);
                    resultList.append(listRow);
                }
            });
        };

        queryEntry.connect('activate', executeLookup);
        queryEntry.connect('changed', () => {
            const text = queryEntry.get_text().trim();
            if (!text) {
                statusLabel.set_label('Search to normalize medication details.');
                this.clearListBox(resultList);
                return;
            }
            statusLabel.set_label('Keep typing to pick a local suggestion, or press Enter to query the API.');
            this.clearListBox(resultList);
        });

        block.append(title);
        block.append(row);
        block.append(predictionPanel);
        block.append(statusLabel);
        block.append(resultScroll);
        return block;
    }

    makeEntryRow(labelText, currentText, onChanged) {
        const row = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
        const label = new Gtk.Label({ label: labelText, xalign: 0, hexpand: true });
        label.add_css_class('field-label');

        const entry = new Gtk.Entry({ text: currentText || '', hexpand: true });
        entry.connect('changed', (w) => onChanged(w.get_text()));

        row.append(label);
        row.append(entry);
        return row;
    }

    refreshDashboard() {
        this.clearListBox(this.dashboardRiskList);

        if (this.globalStats.meds.length === 0) {
            const row = new Gtk.ListBoxRow();
            row.set_child(new Gtk.Label({ label: 'No medications yet.', xalign: 0, margin_top: 8, margin_bottom: 8, margin_start: 8, margin_end: 8 }));
            this.dashboardRiskList.append(row);
        } else {
            const sorted = [...this.globalStats.meds].sort((a, b) => a.daysLeft - b.daysLeft);
            const topRisk = sorted.slice(0, 5);
            for (const risk of topRisk) {
                const row = new Gtk.ListBoxRow();
                const label = new Gtk.Label({
                    label: `${risk.name} (${risk.dosage}) • Last dose: ${risk.lastDoseLabel || 'N/A'}`,
                    xalign: 0,
                    hexpand: true,
                    wrap: true,
                });
                if (Number.isFinite(risk.daysLeft) && risk.daysLeft <= 7) {
                    label.add_css_class('danger-text');
                }
                const med = this.medications.find((candidate) => candidate.id === risk.id);
                const shell = new Gtk.Box({
                    orientation: Gtk.Orientation.HORIZONTAL,
                    spacing: 10,
                    margin_top: 8,
                    margin_bottom: 8,
                    margin_start: 8,
                    margin_end: 8,
                });
                shell.append(med ? this.makeMedicationAvatarWidget(med) : this.makeMedicationAvatarPlaceholder());
                shell.append(label);
                row.set_child(shell);
                this.dashboardRiskList.append(row);
            }
        }

    }

    refreshReminders() {
        this.clearListBox(this.remindersList);
        if (this.reminderHistoryBtn) {
            const count = this.reminderCompletionHistory.length;
            this.reminderHistoryBtn.set_sensitive(count > 0);
            this.reminderHistoryBtn.set_label(count > 0 ? `History/Undo (${count})` : 'History/Undo');
        }

        if (this.reminders.length === 0) {
            const row = new Gtk.ListBoxRow();
            const label = new Gtk.Label({
                label: 'No reminders yet. Add doses and on-hand supply to generate timing alerts.',
                xalign: 0,
                wrap: true,
                margin_top: 8,
                margin_bottom: 8,
                margin_start: 8,
                margin_end: 8,
            });
            label.add_css_class('panel-hint');
            row.set_child(label);
            this.remindersList.append(row);
            return;
        }

        for (const item of this.reminders) {
            const row = new Gtk.ListBoxRow();
            const med = this.medications.find((candidate) => candidate.id === item.medId);

            const shell = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 4, margin_top: 8, margin_bottom: 8, margin_start: 8, margin_end: 8 });
            shell.add_css_class('reminder-row');

            const top = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
            const textBlock = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, hexpand: true });
            const medNameLabel = new Gtk.Label({ label: item.medName, xalign: 0, hexpand: true, wrap: true });
            medNameLabel.add_css_class('reminder-title');
            const reminderKindLabel = new Gtk.Label({ label: item.kind, xalign: 0, hexpand: true, wrap: true });
            reminderKindLabel.add_css_class('reminder-sub');
            textBlock.append(medNameLabel);
            textBlock.append(reminderKindLabel);

            const doneCheck = new Gtk.CheckButton({ label: 'Done', active: false, valign: Gtk.Align.CENTER });
            doneCheck.connect('toggled', (w) => {
                if (!w.get_active()) {
                    return;
                }
                this.handleReminderCompletion(item, w);
            });

            const badge = new Gtk.Label({ label: item.schedule2 ? 'S2' : 'STD', valign: Gtk.Align.CENTER });
            badge.add_css_class('badge');
            badge.add_css_class(item.schedule2 ? 'badge-s2' : 'badge-standard');

            top.append(med ? this.makeMedicationAvatarWidget(med) : this.makeMedicationAvatarPlaceholder());
            top.append(textBlock);
            top.append(badge);
            top.append(doneCheck);

            const dateLabel = item.dueDate ? item.dueDate.format('%b %d, %Y') : 'Unknown date';
            const summary = new Gtk.Label({
                label: `${dateLabel}  •  ${this.describeDueIn(item.dueInDays)}`,
                xalign: 0,
                wrap: true,
            });
            summary.add_css_class('reminder-sub');

            if (item.isPast) {
                summary.add_css_class('danger-text');
            } else if (item.isUrgent) {
                summary.add_css_class('warning-text');
            }

            shell.append(top);
            shell.append(summary);
            row.set_child(shell);
            this.remindersList.append(row);
        }
    }

    showReminderHistoryDialog() {
        const dialog = new Gtk.Dialog({
            transient_for: this.window,
            modal: true,
            title: 'Reminder History / Undo',
            default_width: 760,
            default_height: 460,
        });
        dialog.add_button('Close', Gtk.ResponseType.CLOSE);

        const content = dialog.get_content_area();
        const wrap = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 10,
            margin_top: 10,
            margin_bottom: 10,
            margin_start: 10,
            margin_end: 10,
            vexpand: true,
            hexpand: true,
        });

        const hint = new Gtk.Label({
            label: 'Uncheck an item to restore it to the active reminder list. This does not reverse any pill-count changes you already confirmed.',
            xalign: 0,
            wrap: true,
        });
        hint.add_css_class('panel-hint');
        wrap.append(hint);

        const list = new Gtk.ListBox({ selection_mode: Gtk.SelectionMode.NONE, vexpand: true });
        list.add_css_class('reminder-list');
        const scroll = new Gtk.ScrolledWindow({ vexpand: true, hexpand: true, has_frame: false });
        this.configureScrollContainer(scroll);
        scroll.set_child(list);
        wrap.append(scroll);
        content.append(wrap);

        const rebuild = () => {
            this.clearListBox(list);
            if (this.reminderCompletionHistory.length === 0) {
                const row = new Gtk.ListBoxRow();
                const label = new Gtk.Label({
                    label: 'No checked-off reminder items yet.',
                    xalign: 0,
                    wrap: true,
                    margin_top: 8,
                    margin_bottom: 8,
                    margin_start: 8,
                    margin_end: 8,
                });
                label.add_css_class('panel-hint');
                row.set_child(label);
                list.append(row);
                return;
            }

            for (const entry of this.reminderCompletionHistory) {
                const row = new Gtk.ListBoxRow();
                const shell = new Gtk.Box({
                    orientation: Gtk.Orientation.VERTICAL,
                    spacing: 4,
                    margin_top: 8,
                    margin_bottom: 8,
                    margin_start: 8,
                    margin_end: 8,
                });

                const top = new Gtk.Box({ orientation: Gtk.Orientation.HORIZONTAL, spacing: 8 });
                const med = this.medications.find((candidate) => candidate.id === entry.medId);
                const titleText = `${entry.medName || 'Unnamed medication'}${entry.dosage ? ` (${entry.dosage})` : ''}`;
                const textBlock = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 2, hexpand: true });
                const medNameLabel = new Gtk.Label({ label: titleText, xalign: 0, hexpand: true, wrap: true });
                medNameLabel.add_css_class('reminder-title');
                const reminderKindLabel = new Gtk.Label({ label: entry.kind || 'Reminder', xalign: 0, hexpand: true, wrap: true });
                reminderKindLabel.add_css_class('reminder-sub');
                textBlock.append(medNameLabel);
                textBlock.append(reminderKindLabel);

                const doneCheck = new Gtk.CheckButton({ label: 'Done', active: true, valign: Gtk.Align.CENTER });
                doneCheck.connect('toggled', (w) => {
                    if (w.get_active()) {
                        return;
                    }
                    this.undoReminderCompletion(entry);
                    rebuild();
                });

                const badge = new Gtk.Label({ label: entry.schedule2 ? 'S2' : 'STD', valign: Gtk.Align.CENTER });
                badge.add_css_class('badge');
                badge.add_css_class(entry.schedule2 ? 'badge-s2' : 'badge-standard');

                top.append(med ? this.makeMedicationAvatarWidget(med) : this.makeMedicationAvatarPlaceholder());
                top.append(textBlock);
                top.append(badge);
                top.append(doneCheck);

                const dueText = entry.dueDate
                    ? this.formatPillHistoryTimestamp(entry.dueDate)
                    : (entry.dueLabel || 'Original due date unknown');
                const completedText = this.formatPillHistoryTimestamp(entry.completedAt);
                const summary = new Gtk.Label({
                    label: `Due: ${dueText}  •  Checked off: ${completedText}`,
                    xalign: 0,
                    wrap: true,
                });
                summary.add_css_class('reminder-sub');

                shell.append(top);
                shell.append(summary);
                row.set_child(shell);
                list.append(row);
            }
        };

        rebuild();
        dialog.connect('response', () => dialog.close());
        dialog.present();
    }

    handleReminderCompletion(item, checkButton) {
        if (item.kind === 'Unpack and count received medication') {
            this.showReceivedMedicationDialog(item, checkButton);
            return;
        }

        let restoreCalibrationReminder = false;
        if (item.kind === 'Track how long this package lasts') {
            const med = this.medications.find((candidate) => candidate.id === item.medId);
            if (med) {
                med.needsSupplyCalibrationReminder = false;
                restoreCalibrationReminder = true;
            }
        }

        this.dismissReminder(item, { restoreCalibrationReminder });
    }

    dismissReminder(reminderKeyOrItem, extra = {}) {
        const item = reminderKeyOrItem && typeof reminderKeyOrItem === 'object'
            ? reminderKeyOrItem
            : null;
        const reminderKey = item ? item.key : `${reminderKeyOrItem || ''}`.trim();
        if (!reminderKey) {
            return;
        }
        this.dismissedReminderKeys[reminderKey] = true;
        if (item) {
            const med = this.medications.find((candidate) => candidate.id === item.medId);
            this.appendReminderCompletionHistory(item, {
                dosage: med ? (med.dosage || '') : '',
                restoreCalibrationReminder: !!extra.restoreCalibrationReminder,
            });
        }
        this.persistData();
        this.refreshDerivedViewsWithoutSetupList();
    }

    showReceivedMedicationDialog(item, checkButton) {
        const med = this.medications.find((candidate) => candidate.id === item.medId);
        if (!med) {
            this.dismissReminder(item);
            return;
        }

        const dialog = new Gtk.Dialog({
            transient_for: this.window,
            modal: true,
            title: 'Received Medication Count',
        });

        dialog.add_button('Cancel', Gtk.ResponseType.CANCEL);
        dialog.add_button(this.medicationUsesDaySupply(med) ? 'Add Days' : 'Add Pills', Gtk.ResponseType.ACCEPT);

        const content = dialog.get_content_area();
        const shell = new Gtk.Box({
            orientation: Gtk.Orientation.VERTICAL,
            spacing: 10,
            margin_top: 10,
            margin_bottom: 10,
            margin_start: 10,
            margin_end: 10,
        });

        const message = new Gtk.Label({
            label: this.medicationUsesDaySupply(med)
                ? `How many days of supply did you receive for \"${med.name || item.medName}\"?`
                : `How many pills did you receive for \"${med.name || item.medName}\"?`,
            wrap: true,
            xalign: 0,
        });

        const countSpin = new Gtk.SpinButton({
            adjustment: new Gtk.Adjustment({
                lower: 0,
                upper: 100000,
                step_increment: 1,
                page_increment: 10,
                value: this.medicationUsesDaySupply(med) ? 30 : 0,
            }),
            numeric: true,
            digits: 0,
            width_chars: 8,
            activates_default: true,
        });
        countSpin.grab_focus();

        const hint = new Gtk.Label({
            label: `Current total: ${this.getMedicationSupplyAmount(med)} ${this.getMedicationSupplyNoun(med, this.getMedicationSupplyAmount(med))}`,
            xalign: 0,
        });
        hint.add_css_class('panel-hint');

        shell.append(message);
        shell.append(countSpin);
        shell.append(hint);
        content.append(shell);

        dialog.set_default_response(Gtk.ResponseType.ACCEPT);
        dialog.connect('response', (_dlg, response) => {
            if (response === Gtk.ResponseType.ACCEPT) {
                const receivedCount = Math.max(0, Math.round(countSpin.get_value()));
                if (this.applyMedicationSupplyDelta(med, receivedCount, 'refill-reminder')) {
                    this.dismissReminder(item);
                }
            } else if (checkButton) {
                checkButton.set_active(false);
            }
            dialog.close();
        });

        dialog.present();
    }

    describeDueIn(days) {
        if (days < 0) {
            return `${Math.abs(days)} day(s) overdue`;
        }
        if (days === 0) {
            return 'due today';
        }
        return `due in ${days} day(s)`;
    }

    createDefaultAppState() {
        const homeDelivery = defaultPharmacy('Home Delivery');
        homeDelivery.isDelivery = true;
        homeDelivery.standardLeadDays = 1;
        homeDelivery.schedule2LeadDays = 3;
        const localPickup = defaultPharmacy('Local Pharmacy');
        localPickup.isDelivery = false;
        localPickup.standardLeadDays = 1;
        localPickup.schedule2LeadDays = 3;
        return {
            medications: [
                {
                    id: GLib.uuid_string_random(),
                    name: 'Lisinopril',
                    dosage: '10 mg',
                    cutting: 'Not cut',
                    scheduleEveryDays: 1,
                    prn: false,
                    selectedTimes: ['08:00'],
                    schedule2: false,
                    currentPills: 90,
                    pharmacyId: homeDelivery.id,
                    doses: [
                        { time: '08:00', pills: 1 },
                    ],
                    pillAppearance: {
                        template: 'round-tablet',
                        shape: 'round',
                        baseColor: '#f4ead8',
                        accentColor: '#dbc2a0',
                        imprint: 'L10',
                        imprintColor: '#5d4a3d',
                    },
                },
                {
                    id: GLib.uuid_string_random(),
                    name: 'Adderall XR',
                    dosage: '20 mg',
                    cutting: 'Not cut',
                    scheduleEveryDays: 1,
                    prn: false,
                    selectedTimes: ['07:30'],
                    schedule2: true,
                    currentPills: 24,
                    pharmacyId: localPickup.id,
                    doses: [
                        { time: '07:30', pills: 1 },
                    ],
                    pillAppearance: {
                        template: 'capsule',
                        shape: 'capsule',
                        baseColor: '#d6b682',
                        accentColor: '#f3ebe0',
                        imprint: 'XR 20',
                        imprintColor: '#4e4034',
                    },
                },
            ],
            pharmacies: [homeDelivery, localPickup],
            globalDoseTimes: ['07:30', '08:00'],
            dismissedReminderKeys: [],
            reminderCompletionHistory: [],
            pillAdjustmentHistory: [],
        };
    }

    loadLegacyJsonPayload() {
        const file = Gio.File.new_for_path(LEGACY_DATA_FILE);
        if (!file.query_exists(null)) {
            return null;
        }
        runtimeLog('storage', 'Loading legacy JSON fallback', { path: LEGACY_DATA_FILE });
        const [, bytes] = file.load_contents(null);
        return JSON.parse(imports.byteArray.toString(bytes));
    }

    loadPersistedPayloadFromDatabase() {
        const text = this.readRawPersistedStateText();
        if (!text) {
            runtimeLog('storage', 'No persisted SQLite app state found', { path: APP_DB_FILE });
            return null;
        }
        try {
            const parsed = JSON.parse(text);
            if (!this.isEncryptedStateEnvelope(parsed)) {
                runtimeLog('storage', 'Loaded app state from SQLite', { path: APP_DB_FILE, encrypted: false });
                return parsed;
            }
            if (!this.currentDataKey) {
                runtimeLog('storage', 'SQLite state is encrypted but unavailable', { path: APP_DB_FILE });
                throw new Error('Encrypted app state is locked and no data key is available.');
            }
            const decrypted = this.decryptStringWithSecret(parsed.ciphertext, this.currentDataKey);
            if (!decrypted.ok) {
                runtimeLog('storage', 'SQLite decryption failed', { path: APP_DB_FILE, error: decrypted.error });
                throw new Error(`Failed decrypting app state: ${decrypted.error}`);
            }
            runtimeLog('storage', 'Loaded app state from SQLite', { path: APP_DB_FILE, encrypted: true });
            return JSON.parse(`${decrypted.value || ''}`);
        } catch (err) {
            runtimeLog('storage', 'SQLite state load failed', { path: APP_DB_FILE, error: err.message });
            throw err;
        }
    }

    loadData() {
        try {
            const persisted = this.loadPersistedPayloadFromDatabase();
            const parsed = persisted || this.createDefaultAppState();
            const source = persisted ? 'sqlite' : 'default-seed';
            if (!persisted) {
                runtimeLog('storage', 'Using default seeded app state');
            }
            const hadDbState = !!persisted;
            runtimeLog('storage', 'App state source selected', {
                source,
                hadDbState,
                sqlitePath: APP_DB_FILE,
            });
            this.medications = Array.isArray(parsed.medications) ? parsed.medications : [];
            this.pillAdjustmentHistory = Array.isArray(parsed.pillAdjustmentHistory)
                ? parsed.pillAdjustmentHistory
                    .map((entry) => this.normalizePillAdjustmentHistoryEntry(entry))
                    .filter((entry) => !!entry)
                : [];
            const rawPharmacies = Array.isArray(parsed.pharmacies) ? parsed.pharmacies : [];
            this.pharmacies = rawPharmacies.map((pharmacy) => this.ensurePharmacyShape(pharmacy));
            if (this.pharmacies.length === 0) {
                this.pharmacies = [defaultPharmacy('Default Pharmacy')];
            }
            this.dismissedReminderKeys = {};
            if (Array.isArray(parsed.dismissedReminderKeys)) {
                for (const key of parsed.dismissedReminderKeys) {
                    if (key) {
                        this.dismissedReminderKeys[`${key}`] = true;
                    }
                }
            }
            if (parsed.dismissedReminderKeys && typeof parsed.dismissedReminderKeys === 'object' && !Array.isArray(parsed.dismissedReminderKeys)) {
                for (const key of Object.keys(parsed.dismissedReminderKeys)) {
                    if (parsed.dismissedReminderKeys[key]) {
                        this.dismissedReminderKeys[key] = true;
                    }
                }
            }
            this.reminderCompletionHistory = Array.isArray(parsed.reminderCompletionHistory)
                ? parsed.reminderCompletionHistory
                    .map((entry) => this.normalizeReminderCompletionHistoryEntry(entry))
                    .filter((entry) => !!entry)
                : [];
            let loadedTimes = Array.isArray(parsed.globalDoseTimes) ? parsed.globalDoseTimes : [];
            if (loadedTimes.length === 0) {
                const fromMeds = [];
                for (const med of this.medications) {
                    for (const dose of (Array.isArray(med.doses) ? med.doses : [])) {
                        const t = normalizeTimeValue(dose && dose.time);
                        if (t) {
                            fromMeds.push(t);
                        }
                    }
                }
                loadedTimes = fromMeds;
            }
            this.globalDoseTimes = this.normalizeGlobalDoseTimes(loadedTimes.length > 0 ? loadedTimes : this.globalDoseTimes);
            if (this.globalDoseTimes.length === 0) {
                this.globalDoseTimes = ['08:00'];
            }
            let migrated = false;
            for (const med of this.medications) {
                const beforeAppearance = JSON.stringify(med.pillAppearance || null);
                this.ensureMedicationAppearance(med);
                if (JSON.stringify(med.pillAppearance || null) !== beforeAppearance) {
                    migrated = true;
                }
                const normalizedSync = this.normalizeAutoDoseSyncTimestamp(med.autoDoseSyncAt);
                if (normalizedSync !== `${med.autoDoseSyncAt || ''}`.trim()) {
                    med.autoDoseSyncAt = normalizedSync;
                    migrated = true;
                }
                const candidateCacheKey = `${med && med.name ? med.name : ''}`.trim().toLowerCase();
                const cachedSources = this.normalizePersistedAvatarCandidates((med.pillAppearance || {}).cachedSources);
                if (candidateCacheKey && cachedSources.length > 0) {
                    this.avatarLookupCache[candidateCacheKey] = cachedSources;
                }
                if (this.ensureMedicationSupplyTracking(med).changed) {
                    migrated = true;
                }
                const option = `${med && med.cutting ? med.cutting : ''}`.trim();
                if (!option) {
                    med.cutting = this.medicationSupportsCutting(med) && med && med.cutInHalf === true ? 'Half' : 'Not cut';
                    migrated = true;
                }
                const cadence = Math.max(1, Math.round(Number(med.scheduleEveryDays) || 0));
                if (cadence < 1 || !Number.isFinite(cadence)) {
                    med.scheduleEveryDays = 1;
                    migrated = true;
                } else if (!med.scheduleEveryDays) {
                    med.scheduleEveryDays = cadence;
                    migrated = true;
                }
                if (typeof med.prn !== 'boolean') {
                    med.prn = false;
                    migrated = true;
                }
                const beforeSelected = Array.isArray(med.selectedTimes) ? med.selectedTimes : [];
                med.selectedTimes = this.normalizeGlobalDoseTimes(beforeSelected)
                    .filter((t) => this.globalDoseTimes.includes(t));
                if ((beforeSelected || []).length !== med.selectedTimes.length) {
                    migrated = true;
                }
                const beforePharmacyId = med.pharmacyId || '';
                const resolvedPharmacyId = this.ensureMedicationPharmacy(med);
                if (resolvedPharmacyId !== beforePharmacyId) {
                    migrated = true;
                }
                const beforeReminderLeadDays = JSON.stringify(med.reminderLeadDays || null);
                this.ensureMedicationReminderLeadDays(med);
                if (JSON.stringify(med.reminderLeadDays || null) !== beforeReminderLeadDays) {
                    migrated = true;
                }
                this.syncMedicationDosesFromSelectedTimes(med);
            }
            if (this.applyAutomaticDoseProgression()) {
                migrated = true;
            }
            if (this.authConfig && !this.isPersistedStateEncrypted()) {
                migrated = true;
            }
            if (migrated || !hadDbState) {
                this.persistData();
            }
            this.syncPredictionNamesFromMedications();
        } catch (err) {
            runtimeLog('storage', 'App state load failed; storage fallback disabled', { error: err.message, sqlitePath: APP_DB_FILE });
            print(`Error loading data: ${err.message}`);
            this.medications = [];
            this.pharmacies = [defaultPharmacy('Default Pharmacy')];
            this.globalDoseTimes = ['08:00'];
            this.dismissedReminderKeys = {};
            this.reminderCompletionHistory = [];
            this.pillAdjustmentHistory = [];
        }
    }

    syncPredictionNamesFromMedications() {
        if (!this.sqlitePath) {
            return;
        }
        const dbFile = Gio.File.new_for_path(APP_DB_FILE);
        if (!dbFile.query_exists(null)) {
            return;
        }
        for (const med of this.medications) {
            this.addPredictionName(med.name);
        }
    }

    persistData() {
        const payload = JSON.stringify({
            globalDoseTimes: this.globalDoseTimes,
            dismissedReminderKeys: Object.keys(this.dismissedReminderKeys).filter((key) => this.dismissedReminderKeys[key]),
            reminderCompletionHistory: this.reminderCompletionHistory,
            pharmacies: this.pharmacies,
            medications: this.medications,
            pillAdjustmentHistory: this.pillAdjustmentHistory,
        }, null, 2);
        if (this.sqlitePath) {
            let storedValue = payload;
            if (this.authConfig) {
                const encrypted = this.buildEncryptedStateEnvelope(payload);
                if (!encrypted.ok) {
                    print(`Failed encrypting app state: ${encrypted.error}`);
                    return;
                }
                storedValue = encrypted.text;
            }
            const sql = `INSERT OR REPLACE INTO app_state(key, value) VALUES('${APP_STATE_KEY}', '${this.sqliteEscape(storedValue)}');`;
            const res = this.runSqliteSync(sql);
            if (!res.ok) {
                print(`Failed saving app state to ${APP_DB_FILE}: ${res.stderr}`);
            }
            return;
        }
        const file = Gio.File.new_for_path(LEGACY_DATA_FILE);
        file.replace_contents(
            payload,
            null,
            false,
            Gio.FileCreateFlags.REPLACE_DESTINATION,
            null
        );
    }
});

const app = new PillCounterApp();
app.run([]);
