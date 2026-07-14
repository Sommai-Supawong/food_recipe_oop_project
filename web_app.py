from __future__ import annotations

import argparse
import json
import mimetypes
import threading
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

from food_app import FoodManager


BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "menu.json"
STATIC_DIR = BASE_DIR / "static"


def load_dashboard_data() -> dict:
    """อ่านข้อมูล OOP จาก JSON และแปลงเป็นข้อมูลที่หน้าเว็บใช้งานได้"""
    manager = FoodManager()
    manager.load_from_json(DATA_FILE)

    foods: list[dict] = []
    for index, food in enumerate(manager.foods, start=1):
        ingredients = []
        for item in food.recipe.items:
            ingredient = item.ingredient
            ingredients.append(
                {
                    "name": ingredient.name,
                    "quantity_used": item.quantity_used,
                    "unit": ingredient.unit,
                    "purchase_quantity": ingredient.purchase_quantity,
                    "purchase_price": ingredient.purchase_price,
                    "cost_per_unit": ingredient.cost_per_unit,
                    "cost": item.cost,
                }
            )

        foods.append(
            {
                "id": index,
                "name": food.name,
                "category": food.category,
                "selling_price": food.selling_price,
                "cost_price": food.cost_price,
                "profit": food.profit,
                "profit_margin_percent": food.profit_margin_percent,
                "recipe": {
                    "name": food.recipe.name,
                    "ingredients": ingredients,
                },
            }
        )

    summary = manager.get_summary()
    menu_count = len(foods)
    summary.update(
        {
            "average_cost": summary["total_cost"] / menu_count if menu_count else 0,
            "average_sales": summary["total_sales"] / menu_count if menu_count else 0,
            "average_profit": summary["total_profit"] / menu_count if menu_count else 0,
        }
    )

    categories = sorted({food["category"] for food in foods})
    return {"summary": summary, "categories": categories, "foods": foods}


class FoodDashboardHandler(BaseHTTPRequestHandler):
    server_version = "FoodDashboard/1.0"

    def do_GET(self) -> None:  # noqa: N802 - ชื่อตาม BaseHTTPRequestHandler
        parsed = urlparse(self.path)
        path = unquote(parsed.path)

        if path in {"/", "/index.html"}:
            self._send_file(STATIC_DIR / "index.html")
            return

        if path == "/api/data":
            try:
                self._send_json(load_dashboard_data())
            except (OSError, ValueError, json.JSONDecodeError) as error:
                self._send_json(
                    {"error": f"ไม่สามารถอ่านข้อมูลได้: {error}"},
                    status=HTTPStatus.INTERNAL_SERVER_ERROR,
                )
            return

        if path.startswith("/static/"):
            relative = path.removeprefix("/static/")
            requested = (STATIC_DIR / relative).resolve()
            if STATIC_DIR.resolve() not in requested.parents:
                self.send_error(HTTPStatus.FORBIDDEN)
                return
            self._send_file(requested)
            return

        if path == "/favicon.ico":
            self.send_response(HTTPStatus.NO_CONTENT)
            self.end_headers()
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Page not found")

    def _send_json(self, data: dict, status: HTTPStatus = HTTPStatus.OK) -> None:
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_file(self, path: Path) -> None:
        if not path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return

        body = path.read_bytes()
        content_type, _ = mimetypes.guess_type(path.name)
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", content_type or "application/octet-stream")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, format: str, *args: object) -> None:
        print(f"[WEB] {self.address_string()} - {format % args}")


def create_server(host: str = "127.0.0.1", port: int = 8000) -> ThreadingHTTPServer:
    return ThreadingHTTPServer((host, port), FoodDashboardHandler)


def main() -> None:
    parser = argparse.ArgumentParser(description="Food Cost Dashboard")
    parser.add_argument("--host", default="127.0.0.1", help="Host สำหรับเปิดเว็บ")
    parser.add_argument("--port", type=int, default=8000, help="Port สำหรับเปิดเว็บ")
    parser.add_argument(
        "--no-browser",
        action="store_true",
        help="ไม่เปิดเบราว์เซอร์อัตโนมัติ",
    )
    args = parser.parse_args()

    server = create_server(args.host, args.port)
    actual_host, actual_port = server.server_address
    browser_host = "127.0.0.1" if actual_host in {"0.0.0.0", "::"} else actual_host
    url = f"http://{browser_host}:{actual_port}"

    print("=" * 58)
    print(" Food Recipe OOP Web Dashboard")
    print(f" เปิดเว็บไซต์ที่: {url}")
    print(" กด Ctrl+C เพื่อหยุดเซิร์ฟเวอร์")
    print("=" * 58)

    if not args.no_browser:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nกำลังปิดเซิร์ฟเวอร์...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
