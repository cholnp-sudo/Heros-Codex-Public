"""Tests opening from the saved copy, and updates that go wrong, in a real Chrome without a window.

  python3 tests/updates.py          all cases: prints one line, plus one for each failure. Takes about half a minute
  python3 tests/updates.py cut      only cases with "cut" in the name

It plays the website: every case gets its own copy at http://<case>.localhost, where it publishes good and bad versions, goes silent or breaks off. The cases are in updates.html.
Run it when sw.js, 79-updates.js, 80-events.js or build.sh changed.
"""
import base64, hashlib, http.server, json, os, re, subprocess, sys, tempfile, threading, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run import ROOT, chrome
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8', errors='replace')
KIND = {'html':'text/html; charset=utf-8', 'js':'application/javascript; charset=utf-8', 'json':'application/json', 'webmanifest':'application/manifest+json', 'png':'image/png', 'woff2':'font/woff2'}
START = 'if(openSave()){ startApp();'

def read(path):
    with open(os.path.join(ROOT, path), 'rb') as f: return f.read()
def swap(text, old, new):
    if old not in text: sys.exit('updates.py no longer fits the app. Not found: ' + old)
    return text.replace(old, new)
def release(name, change=None, by_hand=False):
    """The built app as version `name`. It also runs on this test address, waits less long, and `change` breaks something."""
    real, page, sw = json.loads(read('version.json'))['version'], read('index.html').decode().replace('\r\n', '\n'), read('sw.js').decode()
    page = swap(swap(page, real, name), "location.protocol==='https:'", 'true')
    page = swap(page, START, "if(localStorage.failsNow && APP_VERSION==='v1') throw new Error('fails today');\n" + START)   # a version that worked before and fails now
    if change and not by_hand: page = change(page)
    code = page[page.index('\n<script>') + 9:page.index('</script>')]
    page = re.sub(r"script-src 'sha256-[^']+'", "script-src 'sha256-" + base64.b64encode(hashlib.sha256(code.encode()).digest()).decode() + "'", page, count=1)
    if by_hand: page = change(page)
    sw = swap(swap(swap(sw, real, name), 'PATIENCE = 4000', 'PATIENCE = 1500'), 'GIVE_UP = 60000', 'GIVE_UP = 3000')
    return {'index.html':page.encode(), 'sw.js':sw.encode(), 'version.json':json.dumps({'version':name}).encode()}
def releases():
    return {'v1':release('v1'), 'v2':release('v2'), 'v3':release('v3'),
        'slip':release('v2', lambda p: swap(p, "'use strict';\n", "'use strict';\nconst twice = 1; const twice = 2;\n")),
        'crash':release('v2', lambda p: swap(p, START, "throw new Error('bad version');\n" + START)),
        'byhand':release('v2', lambda p: swap(p, "'use strict';\n", "'use strict';  \n"), by_hand=True)}

class Site:
    def __init__(self): self.files, self.silent, self.cut, self.down, self.asked = {}, False, False, False, []
SITES, ALL, result, done = {}, {}, [], threading.Event()

class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def site(self): return SITES.setdefault(self.headers.get('Host', ''), Site())
    def reply(self, body, kind='text/html; charset=utf-8', code=200, extra=()):
        self.send_response(code); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(body)))
        for k, v in extra: self.send_header(k, v)
        self.end_headers(); self.wfile.write(body)
    def do_POST(self):
        body, s = self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode(), self.site()
        if self.path == '/__result': self.reply(b'ok'); result.append(body); done.set(); return
        do = json.loads(body)   # what the case wants the website to do
        if 'publish' in do: s.files.update({f:b for f, b in ALL[do['publish']].items() if f in do.get('only', [f])})
        for k in ('silent', 'cut', 'down'):
            if k in do: setattr(s, k, do[k])
        asked, s.asked = s.asked, []; self.reply(json.dumps(asked).encode(), 'application/json')
    def do_GET(self):
        path, s = self.path.split('?')[0], self.site()
        if not path.startswith('/app/'): return self.reply(read('tests/updates.html'), extra=[('Cache-Control', 'no-store')])
        name = path[5:] or 'index.html'; s.asked.append(name)
        if s.silent:   # there is a signal, but nothing comes back until the signal returns
            for _ in range(200):
                if not s.silent: break
                time.sleep(.1)
            self.close_connection = True; return
        if s.down and name in ('index.html', 'sw.js'): return self.reply(b'Not here', code=s.down)
        body = s.files.get(name)
        if body is None:
            if not re.fullmatch(r'(preview\.html|manifest\.webmanifest|(icons|fonts)/[\w-]+\.\w+)', name): return self.reply(b'', code=404)
            body = read(name)
        tag = '"' + hashlib.md5(body).hexdigest() + '"'; extra = [('Cache-Control', 'max-age=600'), ('ETag', tag)]   # as GitHub does it
        if self.headers.get('If-None-Match') == tag:
            self.send_response(304); [self.send_header(*x) for x in extra]; self.end_headers(); return
        if s.cut and name == 'index.html':
            self.send_response(200); self.send_header('Content-Type', KIND['html']); self.send_header('Content-Length', str(len(body))); self.end_headers(); self.wfile.write(body[:len(body)//2]); self.wfile.flush(); self.close_connection = True; return
        self.reply(body, KIND[name.rsplit('.', 1)[-1]], extra=extra)

def main(only=''):
    ALL.update(releases()); server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler); server.daemon_threads = True; server.handle_error = lambda *a: None
    threading.Thread(target=server.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        cmd = [chrome(), '--headless=new', '--disable-gpu', '--no-first-run', '--mute-audio', f'--user-data-dir={profile}', '--window-size=1280,1000']
        if hasattr(os, 'geteuid') and os.geteuid() == 0: cmd.append('--no-sandbox')
        run = subprocess.Popen(cmd + [f'http://localhost:{server.server_address[1]}/?only={only}'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            if not done.wait(150): print('Updates: no answer from Chrome.'); return False
        finally:
            if run.poll() is None: run.terminate(); run.wait(10)
    print(result[0]); return ' 0 failed' in result[0] and ' 0 passed' not in result[0]
if __name__ == '__main__': sys.exit(0 if main(' '.join(sys.argv[1:])) else 1)
