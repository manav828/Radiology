from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..database import get_db
from ..models import AuditLog, User
from ..schemas import AuthResponse, LoginRequest, RegisterRequest, UserOut
from ..security import create_access_token, get_current_user, hash_password, require_roles, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _user_out(user: User) -> UserOut:
    return UserOut(
        id=user.id,
        username=user.username,
        full_name=user.full_name,
        role=user.role,
        status=user.status,
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.username == payload.username.strip().lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password.",
        )
    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled.",
        )

    db.add(
        AuditLog(
            user_id=user.id,
            action="auth.login",
            resource_type="user",
            resource_id=user.id,
            detail_safe=f"role={user.role}",
        )
    )
    db.commit()

    return AuthResponse(access_token=create_access_token(user), user=_user_out(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return _user_out(user)


@router.post("/users", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(["owner_admin"])),
):
    username = payload.username.strip().lower()
    if db.scalar(select(User).where(User.username == username)):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username already exists.",
        )
    new_user = User(
        username=username,
        full_name=payload.full_name.strip(),
        role=payload.role,
        status="active",
        password_hash=hash_password(payload.password),
    )
    db.add(new_user)
    db.flush()
    db.add(
        AuditLog(
            user_id=admin.id,
            action="user.create",
            resource_type="user",
            resource_id=new_user.id,
            detail_safe=f"role={new_user.role}",
        )
    )
    db.commit()
    return _user_out(new_user)


@router.get("/dev-accounts")
def dev_accounts_info():
    """Expose local development test account usernames (only in development mode)."""
    settings = get_settings()
    if settings.environment != "development":
        return {"enabled": False, "accounts": []}
    return {
        "enabled": True,
        "accounts": [
            {"username": "radiologist", "role": "radiologist", "label": "Dr. Radiologist (Reporting)"},
            {"username": "admin", "role": "owner_admin", "label": "Dr. Admin (Library Owner)"},
        ],
    }
