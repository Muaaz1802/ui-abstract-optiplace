from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.db import get_db
from app.deps import get_current_user_optional, require_roles
from app.models.models import Product, User
from app.schemas.schemas import ProductCreate, ProductOut, ProductUpdate

router = APIRouter(prefix="/products", tags=["products"])


def make_id(name: str) -> str:
    import re, uuid
    base = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")[:40] or "shoe"
    return f"{base}-{uuid.uuid4().hex[:6]}"


@router.get("/", response_model=list[ProductOut])
def list_products(
    db: Session = Depends(get_db),
    q: str | None = None,
    category: str | None = None,
    gender: str | None = None,
    featured: bool | None = None,
    include_inactive: bool = False,
    current_user: User | None = Depends(get_current_user_optional),
):
    query = db.query(Product)
    # Only staff may see deactivated products.
    if not (include_inactive and current_user and current_user.role in ("admin", "staff")):
        query = query.filter(Product.is_active.is_(True))
    if q:
        like = f"%{q}%"
        query = query.filter(or_(Product.name.like(like), Product.brand.like(like), Product.category.like(like)))
    if category:
        query = query.filter(Product.category == category)
    if gender:
        query = query.filter(Product.gender == gender)
    if featured is not None:
        query = query.filter(Product.featured == featured)
    return query.order_by(Product.featured.desc(), Product.created_at.desc(), Product.id.desc()).all()


@router.get("/{product_id}", response_model=ProductOut)
def get_product(product_id: str, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id, Product.is_active.is_(True)).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("/", response_model=ProductOut, dependencies=[Depends(require_roles("admin", "staff"))])
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    product_id = payload.id or make_id(payload.name)
    if db.query(Product).filter(Product.id == product_id).first():
        raise HTTPException(status_code=400, detail="Product ID already exists")
    product = Product(**payload.model_dump(exclude={"id"}), id=product_id)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.put("/{product_id}", response_model=ProductOut, dependencies=[Depends(require_roles("admin", "staff"))])
def update_product(product_id: str, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    data = payload.model_dump(exclude_unset=True)
    for k, v in data.items():
        setattr(product, k, v)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}", dependencies=[Depends(require_roles("admin"))])
def delete_product(product_id: str, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.is_active = False
    db.commit()
    return {"success": True}
