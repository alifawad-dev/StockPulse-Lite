import logging
from functools import lru_cache
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, ValidationError

from rag.assistant import ask_assistant, get_llm
from backend.analytics import df, net_df, product_names


router = APIRouter()

logger = logging.getLogger(__name__)


# User Input

class ChatInput(BaseModel):

    question: str = Field(min_length=1, max_length=500)


# Gemini Analytics Tool

class RetailAnalytics(BaseModel):
    """Select a retail analytics operation for the user's question."""

    action: Literal[
        "total_revenue",
        "total_orders",
        "total_customers",
        "average_order_value",
        "repeat_customers",
        "top_products",
        "top_quantity",
        "top_countries",
        "highest_month",
        "lowest_month",
        "highest_revenue",
        "compare_countries",
        "knowledge",
        "clarify"
    ]

    country: str = Field(
        default="",
        description="Country name in English or empty"
    )

    second_country: str = Field(
        default="",
        description="Second country for comparison"
    )

    year: int = Field(
        default=0,
        description="Calendar year or 0 if unspecified"
    )

    month: int = Field(
        default=0,
        ge=0,
        le=12,
        description="Month number from 1 to 12 or 0"
    )

    limit: int = Field(
        default=1,
        ge=1,
        le=20,
        description="Number of ranked results requested"
    )


# Connect Gemini with Analytics Tool

@lru_cache(maxsize=1)
def get_ai_router():
    """Bind the analytics tool on first use and reuse it for later requests."""
    return get_llm().bind_tools([RetailAnalytics])


# Standard API Response

def make_response(question, answer, source=None):

    sources = []

    if source:

        sources.append({
            "id": 1,
            "source": source
        })

        answer += " [1]"

    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }


# Dataset Filters

def filter_data(data, year=0, month=0, country=""):

    result = data

    if year:

        result = result[
            result["invoice_date"].dt.year == year
        ]

    if month:

        result = result[
            result["invoice_date"].dt.month == month
        ]

    if country:

        result = result[
            result["country"].str.strip().str.lower()
            == country.strip().lower()
        ]

    return result


# Product Names

def get_product_name(code):

    return product_names.get(code, code)


# Main Chat API

