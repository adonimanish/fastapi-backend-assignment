from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from .. import auth, database, models, schemas

router = APIRouter(
    prefix="/items",
    tags=["Items"]
)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/", response_model=List[schemas.ItemResponse])
def get_items(
    current_user: dict = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """Get items for current user"""
    user = db.query(models.User).filter(models.User.username == current_user["username"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user.items

# NEW: Admin can see ALL items
@router.get("/admin/all", response_model=List[schemas.ItemResponse])
def get_all_items(
    current_admin: dict = Depends(auth.get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Admin only: Get all items from all users"""
    items = db.query(models.Item).all()
    return items

@router.post("/", response_model=schemas.ItemResponse, status_code=status.HTTP_201_CREATED)
def create_item(
    item: schemas.ItemCreate,
    current_user: dict = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.username == current_user["username"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    new_item = models.Item(
        title=item.title,
        description=item.description,
        owner_id=user.id
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item

@router.get("/{item_id}", response_model=schemas.ItemResponse)
def get_item(
    item_id: int,
    current_user: dict = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    user = db.query(models.User).filter(models.User.username == current_user["username"]).first()
    if item.owner_id != user.id and current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to access this item")
    
    return item

@router.put("/{item_id}", response_model=schemas.ItemResponse)
def update_item(
    item_id: int,
    item_update: schemas.ItemCreate,
    current_user: dict = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.username == current_user["username"]).first()
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    if item.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update this item")
    
    item.title = item_update.title
    item.description = item_update.description
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(
    item_id: int,
    current_user: dict = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(models.User.username == current_user["username"]).first()
    item = db.query(models.Item).filter(models.Item.id == item_id).first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # Admin can delete any item
    if item.owner_id != user.id and current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to delete this item")
    
    db.delete(item)
    db.commit()
    return None

