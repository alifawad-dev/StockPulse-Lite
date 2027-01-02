import pandas as pd

from pathlib import Path
from datetime import date
from functools import lru_cache

from fastapi import APIRouter, HTTPException, Query


router = APIRouter()


# ==========================================
# 1. DATASET PATHS
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_PATH = (
    BASE_DIR / "data" / "processed" / "cleaned_retail.csv"
)

NET_PATH = (
    BASE_DIR / "data" / "processed" / "net_products.csv"
)


# ==========================================
# 2. LOAD OPTIMIZED SALES DATASET
# ==========================================

df = pd.read_csv(
    DATA_PATH,

    usecols=[
        "invoice",
        "stock_code",
        "description",
        "quantity",
        "invoice_date",
        "price",
        "customer_id",
        "country",
        "revenue"
    ],

    parse_dates=["invoice_date"],

    dtype={
        "invoice": "category",
        "stock_code": "str",
        "description": "category",
        "quantity": "int32",
        "price": "float64",
        "customer_id": "Int32",
        "country": "category",
        "revenue": "float64"
    }
)


# ==========================================
# 3. LOAD OPTIMIZED NET PRODUCT DATASET
# ==========================================

net_df = pd.read_csv(
    NET_PATH,

    usecols=[
        "stock_code",
        "description",
        "invoice_date",
        "quantity",
        "net_revenue",
        "country"
    ],

    parse_dates=["invoice_date"],

    dtype={
        "stock_code": "str",
        "description": "category",
        "quantity": "int32",
        "net_revenue": "float64",
        "country": "category"
    }
)


# ==========================================
# 4. PRODUCT NAME MAPPING
# ==========================================

product_names = (
    df.groupby(
        ["stock_code", "description"],
        observed=True
    )
    .size()
    .reset_index(name="frequency")
    .sort_values(
        ["frequency", "description"],
        ascending=[False, True]
    )
    .drop_duplicates("stock_code")
    .set_index("stock_code")["description"]
    .astype("str")
)


# ==========================================
# 5. DATASET MEMORY REPORT
# ==========================================

sales_memory = df.memory_usage(
    deep=True
).sum() / (1024 ** 2)

net_memory = net_df.memory_usage(
    deep=True
).sum() / (1024 ** 2)

print("\n========== DATASET MEMORY REPORT ==========")

print(
    "Sales Dataset:",
    round(sales_memory, 2),
    "MB"
)

print(
    "Net Product Dataset:",
    round(net_memory, 2),
    "MB"
)

print(
    "Total Dataset Memory:",
    round(sales_memory + net_memory, 2),
    "MB"
)

print(
    "Sales Records:",
    f"{len(df):,}"
)

print(
    "Net Product Records:",
    f"{len(net_df):,}"
)

print("===========================================\n")


# ==========================================
# 6. REUSABLE KPI FUNCTION
# ==========================================

def calculate_kpis(data):

    revenue = float(data["revenue"].sum())

    orders = int(data["invoice"].nunique())

    customers = int(data["customer_id"].nunique())

    products = int(data["stock_code"].nunique())

    quantity = int(data["quantity"].sum())

    average_order = revenue / orders if orders else 0

    return {
        "total_revenue": round(revenue, 2),
        "total_orders": orders,
        "total_customers": customers,
        "total_products": products,
        "total_quantity": quantity,
        "average_order_value": round(average_order, 2)
    }


# ==========================================
# 7. REUSABLE MONTHLY ANALYSIS
# ==========================================

def calculate_monthly(data):

    result = data.groupby(
        data["invoice_date"].dt.to_period("M")
    ).agg(
        revenue=("revenue", "sum"),
        orders=("invoice", "nunique")
    ).reset_index()

    result.columns = [
        "month",
        "revenue",
        "orders"
    ]

    result["month"] = result["month"].astype(str)

    return result


@lru_cache(maxsize=1)
def get_monthly_summary():

    return calculate_monthly(df)


# ==========================================
# 8. REUSABLE DATA FILTER FUNCTION
# ==========================================

def apply_filters(
    data,
    start_date=None,
    end_date=None,
    country=None,
    stock_code=None
):

    if start_date and end_date and start_date > end_date:

        raise HTTPException(
            status_code=400,
            detail="Start date cannot be after end date."
        )

    if not any([
        start_date,
        end_date,
        country,
        stock_code
    ]):

        return data

    mask = pd.Series(True, index=data.index)

    if start_date:

        mask &= (
            data["invoice_date"] >=
            pd.Timestamp(start_date)
        )

    if end_date:

        mask &= (
            data["invoice_date"] <
            pd.Timestamp(end_date) + pd.Timedelta(days=1)
        )

    if country:

        mask &= (
            data["country"].str.lower()
            == country.strip().lower()
        )

    if stock_code:

        mask &= (
            data["stock_code"].str.upper()
            == stock_code.strip().upper()
        )

    return data.loc[mask]


