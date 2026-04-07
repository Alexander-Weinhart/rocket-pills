#!/usr/bin/env gjs

imports.gi.versions.Gtk = '3.0';
imports.gi.versions.AyatanaAppIndicator3 = '0.1';

const { Gtk, Gio, GLib, AyatanaAppIndicator3 } = imports.gi;

const appId = ARGV[0] || 'com.rocket.PillCounter';
const appScript = ARGV[1] || GLib.build_filenamev([GLib.get_current_dir(), 'app.js']);
const parentPid = Number.parseInt(ARGV[2] || '0', 10) || 0;

function spawnQuiet(argv) {
    try {
        Gio.Subprocess.new(argv, Gio.SubprocessFlags.NONE);
        return true;
    } catch (_err) {
        return false;
    }
}

function openPillCounter() {
    const gjsPath = GLib.find_program_in_path('gjs');
    if (gjsPath) {
        spawnQuiet([gjsPath, appScript]);
        return;
    }
    const gapplicationPath = GLib.find_program_in_path('gapplication');
    if (gapplicationPath) {
        spawnQuiet([gapplicationPath, 'launch', appId]);
    }
}

function quitPillCounter() {
    const gapplicationPath = GLib.find_program_in_path('gapplication');
    if (gapplicationPath && spawnQuiet([gapplicationPath, 'action', appId, 'quit'])) {
        Gtk.main_quit();
        return;
    }
    if (parentPid > 0) {
        const killPath = GLib.find_program_in_path('kill');
        if (killPath) {
            spawnQuiet([killPath, '-TERM', `${parentPid}`]);
        }
    }
    Gtk.main_quit();
}

Gtk.init(null);

const indicator = AyatanaAppIndicator3.Indicator.new(
    'rocket-pill-counter-tray',
    'preferences-system-symbolic',
    AyatanaAppIndicator3.IndicatorCategory.APPLICATION_STATUS
);
indicator.set_status(AyatanaAppIndicator3.IndicatorStatus.ACTIVE);
indicator.set_title('Pill Counter');
indicator.set_icon_full('preferences-system-symbolic', 'Pill Counter');

const menu = new Gtk.Menu();

const openItem = new Gtk.MenuItem({ label: 'Open Pill Counter' });
openItem.connect('activate', openPillCounter);
menu.append(openItem);

const quitItem = new Gtk.MenuItem({ label: 'Quit Pill Counter' });
quitItem.connect('activate', quitPillCounter);
menu.append(quitItem);

const exitTrayItem = new Gtk.MenuItem({ label: 'Exit Tray' });
exitTrayItem.connect('activate', () => Gtk.main_quit());
menu.append(exitTrayItem);

menu.show_all();
indicator.set_menu(menu);

if (parentPid > 0) {
    GLib.timeout_add(GLib.PRIORITY_DEFAULT, 1500, () => {
        const procPath = `/proc/${parentPid}`;
        if (!GLib.file_test(procPath, GLib.FileTest.IS_DIR)) {
            Gtk.main_quit();
            return GLib.SOURCE_REMOVE;
        }
        return GLib.SOURCE_CONTINUE;
    });
}

Gtk.main();
