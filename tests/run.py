"""Runs the tests, or takes a phone-sized picture of the sample app, in a Chrome without a window. Works on any computer with Python 3 and Chrome.

  python3 tests/run.py                      all tests, and those of updates.py: prints one line for each, plus one for each failure
  python3 tests/run.py boss                 only tests with "boss" in the name
  python3 tests/run.py --part 1/3           a third of the tests: start 1/3, 2/3 and 3/3 at the same time to finish sooner
  python3 tests/run.py --shot out.png       the sample app's Quests tab
  python3 tests/run.py --shot out.png "[data-act=boss]" "#sheet [data-act=relics]"     after tapping these, in order
"""
import functools, http.server, json, os, shutil, subprocess, sys, tempfile, threading, urllib.parse
sys.dont_write_bytecode = True
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8', errors='replace')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
done, result, taps = threading.Event(), [], []

# The app in a 390 by 844 frame. The slow picture keeps the page loading until the taps are done.
SHOT = '''<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000"><iframe id="f" style="width:390px;height:844px;border:0" src="/preview.html"></iframe><img src="/__wait" alt="" style="display:none"><script>
const taps = %s, f = document.getElementById('f'), wait = ms => new Promise(r=>setTimeout(r, ms));
f.onload = async () => { await wait(500); let bad = ''; for(const s of taps){ const el = f.contentDocument.querySelector(s); if(!el){ bad = 'Not on the page: '+s; break; } el.click(); await wait(500); } await wait(300); fetch('/__tapped', { method:'POST', body:bad }); };
</script>'''

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def reply(self, body, kind='text/html; charset=utf-8'):
        self.send_response(200); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        if self.path == '/__shot': return self.reply((SHOT % json.dumps(taps).replace('<', '\\u003c')).encode())
        if self.path == '/__wait': done.wait(30); return self.reply(b'', 'image/png')
        super().do_GET()
    def do_POST(self):
        result.append(self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode()); self.reply(b'ok'); done.set()

def chrome():
    names = [os.environ.get('CHROME_PATH')] + [shutil.which(n) for n in ('google-chrome', 'chromium', 'chromium-browser', 'chrome', 'msedge')]
    names += [os.path.join(os.environ.get(v, ''), p) for v in ('ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA') for p in ('Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe')]
    names += ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
    return next((n for n in names if n and os.path.isfile(n)), None) or sys.exit('Chrome was not found. Set CHROME_PATH to it.')

def main():
    args, shot, part = sys.argv[1:], '', {}
    if args[:1] == ['--slow']: part, args = {'slow': 1}, args[1:]   # also name the slowest tests
    if args[:1] == ['--part']:
        if len(args) < 2: sys.exit(__doc__)
        i, n = args[1].split('/'); part, args = {**part, 'part': int(i), 'parts': int(n)}, args[2:]
    if args[:1] == ['--shot']:
        if len(args) < 2: sys.exit(__doc__)
        shot = os.path.abspath(args[1]); taps.extend(args[2:])
    exe, server = chrome(), http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=ROOT)); server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://localhost:{server.server_address[1]}'
    url = base + ('/__shot' if shot else '/tests/?' + urllib.parse.urlencode({'report': 1, **part, **({'only': ' '.join(args)} if args else {})}))
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        cmd = [exe, '--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', '--hide-scrollbars', f'--user-data-dir={profile}', f'--window-size={"500,844" if shot else "1280,1000"}']
        if hasattr(os, 'geteuid') and os.geteuid() == 0: cmd.append('--no-sandbox')   # Chrome refuses to start as root without it, as in a cloud session
        if shot:
            if os.path.exists(shot): os.remove(shot)
            cmd.append(f'--screenshot={shot}')
        run = subprocess.Popen(cmd + [url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            if not done.wait(240): sys.exit('No answer from Chrome after four minutes.')
            if shot: run.wait(30)
        finally:
            if run.poll() is None: run.terminate(); run.wait(10)
    if shot:
        if result[0]: sys.exit(result[0])
        if not os.path.exists(shot): sys.exit('Chrome saved no picture.')
        print('Saved', shot); return
    print(result[0]); good = ' 0 failed' in result[0] and not result[0].startswith('0 passed')
    if not args and not part:
        import updates; good = updates.main() and good   # opening from the saved copy, and updates that go wrong
    sys.exit(0 if good else 1)
if __name__ == '__main__': main()
