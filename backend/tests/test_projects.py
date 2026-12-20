def test_get_projects_empty(client):
    response = client.get("/projects/")

    assert response.status_code == 200
    assert response.json() == []


def test_create_projects(client):
    response = client.post(
        "/projects/",
        json = {
            "name": "Faculty"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Faculty"
    assert isinstance(data["id"], int)

    get_response = client.get("/projects")

    assert get_response.status_code == 200

    projects = get_response.json()

    assert len(projects) == 1
    assert projects[0]["id"] == data["id"]
    assert projects[0]["name"] == "Faculty"


def test_update_project(client):
    create_response = client.post(
        "/projects/",
        json = {"name": "Faculty"}
    )

    assert create_response.status_code == 201

    project_id = create_response.json()["id"]

    update_response = client.patch(
        f"/projects/{project_id}",
        json = {"name": "University"}
    )

    assert update_response.status_code == 200

    updated_project = update_response.json()

    assert updated_project["id"] == project_id
    assert updated_project["name"] == "University"

    get_response = client.get("/projects/")

    assert get_response.status_code == 200

    projects = get_response.json()

    assert len(projects) == 1
    assert projects[0]["name"] == "University"



def test_delete_project_preserves_tasks(client):
    create_project_response = client.post(
        "/projects/",
        json={"name": "Faculty"}
    )

    assert create_project_response.status_code == 201
    project_id = create_project_response.json()["id"]

    create_task_response = client.post(
        "/tasks",
        json={
            "title": "Finish assignment",
            "description": "Complete university project",
            "priority": "high",
            "project_id": project_id
        }
    )

    assert create_task_response.status_code == 201
    task_id = create_task_response.json()["id"]

    delete_response = client.delete(
        f"/projects/{project_id}"
    )

    assert delete_response.status_code == 200

    get_projects_response = client.get("/projects/")

    assert get_projects_response.status_code == 200
    assert get_projects_response.json() == []

    get_task_response = client.get(f"/tasks/{task_id}")

    assert get_task_response.status_code == 200

    task = get_task_response.json()

    assert task["id"] == task_id
    assert task["title"] == "Finish assignment"
    assert task["project_id"] is None



def test_user_cannot_access_another_users_project(client):
    create_response = client.post(
        "/projects/",
        json={"name": "Private Faculty Project"}
    )

    assert create_response.status_code == 201

    project_id = create_response.json()["id"]

    client.test_user.id = 2

    get_response = client.get("/projects/")

    assert get_response.status_code == 200
    assert get_response.json() == []

    update_response = client.patch(
        f"/projects/{project_id}",
        json={"name": "Hacked Project"}
    )

    assert update_response.status_code == 404

    delete_response = client.delete(
        f"/projects/{project_id}"
    )

    assert delete_response.status_code == 404

    client.test_user.id = 1

    projects = client.get("/projects/").json()

    assert len(projects) == 1
    assert projects[0]["id"] == project_id
    assert projects[0]["name"] == "Private Faculty Project"
