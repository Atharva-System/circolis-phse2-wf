"""Serve the prototype with fresh HTML/assets: python serve.py --port 8765."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from urllib.parse import urlsplit
from tools.version_assets import version_assets

ROOT = Path(__file__).resolve().parent
BUILD_LOCK = Lock()


class PrototypeHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path.endswith('.html') or path.endswith('/'):
            with BUILD_LOCK:
                version_assets()
        super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def send_head(self):
        # Browser conditional requests must not reuse a previous prototype response.
        if 'If-Modified-Since' in self.headers:
            del self.headers['If-Modified-Since']
        return super().send_head()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--host', default='127.0.0.1')
    parser.add_argument('--port', type=int, default=8765)
    args = parser.parse_args()
    version_assets()
    server = ThreadingHTTPServer((args.host, args.port), PrototypeHandler)
    print(f'Prototype: http://{args.host}:{args.port}/dashboard-b.html', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
