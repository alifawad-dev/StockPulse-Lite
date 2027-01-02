# StockPulse Lite

**PUCIT · Data Science Semester Project**

| | |
|---|---|
| Roll number | BSDSF25A022 |
| Submitted to | Dr. Nadeem Majjed |
| Institution | PUCIT |

[Open the live dashboard](https://stockpulse-pucit.duckdns.org/) · [Check API health](https://stockpulse-pucit.duckdns.org/api/health)

StockPulse Lite helps a retailer explore historical sales, estimate monthly product revenue and ask questions about retail performance. It uses the Online Retail II dataset and reports revenue in British pounds (GBP).

## Try the dashboard

1. Open **Sales** and sort the revenue column to find the strongest month.
2. Select a row to inspect its orders, average order value, share of revenue and change from the previous month.
3. Apply a country or product filter to see how the results change.
4. Open **AI Assistant** and compare the answers to “What is my average order value?” and “How is average order value calculated?” The first uses sales records. The second draws on the retail knowledge base.

**Data coverage** runs from December 2009 through December 2011. The last month is incomplete, so a drop in December 2011 can reflect missing days.

## Features and implementation

| Area | How it works |
|---|---|
| Sales Explorer | React, Vite and Recharts display monthly trends, sortable results and filtered totals. |
| Retail analytics | FastAPI and pandas aggregate product, customer, country and transaction data. |
| Revenue forecast | A scikit-learn Random Forest estimates monthly revenue for a product using the target month and year, three lagged revenue values and the previous quantity sold. |
| AI assistant | Gemini routes sales questions to analytics functions. For retail concepts, the assistant retrieves relevant passages from a FAISS index using MiniLM embeddings and returns answers with sources. |

## Run locally

The commands below use PowerShell, Python 3.12 and Node.js 24. Run them from the repository root unless a step changes directories.

### 1. Install Python dependencies

~~~powershell
git clone https://github.com/alifawad-dev/StockPulse-Lite.git
cd StockPulse-Lite
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install torch==2.16.0 --index-url https://download.pytorch.org/whl/cpu
python -m pip install -r backend/requirements.txt
python -m pip install jupyterlab matplotlib seaborn
New-Item -ItemType Directory -Force -Path data/raw, data/processed
~~~

### 2. Prepare the dataset

**The CSV files are excluded from Git.** Obtain the Online Retail II dataset in CSV format and save it as `data/raw/online_retail_II.csv`. The cleaning notebook expects this header.

~~~csv
Invoice,StockCode,Description,Quantity,InvoiceDate,Price,Customer ID,Country
~~~

Start Jupyter with `python -m jupyterlab`. Open the notebooks in the order below and run all cells using the project environment.

| Notebook | Output |
|---|---|
| [01 · Data cleaning](notebooks/01_data_cleaning.ipynb) | `data/processed/cleaned_retail.csv` |
| [02 · Exploratory data analysis](notebooks/02_eda.ipynb) | `data/processed/net_products.csv` and retail analysis |
| [03 · Machine learning](notebooks/03_machine_learning.ipynb) | Optional retraining. The repository already includes the fitted model and feature list in `models/`. |

The API loads both processed CSV files at startup. If you already have them, place them in `data/processed/` and skip the notebooks.

### 3. Configure the AI assistant

For chat, create a local `.env` file in the repository root with your own Gemini API key. Keep this file out of version control.

~~~dotenv
GOOGLE_API_KEY=your_gemini_api_key
~~~

Run `python rag/build_index.py` to download the embedding model and build the local index in `rag/vector_store/`. The dashboard and revenue forecast can run without the AI setup.

### 4. Start the API and frontend

In the activated Python environment, run the API.

~~~powershell
python -m uvicorn backend.main:app --reload --port 8000
~~~

In a second terminal, start the frontend from the repository root.

~~~powershell
cd frontend
npm ci
npm run dev
~~~

Open [StockPulse Lite](http://localhost:5173) and [FastAPI interactive documentation](http://127.0.0.1:8000/docs). Use `localhost:5173` for the frontend to match the API's allowed origin.

## API reference

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check service availability |
| GET | `/api/filters` | Fetch available dates and countries |
| GET | `/api/dashboard` | Fetch KPIs and monthly sales |
| GET | `/api/products`, `/api/customers`, `/api/countries` | Explore retail segments |
| GET | `/api/transactions` | Browse sales records |
| POST | `/api/predict` | Estimate product revenue in GBP |
| POST | `/api/chat` | Ask a sales or retail knowledge question |

## Production build

The deployed frontend uses the same HTTPS origin as the API. To reproduce that build, run these commands inside `frontend/`.

~~~powershell
$env:VITE_API_URL = "/api"
npm run build
~~~

Serve `frontend/dist/` through Nginx, forward `/api/` to FastAPI and route other application paths to `index.html` for React Router.
