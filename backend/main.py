from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, users, inventory, requisitions

app = FastAPI(
    title="Store Inventory Requisition API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(inventory.router)
app.include_router(requisitions.router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
