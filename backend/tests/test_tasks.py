def test_create_task(client):
    response = client.post(
        "/tasks",
        json={
            "title": "Pytest",
            "description": "Test API endpoints",
            "priority": "medium"
        }
    )

    assert response.status_code == 201
    data = response.json()

    assert data["title"] == "Pytest"
    assert data["priority"] == "medium"
    assert data["status"] == "pending"
    assert data["project_id"] is None


def test_create_task_invalid_priority(client):
    response = client.post(
        "/tasks",
        json={
            "title": "Pytest",
            "description": "Test API endpoints",
            "priority": "Medium"
        }
    )

    assert response.status_code == 422

def test_get_task(client):
    create_response = client.post(
        "/tasks",
        json={
            "title": "Learn FastAPI",
            "description": "Practice REST APIs",
            "priority": "high"
        }
    )

    assert create_response.status_code == 201

    task_id = create_response.json()["id"]
    response = client.get(f"/tasks/{task_id}")

    assert response.status_code == 200
    data = response.json()

    assert data["title"] == "Learn FastAPI"
    assert data["id"] == task_id



def test_user_cannot_access_another_users_task(client):
    create_response = client.post(
        "/tasks",
        json={
            "title": "Private task",
            "description": "Only User 1 can access this",
            "priority": "high"
        }
    )

    assert create_response.status_code == 201
    task_id = create_response.json()["id"]

    client.test_user.id = 2

    list_response = client.get("/tasks")

    assert list_response.status_code == 200
    assert list_response.json() == []

    get_response = client.get(f"/tasks/{task_id}")

    assert get_response.status_code == 404

    update_response = client.patch(
        f"/tasks/{task_id}",
        json={"title": "Modified by User 2"}
    )

    assert update_response.status_code == 404

    delete_response = client.delete(f"/tasks/{task_id}")

    assert delete_response.status_code == 404

    client.test_user.id = 1

    get_response = client.get(f"/tasks/{task_id}")

    assert get_response.status_code == 200
    assert get_response.json()["title"] == "Private task"




def test_move_task_between_projects(client):
    faculty_response = client.post(
        "/projects/",
        json={"name": "Faculty"}
    )
    assert faculty_response.status_code == 201
    faculty_id = faculty_response.json()["id"]


    work_response = client.post(
        "/projects/",
        json={"name": "Work"}
    )
    assert work_response.status_code == 201
    work_id = work_response.json()["id"]

    task_response = client.post(
        "/tasks",
        json={
            "title": "Finish assignment",
            "description": "Complete university project",
            "priority": "high",
            "project_id": faculty_id
        }
    )
    assert task_response.status_code == 201

    task_id = task_response.json()["id"]
    assert task_response.json()["project_id"] == faculty_id

    update_response = client.patch(
        f"/tasks/{task_id}",
        json={"project_id": work_id}
    )

    assert update_response.status_code == 200
    assert update_response.json()["project_id"] == work_id

    get_response = client.get(f"/tasks/{task_id}")

    assert get_response.status_code == 200
    assert get_response.json()["project_id"] == work_id




def test_unassign_task_from_project(client):
    project_response = client.post(
        "/projects/",
        json={"name": "Faculty"}
    )

    assert project_response.status_code == 201
    project_id = project_response.json()["id"]

    task_response = client.post(
        "/tasks",
        json={
            "title": "Finish assignment",
            "description": "Complete university project",
            "priority": "high",
            "project_id": project_id
        }
    )

    assert task_response.status_code == 201

    task_id = task_response.json()["id"]
    assert task_response.json()["project_id"] == project_id

    update_response = client.patch(
        f"/tasks/{task_id}",
        json={"project_id": None}
    )

    assert update_response.status_code == 200
    assert update_response.json()["project_id"] is None

    get_response = client.get(f"/tasks/{task_id}")

    assert get_response.status_code == 200
    assert get_response.json()["id"] == task_id
    assert get_response.json()["project_id"] is None




def test_cannot_assign_task_to_another_users_project(client):
    project_response = client.post(
        "/projects/",
        json={"name": "Faculty"}
    )

    assert project_response.status_code == 201
    project_id = project_response.json()["id"]

    client.test_user.id = 2

    task_response = client.post(
        "/tasks",
        json={
            "title": "Private task",
            "description": "User 2 task",
            "priority": "medium"
        }
    )

    assert task_response.status_code == 201
    task_id = task_response.json()["id"]

    update_response = client.patch(
        f"/tasks/{task_id}",
        json={"project_id": project_id}
    )

    assert update_response.status_code == 404

    get_response = client.get(f"/tasks/{task_id}")

    assert get_response.status_code == 200
    assert get_response.json()["project_id"] is None
