"""
app.py — Flask application entry point
Member 2: Assessment Import Hub Backend
"""
import os
from flask import Flask
from flask_cors import CORS

from db import init_db
from routes.import_routes import import_bp
from routes.class_routes import class_bp
from routes.auth_routes import auth_bp


def create_app() -> Flask:
    app = Flask(__name__)

    # Ensure database tables and initial staff seeds exist
    init_db()

    # CORS: allow Vite dev server
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16 MB max upload

    # Register blueprints
    app.register_blueprint(auth_bp)
    app.register_blueprint(import_bp)
    app.register_blueprint(class_bp)

    # Health check
    @app.route('/api/health')
    def health():
        return {'status': 'ok', 'module': 'Member 2 — Assessment Import Hub'}

    return app


if __name__ == '__main__':
    print("=" * 55)
    print("  Assessment Import Hub — Member 2 Backend")
    print("  Port: 5000")
    print("=" * 55)
    init_db()
    app = create_app()
    app.run(debug=True, port=5000, host='0.0.0.0')
