import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, send_from_directory
from flask_cors import CORS

# Load environment variables from .env
load_dotenv()

CURRENT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = CURRENT_DIR.parent
FRONTEND_BUILD_DIR = PROJECT_ROOT / "frontend" / "dist"
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from backend.api.routes import api
from backend.config import Config


def create_app():
    app = Flask(__name__, static_folder=str(FRONTEND_BUILD_DIR), static_url_path="")
    app.config.from_object(Config)
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    app.register_blueprint(api, url_prefix="/api")

    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path: str):
        if path.startswith("api"):
            return {"status": "ok"}, 404

        if path and (FRONTEND_BUILD_DIR / path).exists():
            return send_from_directory(str(FRONTEND_BUILD_DIR), path)

        return send_from_directory(str(FRONTEND_BUILD_DIR), "index.html")

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
