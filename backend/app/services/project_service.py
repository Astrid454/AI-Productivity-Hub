from sqlalchemy.orm import Session
from sqlalchemy import select, update
from app.database.models import Project, Task
from app.schemas.project import ProjectCreate, ProjectUpdate


def create_project(
        project: ProjectCreate,
        db: Session,
        user_id: int
):
    new_project = Project(
        name = project.name,
        user_id = user_id
    )

    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    return new_project


def get_projects(db: Session, user_id: int):
    statement = (
        select(Project)
        .where(Project.user_id == user_id)
        .order_by(Project.id)
    )

    return db.scalars(statement).all()


def get_user_project(db: Session, project_id: int, user_id: int):
    statement = select(Project).where(
        Project.id == project_id,
        Project.user_id == user_id
    )

    project = db.scalar(statement)

    if project is None:
        raise ValueError("Project not found")

    return project


def update_project(
    project_update: ProjectUpdate,
    project_id: int,
    db: Session,
    user_id: int
):
    project = get_user_project(db, project_id, user_id)

    project.name = project_update.name

    db.commit()
    db.refresh(project)

    return project


def delete_project(
    project_id: int,
    db: Session,
    user_id: int
):
    project = get_user_project(db, project_id, user_id)

    statement = (
        update(Task)
        .where(
            Task.project_id == project_id,
            Task.user_id == user_id
        )
        .values(project_id=None)
    )

    db.execute(statement)

    db.delete(project)
    db.commit()