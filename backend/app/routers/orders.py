from datetime import datetime
import random
from fastapi import APIRouter, Depends, HTTPException
from pydantic import EmailStr
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.db import get_db
from app.deps import get_current_user, get_current_user_optional, require_roles
from app.models.models import Order, OrderItem, Product, User
from app.schemas.schemas import OrderCreate, OrderOut, OrderStatusUpdate, TrackedOrder

router = APIRouter(prefix="/orders", tags=["orders"])

ALLOWED_STATUSES = {"placed", "processing", "shipped", "delivered", "cancelled", "returned"}
# Orders in these statuses no longer hold inventory.
RELEASED_STATUSES = {"cancelled", "returned"}


def adjust_stock(db: Session, order: Order, direction: int) -> None:
    """direction=+1 returns the order's items to stock, -1 takes them out again."""
    for item in order.items:
        if not item.product_id:
            continue
        product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
        if not product:
            continue
        if direction < 0 and product.stock < item.qty:
            raise HTTPException(status_code=400, detail=f"Not enough stock of {product.name} to reopen this order")
        product.stock += direction * item.qty


def generate_order_number(db: Session) -> str:
    for _ in range(10):
        num = f"ORD-{random.randint(1000, 9999)}"
        if not db.query(Order).filter(Order.order_number == num).first():
            return num
    return f"ORD-{int(datetime.utcnow().timestamp()) % 100000}"


@router.post("/", response_model=OrderOut)
def create_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User | None = Depends(get_current_user_optional),
):
    if not payload.items:
        raise HTTPException(status_code=400, detail="Order must contain at least one item")

    subtotal = 0.0
    order_items: list[OrderItem] = []

    for item in payload.items:
        product = None
        if item.product_id:
            product = (
                db.query(Product)
                .filter(Product.id == item.product_id, Product.is_active.is_(True))
                .with_for_update()
                .first()
            )
        if not product:
            # Never trust client-supplied prices: every line must be a real, active product.
            raise HTTPException(status_code=400, detail=f"{item.product_name or 'An item'} is no longer available")
        if product.stock < item.qty:
            raise HTTPException(
                status_code=400,
                detail=f"Only {product.stock} left of {product.name}" if product.stock > 0 else f"{product.name} is sold out",
            )
        product.stock -= item.qty
        price = float(product.price)
        name = product.name
        brand = product.brand
        image = item.image or (product.images[0] if isinstance(product.images, list) and product.images else "")
        product_id = product.id

        line_total = price * item.qty
        subtotal += line_total
        order_items.append(
            OrderItem(
                product_id=product_id,
                product_name=name,
                brand=brand,
                price=price,
                size=float(item.size),
                color=item.color,
                qty=item.qty,
                image=image,
            )
        )

    shipping = 0.0 if subtotal >= 100 or subtotal == 0 else 12.0
    tax = round(subtotal * 0.08, 2)
    total = round(subtotal + shipping + tax, 2)

    order = Order(
        order_number=generate_order_number(db),
        user_id=current_user.id if current_user else None,
        customer_name=payload.customer_name,
        email=payload.email.lower(),
        address=payload.address,
        city=payload.city,
        state=payload.state,
        zip_code=payload.zip_code,
        subtotal=round(subtotal, 2),
        shipping=round(shipping, 2),
        tax=tax,
        total=total,
        status="placed",
        channel=payload.channel or "web",
        items=order_items,
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("/track/{order_number}", response_model=TrackedOrder)
def track_order(order_number: str, email: EmailStr, db: Session = Depends(get_db)):
    """Public order lookup for guests: requires both order number and checkout email."""
    order = (
        db.query(Order)
        .filter(Order.order_number == order_number, func.lower(Order.email) == email.lower())
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found or email does not match")
    return order


@router.get("/", response_model=list[OrderOut])
def list_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Order).order_by(Order.created_at.desc(), Order.id.desc())
    # RBAC: customers only see their own orders; staff/admin see all
    if current_user.role not in ("admin", "staff"):
        query = query.filter((Order.user_id == current_user.id) | (Order.email == current_user.email.lower()))
    return query.all()


@router.get("/my", response_model=list[OrderOut])
def my_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return (
        db.query(Order)
        .filter((Order.user_id == current_user.id) | (Order.email == current_user.email.lower()))
        .order_by(Order.created_at.desc())
        .all()
    )


@router.get("/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if current_user.role not in ("admin", "staff") and order.user_id != current_user.id and order.email != current_user.email.lower():
        raise HTTPException(status_code=403, detail="Insufficient permissions")
    return order


@router.patch("/{order_id}/status", response_model=OrderOut, dependencies=[Depends(require_roles("admin", "staff"))])
def update_order_status(order_id: str, payload: OrderStatusUpdate, db: Session = Depends(get_db)):
    if payload.status not in ALLOWED_STATUSES:
        raise HTTPException(status_code=400, detail="Invalid status")
    order = None
    if order_id.isdigit():
        order = db.query(Order).filter(Order.id == int(order_id)).first()
    if not order:
        order = db.query(Order).filter(Order.order_number == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    was_released = order.status in RELEASED_STATUSES
    now_released = payload.status in RELEASED_STATUSES
    if now_released and not was_released:
        adjust_stock(db, order, +1)
    elif was_released and not now_released:
        adjust_stock(db, order, -1)
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return order
