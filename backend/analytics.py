import pandas as pd
from pathlib import Path
from fastapi import APIRouter
from datetime import date
from fastapi import HTTPException

router = APIRouter()

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_PATH = BASE_DIR / "data" / "processed" / "cleaned_retail.csv"

df = pd.read_csv(
    DATA_PATH,
    parse_dates=["invoice_date"],
    dtype={
        "invoice": "str",
        "stock_code": "str",
        "customer_id": "Int64"
    }
)


@router.get("/api/kpis")
def get_kpis():

    total_revenue = df["revenue"].sum()
    total_orders = df["invoice"].nunique()
    total_customers = df["customer_id"].nunique()
    total_products = df["stock_code"].nunique()
    total_quantity = df["quantity"].sum()

    average_order_value = total_revenue / total_orders

    return {
        "total_revenue": round(float(total_revenue), 2),
        "total_orders": int(total_orders),
        "total_customers": int(total_customers),
        "total_products": int(total_products),
        "total_quantity": int(total_quantity),
        "average_order_value": round(float(average_order_value), 2)
    }

# Load Net Product Dataset

NET_PATH = BASE_DIR / "data" / "processed" / "net_products.csv"

net_df = pd.read_csv(
    NET_PATH,
    parse_dates=["invoice_date"],
    dtype={"stock_code": "str"},
    usecols=[
        "stock_code", "description", "invoice_date",
        "quantity", "net_revenue", "country"
    ]
)


# Monthly Revenue API

@router.get("/api/monthly-revenue")
def monthly_revenue():

    result = df.groupby(
        df["invoice_date"].dt.strftime("%Y-%m")
    )["revenue"].sum().round(2).reset_index()

    result.columns = ["month", "revenue"]

    return result.to_dict(orient="records")


# Monthly Orders API

@router.get("/api/monthly-orders")
def monthly_orders():

    result = df.groupby(
        df["invoice_date"].dt.strftime("%Y-%m")
    )["invoice"].nunique().reset_index()

    result.columns = ["month", "orders"]

    return result.to_dict(orient="records")


# Product Names

product_names = net_df.groupby("stock_code")[
    "description"
].agg(
    lambda x: x.mode().iloc[0]
    if not x.mode().empty else "Unknown"
)


# Top Products API

@router.get("/api/top-products")
def top_products():

    result = net_df.groupby(
        "stock_code"
    )["net_revenue"].sum().nlargest(10).reset_index()

    result["description"] = result[
        "stock_code"
    ].map(product_names)

    result["net_revenue"] = result["net_revenue"].round(2)

    return result.to_dict(orient="records")


# Low Performing Products API

@router.get("/api/low-products")
def low_products():

    sales = net_df[
        (net_df["invoice_date"].dt.year == 2011) &
        (net_df["invoice_date"].dt.month <= 11)
    ].copy()

    sales["month"] = sales["invoice_date"].dt.month

    positive = sales[sales["quantity"] > 0]

    active = positive.groupby(
        "stock_code"
    )["month"].nunique()

    quantity = sales.groupby(
        "stock_code"
    )["quantity"].sum()

    eligible = quantity[
        (active.reindex(quantity.index, fill_value=0) >= 6) &
        (quantity > 0)
    ]

    result = eligible.nsmallest(10).reset_index()

    result["description"] = result[
        "stock_code"
    ].map(product_names)

    return result.to_dict(orient="records")


# Country Revenue API

@router.get("/api/countries")
def countries():

    result = net_df.groupby(
        "country"
    )["net_revenue"].sum().nlargest(10).reset_index()

    result["net_revenue"] = result["net_revenue"].round(2)

    return result.to_dict(orient="records")


# Customer Analysis API

@router.get("/api/customers")
def customers():

    orders = df.groupby(
        "customer_id"
    )["invoice"].nunique()

    one_time = int((orders == 1).sum())
    repeat = int((orders > 1).sum())

    return {
        "total_customers": len(orders),
        "one_time": one_time,
        "repeat": repeat,
        "repeat_percentage": round(
            repeat / len(orders) * 100, 2
        ),
        "one_time_percentage": round(
            one_time / len(orders) * 100, 2
        )
    }


# Average Order Value API

@router.get("/api/average-order")
def average_order():

    result = df.groupby(
        df["invoice_date"].dt.strftime("%Y-%m")
    ).agg(
        revenue=("revenue", "sum"),
        orders=("invoice", "nunique")
    ).reset_index()

    result["average_order"] = (
        result["revenue"] / result["orders"]
    ).round(2)

    result = result.rename(
        columns={"invoice_date": "month"}
    )

    return result[
        ["month", "average_order"]
    ].to_dict(orient="records")


# Transactions API

from fastapi import Query


@router.get("/api/transactions")
def transactions(
    search: str = "",
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100)
):

    data = df

    if search:

        data = data[
            data["description"].str.contains(
                search, case=False, na=False, regex=False
            ) |
            data["invoice"].str.contains(
                search, case=False, na=False, regex=False
            ) |
            data["stock_code"].str.contains(
                search, case=False, na=False, regex=False
            )
        ]

    start = (page - 1) * limit
    end = start + limit

    result = data.iloc[start:end].copy()

    result["invoice_date"] = result[
        "invoice_date"
    ].dt.strftime("%Y-%m-%d %H:%M:%S")

    result = result.astype(object).where(
        result.notna(), None
    )

    return {
        "total_records": len(data),
        "page": page,
        "limit": limit,
        "transactions": result.to_dict(orient="records")
    }
@router.get("/api/filters")
def get_filters():

    countries = sorted(
        df["country"].dropna().unique().tolist()
    )

    return {
        "countries": countries,
        "min_date": str(df["invoice_date"].min().date()),
        "max_date": str(df["invoice_date"].max().date())
    }


@router.get("/api/dashboard")
def filtered_dashboard(
    start_date: date | None = None,
    end_date: date | None = None,
    country: str | None = None,
    stock_code: str | None = None
):

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date"
        )

    data = df

    if start_date:
        data = data[
            data["invoice_date"] >= pd.Timestamp(start_date)
        ]

    if end_date:
        data = data[
            data["invoice_date"] <
            pd.Timestamp(end_date) + pd.Timedelta(days=1)
        ]

    if country:
        data = data[data["country"] == country]

    if stock_code:
        data = data[data["stock_code"] == stock_code]

    revenue = float(data["revenue"].sum())
    orders = int(data["invoice"].nunique())
    customers = int(data["customer_id"].nunique())
    products = int(data["stock_code"].nunique())
    quantity = int(data["quantity"].sum())

    average_order = revenue / orders if orders else 0

    monthly = data.groupby(
        data["invoice_date"].dt.strftime("%Y-%m")
    ).agg(
        revenue=("revenue", "sum"),
        orders=("invoice", "nunique")
    ).reset_index()

    monthly.columns = ["month", "revenue", "orders"]

    monthly["revenue"] = monthly["revenue"].round(2)

    return {
        "total_revenue": round(revenue, 2),
        "total_orders": orders,
        "total_customers": customers,
        "total_products": products,
        "total_quantity": quantity,
        "average_order_value": round(average_order, 2),
        "monthly_data": monthly.to_dict(orient="records")
    }