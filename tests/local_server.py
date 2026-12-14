"""Servidor de pruebas con las mismas cabeceras que el paquete web."""

import http.server as http
import threading
from pathlib import Path

import yaml

headers = yaml.safe_load(Path("customHttp.yml").read_text(encoding="utf-8"))[
    "customHeaders"
][0]["headers"]


class Handler(http.SimpleHTTPRequestHandler):
    def end_headers(self):
        for entry in headers:
            self.send_header(entry["key"], entry["value"])
        super().end_headers()

    def log_message(self, *args):
        pass


http.ThreadingHTTPServer.request_queue_size = 128


def serve():
    server = http.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server
