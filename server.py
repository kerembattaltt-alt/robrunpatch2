import json
import os
import secrets
import sqlite3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "robrun_site.db")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "admin123")
ADMIN_TOKENS = set()


def init_db():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS announcements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            body TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
        )
        """
    )
    cur.execute("SELECT COUNT(*) FROM announcements")
    if cur.fetchone()[0] == 0:
        cur.execute(
            "INSERT INTO announcements (title, body) VALUES (?, ?)",
            ("❄ Kış Sürümü Yayında!", "Yeni Kış teması, 23+ hazır crosshair ve ₺100 Sınırsız indirim aktif!"),
        )
    conn.commit()
    conn.close()


class RobrunHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.end_headers()

    def send_json(self, code: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        return json.loads(self.rfile.read(length).decode("utf-8"))

    def is_admin(self) -> bool:
        auth = self.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return False
        return auth[7:].strip() in ADMIN_TOKENS

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/announcements":
            conn = sqlite3.connect(DB_PATH)
            conn.row_factory = sqlite3.Row
            rows = conn.execute(
                "SELECT id, title, body, created_at FROM announcements ORDER BY id DESC"
            ).fetchall()
            conn.close()
            return self.send_json(200, {"announcements": [dict(r) for r in rows]})

        if parsed.path == "/api/admin/check":
            return self.send_json(200, {"ok": self.is_admin()})

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        try:
            data = self.read_json()
        except Exception:
            return self.send_json(400, {"error": "Geçersiz JSON"})

        if parsed.path == "/api/admin/login":
            password = data.get("password") or ""
            if secrets.compare_digest(password, ADMIN_PASSWORD):
                token = secrets.token_hex(24)
                ADMIN_TOKENS.add(token)
                return self.send_json(200, {"token": token})
            return self.send_json(401, {"error": "Admin şifresi hatalı."})

        if parsed.path == "/api/admin/announcements":
            if not self.is_admin():
                return self.send_json(403, {"error": "Yetkisiz erişim."})
            title = (data.get("title") or "").strip()
            body = (data.get("body") or "").strip()
            if not title or not body:
                return self.send_json(400, {"error": "Başlık ve mesaj boş olamaz."})
            conn = sqlite3.connect(DB_PATH)
            conn.execute("INSERT INTO announcements (title, body) VALUES (?, ?)", (title, body))
            conn.commit()
            conn.close()
            return self.send_json(201, {"ok": True})

        return self.send_json(404, {"error": "Bilinmeyen uç nokta"})

    def do_DELETE(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/admin/announcements/"):
            if not self.is_admin():
                return self.send_json(403, {"error": "Yetkisiz erişim."})
            try:
                ann_id = int(parsed.path.rsplit("/", 1)[-1])
            except ValueError:
                return self.send_json(400, {"error": "Geçersiz ID"})
            conn = sqlite3.connect(DB_PATH)
            conn.execute("DELETE FROM announcements WHERE id = ?", (ann_id,))
            conn.commit()
            conn.close()
            return self.send_json(200, {"ok": True})
        return self.send_json(404, {"error": "Bulunamadı"})


if __name__ == "__main__":
    init_db()
    port = int(os.environ.get("PORT", "8090"))
    server = ThreadingHTTPServer(("0.0.0.0", port), RobrunHandler)
    print(f"Robrun Patch Web Server running on http://0.0.0.0:{port}")
    server.serve_forever()
