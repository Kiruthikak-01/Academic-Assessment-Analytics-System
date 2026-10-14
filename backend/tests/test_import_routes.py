from app import create_app


def test_get_status_returns_json_for_valid_session():
    app = create_app()

    with app.test_client() as client:
        response = client.get('/api/import/status?session_id=1')

    assert response.status_code == 200
    assert response.is_json
    assert 'M1' in response.get_json()


def test_member3_data_alias_route():
    app = create_app()

    with app.test_client() as client:
        # Without session_id should return 400
        res_no_param = client.get('/api/import/member3-data')
        assert res_no_param.status_code == 400

        # With nonexistent session should return 404
        res_404 = client.get('/api/import/member3-data?session_id=999999')
        assert res_404.status_code == 404


def test_create_and_delete_class_session():
    app = create_app()

    with app.test_client() as client:
        # Create session
        create_res = client.post('/api/class/sessions', json={
            'subject_code': 'TEST999',
            'subject_name': 'Software Testing Lab',
            'academic_year': '2026-2027',
            'student_year': 3,
            'section': 'Z',
            'department': 'CSE',
            'faculty_name': 'Tester Faculty',
            'students': [{'register_no': 'TEST_REG_01', 'student_name': 'Alice'}]
        })
        assert create_res.status_code == 201
        sess_data = create_res.get_json()
        session_id = sess_data['id']

        # Verify session can be retrieved
        get_res = client.get(f'/api/class/sessions/{session_id}')
        assert get_res.status_code == 200

        # Delete session
        del_res = client.delete(f'/api/class/sessions/{session_id}')
        assert del_res.status_code == 200

        # Verify session no longer exists
        get_after_del = client.get(f'/api/class/sessions/{session_id}')
        assert get_after_del.status_code == 404