@router.post("/api/chat")
def chat(data: ChatInput):

    question = data.question.strip()

    if not question:

        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )


    # AI Question Understanding

    prompt = f"""
You are an intelligent retail analytics router.

Read the user's question and call RetailAnalytics
exactly once with the appropriate parameters.

Understand English, informal English and Roman Urdu.

Rules:

1. Questions about actual business figures must
   use analytics actions.

2. Questions about definitions, advice, business
   concepts and recommendations use knowledge.

3. Do not invent sales figures.

4. Extract year, month, country and result limit
   from the question.

5. Country names must match the dataset in English.
   Use United Kingdom for UK and EIRE for Ireland.

6. Leave unspecified filters empty or zero.

7. For unsupported numerical requests use clarify.

8. If the user asks only highest revenue without
   specifying product, country or month,
   use highest_revenue.

9. Do not add filters that the user did not request.

Examples:

"highest revenue?"
action = highest_revenue

"Which product earned the most?"
action = top_products

"Top 5 products"
action = top_products, limit = 5

"Sab se zyada bikne wala product"
action = top_quantity

"Germany ki sales kitni hain"
action = total_revenue, country = Germany

"November 2011 revenue"
action = total_revenue, month = 11, year = 2011

"Compare Germany and France"
action = compare_countries,
country = Germany, second_country = France

"How many orders in 2010?"
action = total_orders, year = 2010

"What is average order value?"
action = knowledge

"What is my average order value?"
action = average_order_value

"How can I improve sales?"
action = knowledge

"Best sales month"
action = highest_month

"Lowest revenue month"
action = lowest_month

User question:
{question}
"""

    try:

        response = get_ai_router().invoke(prompt)

    except Exception:

        logger.exception("Gemini routing failed")

        raise HTTPException(
            status_code=503,
            detail="AI service is temporarily unavailable."
        )


    if len(response.tool_calls) != 1:

        return make_response(
            question,
            "Could you please rephrase your question?"
        )


    try:

        request = RetailAnalytics.model_validate(
            response.tool_calls[0]["args"]
        )

    except ValidationError:

        return make_response(
            question,
            "Please provide a valid question and filters."
        )


    action = request.action
    country = request.country
    second_country = request.second_country
    year = request.year
    month = request.month
    limit = request.limit


    # Knowledge-Based Questions

    if action == "knowledge":

        return ask_assistant(question)


    if action == "clarify":

        return make_response(
            question,
            "Please specify the revenue, product, "
            "country, customer or sales metric you need."
        )


    # Validate Year

    if year and not 2009 <= year <= 2011:

        return make_response(
            question,
            "The available dataset covers December "
            "2009 to December 2011."
        )


    # Country Comparison

    if action == "compare_countries":

        if not country or not second_country:

            return make_response(
                question,
                "Please provide two countries to compare."
            )

        first = filter_data(
            net_df, year, month, country
        )

        second = filter_data(
            net_df, year, month, second_country
        )

        if first.empty or second.empty:

            return make_response(
                question,
                "Records are unavailable for one or "
                "both selected countries."
            )

        revenue1 = first["net_revenue"].sum()
        revenue2 = second["net_revenue"].sum()

        difference = abs(revenue1 - revenue2)

        answer = (
            "**Net Revenue Comparison**\n\n"
            f"- {country}: £{revenue1:,.2f}\n"
            f"- {second_country}: £{revenue2:,.2f}\n"
            f"- Difference: £{difference:,.2f}"
        )

        return make_response(
            question,
            answer,
            "Online Retail II - Net Product Sales"
        )


    # Apply Filters

    sales = filter_data(
        df, year, month, country
    )

    products = filter_data(
        net_df, year, month, country
    )


    # Gross Sales Analytics

    if action in [
        "total_revenue",
        "total_orders",
        "total_customers",
        "average_order_value",
        "repeat_customers",
        "highest_month",
        "lowest_month"
    ] and sales.empty:

        return make_response(
            question,
            "No sales records found for the selected filters."
        )


    # Total Revenue

    if action == "total_revenue":

        revenue = sales["revenue"].sum()

        answer = (
            f"Total gross revenue is "
            f"**£{revenue:,.2f}**."
        )


    # Total Orders

    elif action == "total_orders":

        orders = sales["invoice"].nunique()

        answer = (
            f"Total unique orders: **{orders:,}**."
        )


    # Total Customers

    elif action == "total_customers":

        customers = sales["customer_id"].nunique()

        answer = (
            f"Total identified customers: "
            f"**{customers:,}**."
        )


    # Average Order Value

    elif action == "average_order_value":

        revenue = sales["revenue"].sum()

        orders = sales["invoice"].nunique()

        average = revenue / orders if orders else 0

        answer = (
            f"Average order value is "
            f"**£{average:,.2f}**."
        )


    # Repeat Customers

    elif action == "repeat_customers":

        customer_orders = sales.groupby(
            "customer_id"
        )["invoice"].nunique()

        repeat = int((customer_orders > 1).sum())

        total = len(customer_orders)

        percentage = (
            repeat / total * 100 if total else 0
        )

        answer = (
            "**Customer Purchase Analysis**\n\n"
            f"- Identified customers: {total:,}\n"
            f"- Repeat customers: {repeat:,}\n"
            f"- Repeat percentage: {percentage:.2f}%"
        )


    # Top Products by Revenue

    elif action == "top_products":

        if products.empty:

            return make_response(
                question,
                "No matching product records found."
            )

        ranking = products.groupby(
            "stock_code"
        )["net_revenue"].sum().nlargest(limit)

        answer = (
            f"**Top {len(ranking)} Products "
            "by Net Revenue**\n\n"
        )

        for index, (code, revenue) in enumerate(
            ranking.items(), start=1
        ):

            name = get_product_name(code)

            answer += (
                f"{index}. {name} — "
                f"**£{revenue:,.2f}**\n"
            )


    # Top Products by Quantity

    elif action == "top_quantity":

        if products.empty:

            return make_response(
                question,
                "No matching product records found."
            )

        ranking = products.groupby(
            "stock_code"
        )["quantity"].sum().nlargest(limit)

        answer = (
            f"**Top {len(ranking)} Products "
            "by Net Quantity Sold**\n\n"
        )

        for index, (code, quantity) in enumerate(
            ranking.items(), start=1
        ):

            name = get_product_name(code)

            answer += (
                f"{index}. {name} — "
                f"**{quantity:,} units**\n"
            )


    # Top Countries

    elif action == "top_countries":

        if products.empty:

            return make_response(
                question,
                "No matching country records found."
            )

        ranking = products.groupby(
            "country"
        )["net_revenue"].sum().nlargest(limit)

        answer = (
            f"**Top {len(ranking)} Countries "
            "by Net Revenue**\n\n"
        )

        for index, (name, revenue) in enumerate(
            ranking.items(), start=1
        ):

            answer += (
                f"{index}. {name} — "
                f"**£{revenue:,.2f}**\n"
            )


    # Highest and Lowest Revenue Months

    elif action in ["highest_month", "lowest_month"]:

        monthly = sales.groupby(
            sales["invoice_date"].dt.to_period("M")
        )["revenue"].sum()

        if action == "highest_month":

            selected_month = monthly.idxmax()
            revenue = monthly.max()
            label = "Highest"

        else:

            selected_month = monthly.idxmin()
            revenue = monthly.min()
            label = "Lowest"

        answer = (
            f"**{label} Gross Revenue Month**\n\n"
            f"- Month: {selected_month}\n"
            f"- Revenue: £{revenue:,.2f}"
        )


    # General Highest Revenue Question

    elif action == "highest_revenue":

        if products.empty or sales.empty:

            return make_response(
                question,
                "No matching sales records found."
            )

        product_sales = products.groupby(
            "stock_code"
        )["net_revenue"].sum()

        country_sales = products.groupby(
            "country"
        )["net_revenue"].sum()

        monthly_sales = sales.groupby(
            sales["invoice_date"].dt.to_period("M")
        )["revenue"].sum()

        product_code = product_sales.idxmax()

        product_name = get_product_name(product_code)

        answer = (
            "**Highest Revenue Analysis**\n\n"

            "**Product — Net Revenue**\n\n"
            f"- {product_name}\n"
            f"- £{product_sales.max():,.2f}\n\n"

            "**Country — Net Revenue**\n\n"
            f"- {country_sales.idxmax()}\n"
            f"- £{country_sales.max():,.2f}\n\n"

            "**Month — Gross Revenue**\n\n"
            f"- {monthly_sales.idxmax()}\n"
            f"- £{monthly_sales.max():,.2f}"
        )


    else:

        return make_response(
            question,
            "Please provide more details."
        )


    # Show Applied Filters

    filters = []

    if country:
        filters.append(country)

    if year:
        filters.append(str(year))

    if month:
        filters.append(f"Month {month}")

    if filters:

        answer += (
            "\n\nApplied filters: "
            + ", ".join(filters)
        )


    # Return Final Answer

    return make_response(
        question,
        answer,
        "Online Retail II - StockPulse Analytics"
    )
