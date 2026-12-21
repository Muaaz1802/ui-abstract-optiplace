import logging
import time
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.db import Base, engine, SessionLocal
from app.models.models import User, Product
from app.routers import auth, products, orders, analytics

SEED_PRODUCTS = [
    {"id":"shoe-001","name":"Air Stride Runner","brand":"Stride","category":"running","gender":"unisex","price":129,"compare_at_price":159,"rating":4.8,"review_count":284,"stock":42,"sizes":[7,7.5,8,8.5,9,9.5,10,10.5,11,12],"colors":["Cloud White","Jet Black","Volt"],"images":["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&q=80&auto=format&fit=crop"],"description":"A responsive daily runner built with breathable mesh, cushioned foam, and a grippy outsole for road miles.","tag":"Bestseller","featured":True},
    {"id":"shoe-002","name":"Court Classic Low","brand":"Northwalk","category":"lifestyle","gender":"men","price":98,"compare_at_price":None,"rating":4.6,"review_count":193,"stock":8,"sizes":[7,8,8.5,9,9.5,10,11,12],"colors":["White/Navy","All Black"],"images":["https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=1200&q=80&auto=format&fit=crop"],"description":"Clean court-inspired silhouette with premium leather feel and all-day comfort for everyday wear.","tag":"New","featured":True},
    {"id":"shoe-003","name":"Elevate Pro 23","brand":"Apex","category":"basketball","gender":"men","price":149,"compare_at_price":None,"rating":4.7,"review_count":156,"stock":25,"sizes":[8,8.5,9,9.5,10,10.5,11,12,13],"colors":["Crimson/Black","Ice Blue"],"images":["https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1200&q=80&auto=format&fit=crop"],"description":"Locked-in support and responsive cushioning designed for explosive cuts and confident landings.","tag":"Limited","featured":True},
    {"id":"shoe-004","name":"Cloudform Knit","brand":"Stride","category":"lifestyle","gender":"women","price":110,"compare_at_price":130,"rating":4.9,"review_count":341,"stock":54,"sizes":[5,5.5,6,6.5,7,7.5,8,8.5,9],"colors":["Blush","Oatmeal","Slate"],"images":["https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=1200&q=80&auto=format&fit=crop"],"description":"A soft knit upper with pillow-like cushioning that moves with you from commute to weekend.","tag":"Sale","featured":True},
    {"id":"shoe-005","name":"Trailforge GTX","brand":"Summit","category":"running","gender":"unisex","price":165,"compare_at_price":None,"rating":4.5,"review_count":87,"stock":16,"sizes":[7,8,9,9.5,10,10.5,11,12],"colors":["Olive/Black","Sand"],"images":["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1200&q=80&auto=format&fit=crop"],"description":"Trail-ready traction and weather-resistant protection for runs that leave the pavement behind.","tag":"New","featured":False},
    {"id":"shoe-006","name":"Studio Flex","brand":"Forma","category":"training","gender":"women","price":89,"compare_at_price":None,"rating":4.4,"review_count":112,"stock":33,"sizes":[5,5.5,6,6.5,7,7.5,8,8.5,9,10],"colors":["Lilac","Black/White"],"images":["https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=1200&q=80&auto=format&fit=crop"],"description":"Stable, flexible, and lightweight for gym sessions, HIIT, and studio workouts.","tag":None,"featured":False},
    {"id":"shoe-007","name":"Boardwalk Vulc","brand":"Northwalk","category":"skate","gender":"unisex","price":75,"compare_at_price":None,"rating":4.3,"review_count":64,"stock":5,"sizes":[7,8,8.5,9,9.5,10,11],"colors":["Black/Gum","Navy/White"],"images":["https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=1200&q=80&auto=format&fit=crop"],"description":"A durable vulcanized skate shoe with board feel and reinforced high-wear zones.","tag":None,"featured":False},
    {"id":"shoe-008","name":"Velocity Zoom","brand":"Apex","category":"running","gender":"men","price":140,"compare_at_price":160,"rating":4.7,"review_count":209,"stock":0,"sizes":[8,8.5,9,9.5,10,10.5,11,12],"colors":["Electric Lime","Core Black"],"images":["https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=1200&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80&auto=format&fit=crop"],"description":"Lightweight speed trainer with a propulsive plate feel for tempo days and race prep.","tag":"Sale","featured":False},
]


def ensure_order_updated_at(db: Session) -> None:
    """Add updated_at to existing databases created before status tracking existed."""
    columns = {column["name"] for column in inspect(db.bind).get_columns("orders")}
    if "updated_at" in columns:
        return
    db.execute(text("ALTER TABLE `orders` ADD COLUMN `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP"))
    db.execute(text("UPDATE `orders` SET `updated_at` = `created_at`"))
    db.commit()


def seed_db(db: Session) -> None:
    # Seed admin
    admin_email = "admin@solestudio.com"
    if not db.query(User).filter(User.email == admin_email).first():
        db.add(User(name="Admin", email=admin_email, hashed_password=get_password_hash("admin123"), role="admin"))
    # Seed staff demo
    staff_email = "staff@solestudio.com"
    if not db.query(User).filter(User.email == staff_email).first():
        db.add(User(name="Staff", email=staff_email, hashed_password=get_password_hash("staff123"), role="staff"))
    # Seed customer demo for testing My orders / order tracking
    customer_email = "customer@solestudio.com"
    if not db.query(User).filter(User.email == customer_email).first():
        db.add(User(name="Demo Customer", email=customer_email, hashed_password=get_password_hash("customer123"), role="customer"))
    # Seed products
    for p in SEED_PRODUCTS:
        if not db.query(Product).filter(Product.id == p["id"]).first():
            db.add(Product(**p))
    db.commit()


logger = logging.getLogger("uvicorn.error")


def wait_for_db(timeout_seconds: int = 90) -> None:
    """MySQL may still be initializing when the container starts (first run in Docker)."""
    deadline = time.monotonic() + timeout_seconds
    while True:
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            return
        except OperationalError as exc:
            if time.monotonic() > deadline:
                raise
            logger.info("Database not ready yet (%s); retrying in 2s", exc.orig)
            time.sleep(2)


@asynccontextmanager
async def lifespan(app: FastAPI):
    wait_for_db()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ensure_order_updated_at(db)
        seed_db(db)
    finally:
        db.close()
    yield


app = FastAPI(title=settings.app_name, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(products.router, prefix="/api/v1")
app.include_router(orders.router, prefix="/api/v1")
app.include_router(analytics.router, prefix="/api/v1")


@app.get("/api/health")
def health():
    return {"status": "ok"}
