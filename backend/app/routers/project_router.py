from fastapi import APIRouter, Depends, HTTPException, Path
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import User
from app.schemas.project import ProjectCreate, ProjectResponse, ProjectUpdate
from app.security.dependencies import get_current_user
from app.services import project_service


router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)


@router.post("", response_model=ProjectResponse, status_code=201)
def create_project(
        project: ProjectCreate,
        db: Session = Depends(get_db),
        current_user: User = Depends(get_current_user)
):
    return project_service.create_project(
        project,
        db,
        current_user.id
    )


@router.get("", response_model=list[ProjectResponse])
def read_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return project_service.get_projects(db, current_user.id)


@router.patch("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_update: ProjectUpdate,
    project_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return project_service.update_project(
            project_update,
            project_id,
            db,
            current_user.id
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e)) from e


@router.delete("/{project_id}")
def delete_project(
    project_id: int = Path(gt=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        project_service.delete_project(
            project_id,
            db,
            current_user.id
        )

        return {"message": f"Project {project_id} deleted"}

    except ValueError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e)
        ) from e