# ==========================================
# 9. KPI API
# ==========================================

@router.get("/api/kpis")
@lru_cache(maxsize=1)
def get_kpis():

    return calculate_kpis(df)


# ==========================================
# 10. MONTHLY REVENUE API
# ==========================================

@router.get("/api/monthly-revenue")
@lru_cache(maxsize=1)
def monthly_revenue():

    result = get_monthly_summary()[
        ["month", "revenue"]
    ].copy()

    result["revenue"] = result["revenue"].round(2)

    return result.to_dict(orient="records")


# ==========================================
# 11. MONTHLY ORDERS API
# ==========================================

@router.get("/api/monthly-orders")
@lru_cache(maxsize=1)
def monthly_orders():

    result = get_monthly_summary()[
        ["month", "orders"]
    ]

    return result.to_dict(orient="records")


# ==========================================
# 12. TOP PRODUCTS API
# ==========================================

@router.get("/api/top-products")
@lru_cache(maxsize=1)
def top_products():

    result = (
        net_df.groupby(
            "stock_code",
            observed=True
        )["net_revenue"]
        .sum()
        .nlargest(10)
        .reset_index()
    )

    result["description"] = (
        result["stock_code"]
        .map(product_names)
        .fillna("Unknown Product")
    )

    result["net_revenue"] = result[
        "net_revenue"
    ].round(2)

    return result.to_dict(orient="records")


# ==========================================
# 13. SLOW MOVING PRODUCTS API
# ==========================================

@router.get("/api/low-products")
@lru_cache(maxsize=1)
def low_products():

    sales = net_df.loc[
        (
            net_df["invoice_date"] >=
            pd.Timestamp("2011-01-01")
        )
        &
        (
            net_df["invoice_date"] <
            pd.Timestamp("2011-12-01")
        ),

        ["stock_code", "invoice_date", "quantity"]

    ].copy()

    sales["month"] = sales["invoice_date"].dt.month

    positive = sales[sales["quantity"] > 0]

    active_months = positive.groupby(
        "stock_code",
        observed=True
    )["month"].nunique()

    quantity = sales.groupby(
        "stock_code",
        observed=True
    )["quantity"].sum()

    eligible = quantity[
        (
            active_months.reindex(
                quantity.index,
                fill_value=0
            ) >= 6
        )
        &
        (quantity > 0)
    ]

    result = eligible.nsmallest(10).reset_index()

    result["description"] = (
        result["stock_code"]
        .map(product_names)
        .fillna("Unknown Product")
    )

    result["active_months"] = (
        result["stock_code"].map(active_months)
    )

    return result.to_dict(orient="records")


# ==========================================
# 14. COUNTRY REVENUE API
# ==========================================

@router.get("/api/countries")
@lru_cache(maxsize=1)
def countries():

    result = (
        net_df.groupby(
            "country",
            observed=True
        )["net_revenue"]
        .sum()
        .nlargest(10)
        .reset_index()
    )

    result["net_revenue"] = result[
        "net_revenue"
    ].round(2)

    return result.to_dict(orient="records")


# ==========================================
# 15. CUSTOMER ANALYSIS API
# ==========================================

@router.get("/api/customers")
@lru_cache(maxsize=1)
def customers():

    orders = df.groupby(
        "customer_id",
        observed=True
    )["invoice"].nunique()

    total = len(orders)

    one_time = int((orders == 1).sum())

    repeat = int((orders > 1).sum())

    repeat_percentage = (
        repeat / total * 100 if total else 0
    )

    one_time_percentage = (
        one_time / total * 100 if total else 0
    )

    return {
        "total_customers": total,
        "one_time": one_time,
        "repeat": repeat,
        "repeat_percentage": round(
            repeat_percentage, 2
        ),
        "one_time_percentage": round(
            one_time_percentage, 2
        )
    }


# ==========================================
# 16. AVERAGE ORDER VALUE API
# ==========================================

@router.get("/api/average-order")
@lru_cache(maxsize=1)
def average_order():

    result = get_monthly_summary().copy()

    result["average_order"] = (
        result["revenue"] /
        result["orders"].replace(0, float("nan"))
    ).fillna(0).round(2)

    return result[
        ["month", "average_order"]
    ].to_dict(orient="records")


