from fastapi import APIRouter
from pydantic import BaseModel, Field

from rag.assistant import ask_assistant

from backend.analytics import (
    get_kpis,
    top_products,
    countries,
    customers
)

router = APIRouter()


class ChatInput(BaseModel):
    question: str = Field(min_length=1, max_length=500)


def analytics_response(question, answer, source):

    return {
        "question": question,
        "answer": answer,
        "sources": [
            {
                "id": 1,
                "source": source
            }
        ]
    }


@router.post("/api/chat")
def chat(data: ChatInput):

    question = data.question.strip()
    q = question.lower().rstrip("?.!")


    # Total Revenue

    if q in [
        "what is my total revenue",
        "what is the total revenue",
        "what is total revenue in the dataset",
        "show total revenue"
    ]:

        result = get_kpis()

        answer = (
            f"Total gross revenue is "
            f"£{result['total_revenue']:,.2f}. [1]"
        )

        return analytics_response(
            question, answer, "/api/kpis"
        )


    # Total Orders

    if q in [
        "how many orders do i have",
        "what is the total number of orders",
        "show total orders"
    ]:

        result = get_kpis()

        answer = (
            f"Total unique orders are "
            f"{result['total_orders']:,}. [1]"
        )

        return analytics_response(
            question, answer, "/api/kpis"
        )


    # Total Customers

    if q in [
        "how many customers do i have",
        "what is the total number of customers",
        "show total customers"
    ]:

        result = get_kpis()

        answer = (
            f"There are "
            f"{result['total_customers']:,} "
            f"identified customers. [1]"
        )

        return analytics_response(
            question, answer, "/api/kpis"
        )


    # Average Order Value

    if q in [
        "what is my average order value",
        "show average order value",
        "what is my aov"
    ]:

        result = get_kpis()

        answer = (
            f"Your average order value is "
            f"£{result['average_order_value']:,.2f}. [1]"
        )

        return analytics_response(
            question, answer, "/api/kpis"
        )


    # Highest Revenue Product

    if q in [
        "which product generated the highest revenue",
        "what is my best selling product by revenue",
        "show top product"
    ]:

        product = top_products()[0]

        answer = (
            f"The highest net revenue generating product "
            f"is {product['description']} with "
            f"£{product['net_revenue']:,.2f}. [1]"
        )

        return analytics_response(
            question, answer, "/api/top-products"
        )


    # Highest Revenue Country

    if q in [
        "which country generated the highest revenue",
        "which country has the most sales",
        "show top country"
    ]:

        country = countries()[0]

        answer = (
            f"{country['country']} generated the highest "
            f"net product revenue of "
            f"£{country['net_revenue']:,.2f}. [1]"
        )

        return analytics_response(
            question, answer, "/api/countries"
        )


    # Repeat Customers

    if q in [
        "how many repeat customers do i have",
        "show repeat customers",
        "how many repeat customers are there"
    ]:

        result = customers()

        answer = (
            f"There are {result['repeat']:,} repeat "
            f"customers, representing "
            f"{result['repeat_percentage']}% "
            f"of identified customers. [1]"
        )

        return analytics_response(
            question, answer, "/api/customers"
        )


    # Knowledge-Based RAG

    return ask_assistant(question)