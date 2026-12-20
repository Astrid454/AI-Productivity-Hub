from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app as fastapi_app
from app.database.connection import Base, get_db
from app.security.dependencies import get_current_user

import app.database.models


@pytest.fixture
def client():
    test_engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool
    )

    Base.metadata.create_all(bind=test_engine)

    TestingSessionLocal = sessionmaker(
        bind=test_engine,
        autoflush=False,
        expire_on_commit=False
    )

    def override_get_db():
        with TestingSessionLocal() as db:
            yield db


    test_user = SimpleNamespace(id=1)

    def override_get_current_user():
        return test_user

    fastapi_app.dependency_overrides[get_db] = override_get_db
    fastapi_app.dependency_overrides[get_current_user] = override_get_current_user

    try:
        with TestClient(fastapi_app) as test_client:
            test_client.test_user = test_user
            yield test_client
    finally:
        fastapi_app.dependency_overrides.clear()
        test_engine.dispose()
