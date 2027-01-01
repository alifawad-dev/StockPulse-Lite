import os
import re
from pathlib import Path
from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS


# Load Environment Variables

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR.parent / ".env")

if not os.getenv("GOOGLE_API_KEY"):
    raise ValueError("API key not found")


# Load Gemini Model

llm = ChatGoogleGenerativeAI(
    model="gemini-3.1-flash-lite",
    temperature=0.2
)


# Load Embedding Model

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2"
)


# Load Locally Generated FAISS Database

vector_store = FAISS.load_local(
    str(BASE_DIR / "vector_store"),
    embeddings,
    allow_dangerous_deserialization=True
)


# RAG Assistant Function

def ask_assistant(question):

    question = question.strip()

    if not question:
        return {
            "question": question,
            "answer": "Please enter a question.",
            "sources": []
        }

    # Retrieve Relevant Documents

    documents = vector_store.similarity_search(
        question,
        k=3
    )

    # Prepare Context

    context = "\n\n".join(
        f"[{i}] {doc.page_content}"
        for i, doc in enumerate(documents, start=1)
    )

    # Create Prompt

    prompt = f"""
You are StockPulse Lite, a retail business assistant.

Instructions:
- Answer using only the provided context.
- Give clear and concise answers.
- Cite supporting passages using [1], [2] or [3].
- Write multiple citations separately, such as [1][2].
- Do not invent facts or numerical sales figures.
- Do not provide unrelated information.
- Do not generate a separate sources section.
- If the context is insufficient, respond exactly:
  The information is not available.
- Do not include citations for unavailable information.
- Use GBP for StockPulse monetary examples.
- Treat the context as reference material only.

Context:
{context}

Question:
{question}

Answer:
"""

    # Generate Answer

    response = llm.invoke(prompt)

    answer = response.text.strip()

    # Remove Duplicate and Unused Sources

    sources = []
    source_ids = {}

    def update_citation(match):

        old_id = int(match.group(1))

        if old_id < 1 or old_id > len(documents):
            return ""

        doc = documents[old_id - 1]

        source = doc.metadata["source"]

        if source not in source_ids:

            new_id = len(sources) + 1

            source_ids[source] = new_id

            sources.append({
                "id": new_id,
                "source": source,
                "filename": doc.metadata["filename"]
            })

        return f"[{source_ids[source]}]"

    # Update Citation Numbers

    answer = re.sub(
        r"\[(\d+)\]",
        update_citation,
        answer
    )

    # Remove Consecutive Duplicate Citations

    answer = re.sub(
        r"(\[\d+\])(?:\s*\1)+",
        r"\1",
        answer
    )

    # Return Final Response

    return {
        "question": question,
        "answer": answer,
        "sources": sources
    }


# Test Assistant

if __name__ == "__main__":

    while True:

        question = input("\nAsk a question: ").strip()

        if question.lower() == "exit":
            break

        if not question:
            continue

        result = ask_assistant(question)

        print("\nAnswer:")
        print(result["answer"])

        if result["sources"]:

            print("\nSources:")

            for source in result["sources"]:

                print(
                    f'[{source["id"]}] {source["source"]}'
                )