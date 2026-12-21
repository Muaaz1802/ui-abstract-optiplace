from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db import get_db
from app.deps import require_roles
from app.models.models import Order, OrderItem, Product
from app.schemas.schemas import DashboardStats, ProductSales

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/dashboard", response_model=DashboardStats, dependencies=[Depends(require_roles("admin", "staff"))])
def dashboard_stats(db: Session = Depends(get_db)):
    orders = db.query(Order).filter(Order.status.notin_(["cancelled", "returned"])).all()
    total_revenue = float(sum(float(o.total) for o in orders))
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    avg_order_value = float(total_revenue / len(orders)) if orders else 0.0
    low_stock_count = db.query(func.count(Product.id)).filter(Product.is_active.is_(True), Product.stock > 0, Product.stock < 12).scalar() or 0
    total_products = db.query(func.count(Product.id)).filter(Product.is_active.is_(True)).scalar() or 0
    units = func.sum(OrderItem.qty)
    revenue = func.sum(OrderItem.qty * OrderItem.price)
    top_rows = (
        db.query(OrderItem.product_id, OrderItem.product_name, OrderItem.brand, func.max(OrderItem.image), units, revenue)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.status.notin_(["cancelled", "returned"]))
        .group_by(OrderItem.product_id, OrderItem.product_name, OrderItem.brand)
        .order_by(revenue.desc())
        .limit(6)
        .all()
    )
    top_products = [
        ProductSales(product_id=pid or "", name=name, brand=brand, image=image or "", units=int(u or 0), revenue=round(float(r or 0), 2))
        for pid, name, brand, image, u, r in top_rows
    ]
    # Demo conversion rate (no session tracking in this minimal backend)
    conversion_rate = 3.4
    return DashboardStats(
        total_revenue=round(total_revenue, 2),
        total_orders=int(total_orders),
        avg_order_value=round(avg_order_value, 2),
        low_stock_count=int(low_stock_count),
        total_products=int(total_products),
        conversion_rate=conversion_rate,
        top_products=top_products,
    )
