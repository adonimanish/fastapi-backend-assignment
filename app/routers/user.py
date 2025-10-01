from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta
from fastapi.security import OAuth2PasswordRequestForm
from typing import List
from pydantic import BaseModel

from .. import models, schemas, auth, database

router = APIRouter(prefix="/users", tags=["Users"])

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

class LoginRequest(BaseModel):
    username: str
    password: str

# ============ PUBLIC ENDPOINTS ============

@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    """Register a new user with 'user' role"""
    # Check if email exists
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if username exists
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already taken")

    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        username=user.username,
        email=user.email,
        password=hashed_password,
        role="user"  # Default role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@router.post("/setup-first-admin", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def setup_first_admin(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    """
    Create the first admin user. 
    This endpoint only works if no admin exists in the database.
    Use this once to create your first admin account.
    """
    # Check if any admin already exists
    existing_admin = db.query(models.User).filter(models.User.role == "admin").first()
    if existing_admin:
        raise HTTPException(
            status_code=400, 
            detail="Admin already exists. Contact existing admin to create more admin accounts."
        )
    
    # Check if email/username taken
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already taken")

    hashed_password = auth.get_password_hash(user.password)
    new_admin = models.User(
        username=user.username,
        email=user.email,
        password=hashed_password,
        role="admin"
    )
    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)
    return new_admin

@router.post("/token", response_model=schemas.Token)
def login_for_access_token(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """
    OAuth2 compatible token login. Use the Authorize button in Swagger UI.
    - Username field accepts: email OR username
    - Password field: your password
    """
    # Try to find user by email OR username
    db_user = db.query(models.User).filter(
        (models.User.email == form_data.username) | (models.User.username == form_data.username)
    ).first()
    
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not auth.verify_password(form_data.password, db_user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": db_user.username, "role": db_user.role},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=schemas.Token)
def login(
    credentials: LoginRequest,
    db: Session = Depends(get_db)
):
    """
    JSON login endpoint for frontend/Postman.
    Send: {"username": "your_email_or_username", "password": "your_password"}
    """
    # Try to find user by email OR username
    db_user = db.query(models.User).filter(
        (models.User.email == credentials.username) | (models.User.username == credentials.username)
    ).first()
    
    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password"
        )
    
    if not auth.verify_password(credentials.password, db_user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username/email or password"
        )

    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": db_user.username, "role": db_user.role},
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# ============ AUTHENTICATED USER ENDPOINTS ============

@router.get("/me", response_model=schemas.UserResponse)
def get_current_user_info(
    current_user: dict = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """Get current logged-in user information"""
    user = db.query(models.User).filter(models.User.username == current_user["username"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ============ ADMIN ONLY ENDPOINTS ============

@router.post("/admin/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register_admin(
    user: schemas.UserCreate,
    current_admin: dict = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Admin only: Register a new admin user"""
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already taken")

    hashed_password = auth.get_password_hash(user.password)
    new_admin = models.User(
        username=user.username,
        email=user.email,
        password=hashed_password,
        role="admin"
    )
    db.add(new_admin)
    db.commit()
    db.refresh(new_admin)
    return new_admin

@router.get("/admin/all-users", response_model=List[schemas.UserResponse])
def get_all_users(
    current_admin: dict = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Admin only: Get all users in the system"""
    users = db.query(models.User).all()
    return users

@router.get("/admin/user/{user_id}", response_model=schemas.UserResponse)
def get_user_by_id(
    user_id: int,
    current_admin: dict = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Admin only: Get specific user by ID"""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.delete("/admin/user/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    current_admin: dict = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Admin only: Delete any user by ID"""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prevent admin from deleting themselves
    admin_user = db.query(models.User).filter(models.User.username == current_admin["username"]).first()
    if user.id == admin_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")
    
    db.delete(user)
    db.commit()
    return None

@router.put("/admin/user/{user_id}/role", response_model=schemas.UserResponse)
def update_user_role(
    user_id: int,
    role: str,
    current_admin: dict = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Admin only: Update user role (user/admin)"""
    if role not in ["user", "admin"]:
        raise HTTPException(status_code=400, detail="Role must be 'user' or 'admin'")
    
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.role = role
    db.commit()
    db.refresh(user)
    return user




