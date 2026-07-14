import json
import threading
import unittest
from urllib.request import urlopen

from web_app import create_server, load_dashboard_data


class WebAppTest(unittest.TestCase):
    def test_dashboard_data_contains_15_menus(self) -> None:
        payload = load_dashboard_data()
        self.assertEqual(payload["summary"]["menu_count"], 15)
        self.assertEqual(len(payload["foods"]), 15)
        self.assertGreater(payload["foods"][0]["profit"], 0)

    def test_http_routes(self) -> None:
        server = create_server(port=0)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()

        try:
            host, port = server.server_address
            with urlopen(f"http://{host}:{port}/", timeout=3) as response:
                html = response.read().decode("utf-8")
                self.assertEqual(response.status, 200)
                self.assertIn("Food Cost Dashboard", html)

            with urlopen(f"http://{host}:{port}/api/data", timeout=3) as response:
                payload = json.loads(response.read().decode("utf-8"))
                self.assertEqual(response.status, 200)
                self.assertEqual(payload["summary"]["menu_count"], 15)
        finally:
            server.shutdown()
            server.server_close()
            thread.join(timeout=3)


if __name__ == "__main__":
    unittest.main()
