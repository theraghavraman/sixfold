"""Installs the APK on the running emulator and uses it like a new player would, saving screenshots.

Usage: check.py sixfold.apk [screenshots folder] [older.apk]
With an older APK it also checks that updating keeps what was saved.
"""
import atexit, os, re, subprocess, sys, time
import xml.etree.ElementTree as ET

PKG = 'com.theraghavraman.sixfold'
ADB = os.path.join(os.environ.get('ANDROID_HOME') or os.path.expanduser('~/Library/Android/sdk'), 'platform-tools', 'adb')
SCREENS = sys.argv[2] if len(sys.argv) > 2 else 'screens'
os.makedirs(SCREENS, exist_ok=True)


def adb(*args, check=True, timeout=120):
    r = subprocess.run([ADB, '-e', *args], capture_output=True, timeout=timeout)
    if check and r.returncode:
        raise SystemExit(f"adb {' '.join(args)}: {r.stderr.decode(errors='replace')}")
    return r.stdout


def shell(cmd):
    return adb('shell', cmd, check=False).decode(errors='replace')


def shot(name):
    with open(f'{SCREENS}/{name}.png', 'wb') as f:
        f.write(adb('exec-out', 'screencap', '-p'))
    print('saw', name, flush=True)


def nodes():
    """Every label on screen with its box. Empty while the screen keeps changing."""
    shell('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml')
    try:
        root = ET.fromstring(adb('exec-out', 'cat', '/sdcard/ui.xml', check=False))
    except ET.ParseError:
        return []
    out = []
    for n in root.iter('node'):
        label = f"{n.get('text') or ''} {n.get('content-desc') or ''}".strip()
        x1, y1, x2, y2 = (int(v) for v in re.findall(r'-?\d+', n.get('bounds')))
        if label and x2 - x1 > 4 and y2 - y1 > 4:
            out.append((label, ((x1 + x2) // 2, (y1 + y2) // 2)))
    return out


def find(text, seconds=45, scroll=False):
    """Where a label is. Give several with | between them when versions word it differently."""
    wanted = [w.lower() for w in text.split('|')]
    end, seen = time.time() + seconds, []
    while time.time() < end:
        seen = nodes()
        # An exact label wins, so "Play" is the button and not "Not played yet".
        for match in (lambda l: l.lower() in wanted, lambda l: any(w in l.lower() for w in wanted)):
            for label, at in seen:
                if match(label) and at[1] < HEIGHT * .9 or match(label) and not scroll:
                    return at
        for label, at in seen:  # a slow emulator may show "System UI isn't responding"
            if label == 'Wait':
                tap_at(at)
        if scroll:
            shell(f'input swipe {WIDTH // 2} {HEIGHT * 7 // 10} {WIDTH // 2} {HEIGHT * 4 // 10} 300')
        time.sleep(.6)
    shot('failure')
    raise SystemExit(f'Never saw "{text}". On screen: {[s[0] for s in seen][:40]}')


def tap_at(at):
    shell(f'input tap {at[0]} {at[1]}')


def tap(text, **kw):
    tap_at(find(text, **kw))


def key(name):
    shell(f'input keyevent KEYCODE_{name}')


def launch():
    shell(f'am start -W -n {PKG}/.MainActivity')


def in_front():
    return PKG in shell('dumpsys activity activities | grep -m1 -E "topResumedActivity|mResumedActivity"')


def leave_app():
    key('HOME')
    end = time.time() + 20
    while in_front():
        assert time.time() < end, 'the Home button did not leave the app'
        time.sleep(.2)


def save_log():
    log = adb('logcat', '-d', check=False).decode(errors='replace')
    with open(f'{SCREENS}/logcat.txt', 'w') as f:
        f.write(log)
    return log


def open_game(skill, name):
    tap('Games')
    find('All 61 games')
    tap(skill)
    time.sleep(1.5)
    tap(name, scroll=True)
    tap('Play')
    time.sleep(3.2)


OLDER = sys.argv[3] if len(sys.argv) > 3 and os.path.exists(sys.argv[3]) else None
adb('install', '-r', OLDER or sys.argv[1], timeout=300)
WIDTH, HEIGHT = (int(v) for v in re.findall(r'(\d+)x(\d+)', shell('wm size'))[-1])
wanted = shell(f'dumpsys package {PKG}')
assert 'android.permission.INTERNET' not in wanted, 'the app should not ask for internet access'
# A slow emulator's home screen can freeze and cover the app with a pop-up. Sixfold's own crashes are read from the log.
shell('settings put global hide_error_dialogs 1')
shell('logcat -c')
atexit.register(save_log)                   # kept even when a check fails

if OLDER:                                   # start in the older version, update it, and carry on
    launch()
    # the first of each pair is what 1.1.1 said, the second is what later versions say
    find('Train six skills|Six quick brain games', 120)
    tap('Start training|Start playing', scroll=True)
    find('Your workout is ready|Your six are ready')
    time.sleep(2)
    adb('install', '-r', sys.argv[1], timeout=300)
    launch()
    find('Your six are ready', 90)          # a first visit would show the welcome page again
    shot('00-after-update')
    shell(f'pm clear {PKG}')

launch()
find('Six quick brain games', 120)
shot('01-welcome')
tap('Start playing', scroll=True)
find('Your six are ready')
shot('02-today')

open_game('Mental agility', 'True Ink')
shot('03-true-ink')
key('BACK')                                 # the first Back pauses
find('Keep playing')
shot('04-paused')
yes = find('Yes')                           # the clock is stopped, so the buttons can be found
tap('Keep playing')
for _ in range(8):
    tap_at(yes)
shot('05-true-ink-playing')
for _ in range(3):                          # leaving the app pauses too, even for a moment
    leave_app()
    launch()
    tap('Keep playing')
    time.sleep(.5)
for _ in range(12):
    tap_at(yes)
find('Best run', 120)                       # the result page, once the clock runs out
time.sleep(1.5)
shot('06-result')

shell(f'am force-stop {PKG}')               # the score must survive a restart
launch()
tap('Progress')
find('Your Sixfold score is')
shot('07-progress-after-restart')

open_game('Coordination', 'Narrow Boat')
for x in (3, 7, 3, 6):                      # steer with a finger
    shell(f'input swipe {WIDTH // 2} {HEIGHT * 7 // 10} {WIDTH * x // 10} {HEIGHT * 7 // 10} 500')
shot('08-narrow-boat')
key('BACK')
find('Leave the game')
key('BACK')                                 # the second Back leaves the game
find('All 61 games')

tap('Coordination')                         # leaving during 3-2-1 must not start the game unseen
time.sleep(1.5)
tap('Narrow Boat', scroll=True)
tap('Play')
leave_app()
launch()
find('Keep playing')
key('BACK')
find('All 61 games')
key('BACK')
find('Today’s six')

shell('cmd uimode night yes')
time.sleep(4)
find('Today’s six')
shot('09-dark')
shell('cmd uimode night no')
time.sleep(3)
shell('settings put system font_scale 1.3; settings put system accelerometer_rotation 0; settings put system user_rotation 1')
time.sleep(4)
shot('10-sideways-large-text')
shell('settings put system font_scale 1.0; settings put system user_rotation 0')
time.sleep(3)
tap('You')
tap('Remind me if I have not played', scroll=True)   # Android asks before the first notification
for label in ('Allow', 'ALLOW'):
    if any(l == label for l, _ in nodes()):
        tap(label)
        break
find('At')
assert PKG in shell('dumpsys alarm'), 'the reminder was not set'
find('Sound effects', scroll=True)
shot('11-you')
tap('Today')
find('Today’s six')
key('BACK')                                 # nothing left to go back to, so the app closes
time.sleep(2)
assert not in_front(), 'Back on Today should leave the app'

# "Process:" is the line that names what crashed. Android's own test tools sometimes crash as they close.
bad = [l for l in save_log().splitlines() if re.search(r'(Process: |ANR in )' + re.escape(PKG) + r'|CONSOLE.*(Uncaught|Error)', l)]
assert not bad, 'errors in the log:\n' + '\n'.join(bad[:10])
print('All checks passed, no errors in the log')