# ==========================================
# 17. TRANSACTIONS API
# ==========================================

@router.get("/api/transactions")
def transactions(

    search: str = Query("", max_length=150),

    page: int = Query(1, ge=1),

    limit: int = Query(20, ge=1, le=100)

):

    data = df

    search = search.strip()

    if search:

        mask = (

            data["description"].str.contains(
                search,
                case=False,
                na=False,
                regex=False
            )

            |

            data["invoice"].str.contains(
                search,
                case=False,
                na=False,
                regex=False
            )

            |

            data["stock_code"].str.contains(
                search,
                case=False,
                na=False,
                regex=False
            )

        )

        matching_index = data.index[mask]

        total_records = len(matching_index)

        start = (page - 1) * limit

        end = start + limit

        result = data.loc[
            matching_index[start:end]
        ].copy()

    else:

        total_records = len(data)

        start = (page - 1) * limit

        end = start + limit

        result = data.iloc[start:end].copy()

    result["invoice_date"] = result[
        "invoice_date"
    ].dt.strftime("%Y-%m-%d %H:%M:%S")

    result = result.astype(object).where(
        result.notna(),
        None
    )

    return {
        "total_records": total_records,
        "page": page,
        "limit": limit,
        "total_pages": (
            total_records + limit - 1
        ) // limit,
        "transactions": result.to_dict(
            orient="records"
        )
    }


# ==========================================
# 18. AVAILABLE FILTERS API
# ==========================================

@router.get("/api/filters")
@lru_cache(maxsize=1)
def get_filters():

    country_list = sorted(
        df["country"].dropna().unique().tolist()
    )

    return {
        "countries": country_list,
        "min_date": str(
            df["invoice_date"].min().date()
        ),
        "max_date": str(
            df["invoice_date"].max().date()
        )
    }


# ==========================================
# 19. INTERACTIVE DASHBOARD API
# ==========================================

@router.get("/api/dashboard")
def filtered_dashboard(

    start_date: date | None = None,

    end_date: date | None = None,

    country: str | None = None,

    stock_code: str | None = None

):

    # Use cached results when no filters are applied

    if not any([
        start_date,
        end_date,
        country,
        stock_code
    ]):

        kpis = get_kpis()

        monthly = get_monthly_summary().copy()

    else:

        data = apply_filters(
            df,
            start_date,
            end_date,
            country,
            stock_code
        )

        kpis = calculate_kpis(data)

        monthly = calculate_monthly(data)

    monthly["revenue"] = monthly[
        "revenue"
    ].round(2)

    return {
        **kpis,
        "monthly_data": monthly.to_dict(
            orient="records"
        )
    }
# ==========================================
# 20. COMPLETE PRODUCT CATALOG
# ==========================================

@lru_cache(maxsize=1)
def get_product_catalog():

    products = net_df.groupby(
        "stock_code",
        observed=True
    ).agg(
        net_revenue=("net_revenue", "sum"),
        quantity=("quantity", "sum")
    ).reset_index()

    products["description"] = (
        products["stock_code"]
        .map(product_names)
        .fillna("Unknown Product")
    )

    products["net_revenue"] = (
        products["net_revenue"].round(2)
    )

    return products


@router.get("/api/products")
def all_products(

    search: str = Query("", max_length=150),

    page: int = Query(1, ge=1),

    limit: int = Query(20, ge=1, le=100),

    sort_by: str = "net_revenue",

    order: str = "desc"

):

    products = get_product_catalog()

    search = search.strip()

    if search:

        products = products[
            products["description"].str.contains(
                search,
                case=False,
                na=False,
                regex=False
            )
            |
            products["stock_code"].str.contains(
                search,
                case=False,
                na=False,
                regex=False
            )
        ]

    allowed_columns = [
        "stock_code",
        "description",
        "net_revenue",
        "quantity"
    ]

    if sort_by not in allowed_columns:

        raise HTTPException(
            status_code=400,
            detail="Invalid sorting column."
        )

    if order not in ["asc", "desc"]:

        raise HTTPException(
            status_code=400,
            detail="Invalid sorting order."
        )

    products = products.sort_values(
        by=sort_by,
        ascending=(order == "asc"),
        kind="stable"
    )

    total = len(products)

    start = (page - 1) * limit
    end = start + limit

    result = products.iloc[start:end]

    return {
        "total_products": total,
        "page": page,
        "limit": limit,
        "total_pages": (total + limit - 1) // limit,
        "products": result.to_dict(orient="records")
    }