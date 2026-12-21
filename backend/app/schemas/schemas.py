from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field


# Auth
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    name: str
    email: EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


# Products
class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    brand: str = Field(min_length=1, max_length=80)
    category: str = Field(min_length=1, max_length=40)
    gender: str = "unisex"
    price: float = Field(ge=0)
    compare_at_price: Optional[float] = Field(default=None, ge=0)
    rating: float = Field(default=4.5, ge=0, le=5)
    review_count: int = Field(default=0, ge=0)
    stock: int = Field(default=0, ge=0)
    sizes: List[float] = []
    colors: List[str] = []
    images: List[str] = []
    description: str = ""
    tag: Optional[str] = None
    featured: bool = False
    is_active: bool = True


class ProductCreate(ProductBase):
    id: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=160)
    brand: Optional[str] = Field(default=None, min_length=1, max_length=80)
    category: Optional[str] = None
    gender: Optional[str] = None
    price: Optional[float] = Field(default=None, ge=0)
    compare_at_price: Optional[float] = Field(default=None, ge=0)
    rating: Optional[float] = Field(default=None, ge=0, le=5)
    review_count: Optional[int] = Field(default=None, ge=0)
    stock: Optional[int] = Field(default=None, ge=0)
    sizes: Optional[List[float]] = None
    colors: Optional[List[str]] = None
    images: Optional[List[str]] = None
    description: Optional[str] = None
    tag: Optional[str] = None
    featured: Optional[bool] = None
    is_active: Optional[bool] = None


class ProductOut(ProductBase):
    id: str
    created_at: datetime

    model_config = {"from_attributes": True}


# Orders
class OrderItemIn(BaseModel):
    product_id: Optional[str] = None
    product_name: str
    brand: str = ""
    price: float
    size: float = 0
    color: str = ""
    qty: int = Field(ge=1, le=20)
    image: str = ""


class OrderCreate(BaseModel):
    customer_name: str
    email: EmailStr
    address: str = ""
    city: str = ""
    state: str = ""
    zip_code: str = ""
    channel: str = "web"
    items: List[OrderItemIn]


class OrderStatusUpdate(BaseModel):
    status: str


class OrderItemOut(BaseModel):
    id: int
    product_id: Optional[str]
    product_name: str
    brand: str
    price: float
    size: float
    color: str
    qty: int
    image: str

    model_config = {"from_attributes": True}


class OrderOut(BaseModel):
    id: int
    order_number: str
    user_id: Optional[int]
    customer_name: str
    email: EmailStr
    address: str
    city: str
    state: str
    zip_code: str
    subtotal: float
    shipping: float
    tax: float
    total: float
    status: str
    channel: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemOut] = []

    model_config = {"from_attributes": True}


class TrackedOrder(BaseModel):
    id: int
    order_number: str
    customer_name: str
    status: str
    total: float
    subtotal: float
    shipping: float
    tax: float
    channel: str
    created_at: datetime
    updated_at: datetime
    items: List[OrderItemOut] = []

    model_config = {"from_attributes": True}


class ProductSales(BaseModel):
    product_id: str
    name: str
    brand: str
    image: str
    units: int
    revenue: float


class DashboardStats(BaseModel):
    top_products: List[ProductSales] = []
    total_revenue: float
    total_orders: int
    avg_order_value: float
    low_stock_count: int
    total_products: int
    conversion_rate: float
