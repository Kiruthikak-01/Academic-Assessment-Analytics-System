from app import create_app


def test_get_status_returns_json_for_valid_session():
    app = create_app()

    with app.test_client() as client:
        response = client.get('/api/import/status?session_id=1')

    assert response.status_code == 200
    assert response.is_json
    assert 'M1' in response.get_json()
