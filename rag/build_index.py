from pathlib import Path

from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS


BASE_DIR = Path(__file__).resolve().parent

DOCS_PATH = BASE_DIR / "documents"
INDEX_PATH = BASE_DIR / "vector_store"

DOCS_PATH.mkdir(exist_ok=True)
INDEX_PATH.mkdir(exist_ok=True)


# Knowledge Base

knowledge = {

    "inventory_management.txt": {
        "source": "https://business.gov.au/products-and-services/inventory-management/manage-your-inventory",

        "text": """
Inventory Management

Inventory management involves tracking products,
monitoring stock levels and managing replenishment.

Businesses should maintain accurate stock records
and organize inventory into meaningful categories.

A reorder point determines when additional inventory
should be purchased.

Monitoring product sales and available inventory
helps businesses identify potential shortages.

Slow-moving products should be reviewed regularly
to reduce unnecessary inventory holding costs.

Retail businesses can use historical sales patterns
to support inventory planning decisions.
"""
    },

    "pricing_strategy.txt": {
        "source": "https://business.gov.au/products-and-services/choose-a-pricing-strategy",

        "text": """
Retail Pricing Strategy

Pricing decisions should consider product costs,
customer demand, business objectives and competitors.

Cost-based pricing involves calculating the cost
of supplying a product and adding a markup.

Competitive pricing considers prices offered
by competing businesses.

Value-based pricing considers the perceived value
of a product to customers.

Discounts and promotional offers should be evaluated
against their impact on profit margins.

Businesses should review pricing strategies
when costs or market conditions change.
"""
    },

    "retail_kpis.txt": {
        "source": "StockPulse Lite - EDA Notebook, Sections 1 to 10",

        "text": """
Retail Key Performance Indicators

Gross revenue represents the total value of positive
sales transactions before deducting returns.

Revenue is calculated by multiplying product quantity
by unit price.

Net product revenue accounts for recorded returns
and cancellations while excluding administrative entries.

Average Order Value (AOV) measures average customer
spending per order.

AOV = Total Gross Revenue / Number of Unique Orders.

Total orders are calculated using unique invoice numbers.

Revenue growth measures the percentage change in
revenue between comparable periods.

Revenue Growth = (New Revenue - Old Revenue)
divided by Old Revenue multiplied by 100.

A high sales quantity does not necessarily indicate
high revenue because product prices differ.
"""
    },

    "customer_retention.txt": {
        "source": "StockPulse Lite - Customer Purchase Behavior Analysis",

        "text": """
Customer Purchase Behavior

A repeat customer is an identified customer who
placed more than one order during the observed period.

A one-time customer placed exactly one order
during the observed period.

Repeat Customer Percentage =
Repeat Customers divided by Total Identified Customers
multiplied by 100.

Customer records without identification are excluded
from customer-specific calculations.

Businesses may experiment with loyalty programs,
personalized promotions, improved customer service
and relevant product recommendations.

Repeat purchase percentage describes observed
purchase behavior and does not directly measure
long-term customer retention.
"""
    },

    "data_dictionary.txt": {
        "source": "StockPulse Lite - Online Retail II Data Dictionary",

        "text": """
Online Retail II Dataset

The dataset contains historical transactions
from a UK-based online retail business.

Invoice:
A transaction identifier. Invoices beginning with C
indicate cancellations.

StockCode:
A unique product identifier.

Description:
The name or description of a product.

Quantity:
The number of units in a transaction.
Negative quantities may represent returns
or stock adjustments.

InvoiceDate:
The date and time of the transaction.

Price:
The unit price of a product in British pounds.

Customer ID:
An identifier used to distinguish customers.

Country:
The country associated with the customer.

Revenue:
A calculated field equal to quantity multiplied
by unit price.

The dataset covers December 2009 to December 2011.
December 2011 contains incomplete monthly records.
"""
    }
}


# Create and Load Documents

documents = []

for filename, item in knowledge.items():

    file_path = DOCS_PATH / filename

    file_path.write_text(
        item["text"].strip(),
        encoding="utf-8"
    )

    document = Document(
        page_content=file_path.read_text(encoding="utf-8"),
        metadata={
            "source": item["source"],
            "filename": filename
        }
    )

    documents.append(document)

print("Total Documents:", len(documents))


# Document Chunking

splitter = RecursiveCharacterTextSplitter(
    chunk_size=400,
    chunk_overlap=60
)

chunks = splitter.split_documents(documents)

print("Total Chunks:", len(chunks))


# Generate Embeddings

print("Loading embedding model...")

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


# Create FAISS Vector Database

vector_store = FAISS.from_documents(
    chunks,
    embeddings
)


# Save Vector Database

vector_store.save_local(str(INDEX_PATH))

print("FAISS index created successfully!")


# Test Retrieval

question = "What is average order value?"

results = vector_store.similarity_search(
    question,
    k=2
)

print("\nQuestion:", question)

for result in results:

    print("\nSource:", result.metadata["source"])
    print("Content:", result.page_content)