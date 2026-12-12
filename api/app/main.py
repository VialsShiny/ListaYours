import asyncio
import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from starlette.concurrency import run_in_threadpool

from app.config import get_settings
from app.db.session import SessionLocal
from app.middleware import csrf_guard, proxy_gate, security_headers
from app.purge_deleted_accounts import purge_deleted_accounts
from app.routers import (
    account,
    auth,
    images,
    owner_categories,
    owner_gifts,
    owner_wishlist,
    public,
    reservations,
    scrape,
)
from app.services import exchange_rates
from app.services.errors import ServiceError
from app.services.image_service import purge_orphan_images

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")

settings = get_settings()
logger = logging.getLogger(__name__)
PURGE_INTERVAL_SECONDS = 24 * 60 * 60


def _purge_expired_rows() -> None:
    try:
        with SessionLocal() as db:
            purge_deleted_accounts(db)
    except SQLAlchemyError:
        logger.exception("Account purge skipped")
    try:
        with SessionLocal() as db:
            purge_orphan_images(db)
    except SQLAlchemyError:
        logger.exception("Image purge skipped")


def _warm_up_rates() -> None:
    """Load the ECB rates once at start so gifts saved during an outage get their EUR amounts."""
    with SessionLocal() as db:
        exchange_rates.current_rates(db)


async def _purge_daily() -> None:
    while True:
        await asyncio.sleep(PURGE_INTERVAL_SECONDS)
        await run_in_threadpool(_purge_expired_rows)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Single replica, no cron: purge at start-up, then once a day while the process lives."""
    await run_in_threadpool(_purge_expired_rows)
    if settings.environment != "test":
        await run_in_threadpool(_warm_up_rates)
    task = asyncio.create_task(_purge_daily())
    try:
        yield
    finally:
        task.cancel()


def docs_options(production: bool) -> dict[str, str | None]:
    """Interactive docs and the OpenAPI schema are served in development only."""
    if production:
        return {"docs_url": None, "redoc_url": None, "openapi_url": None}
    return {"docs_url": "/docs", "redoc_url": "/redoc", "openapi_url": "/openapi.json"}


docs = docs_options(settings.is_production)
app = FastAPI(
    title="ListaYours API",
    version="2.0.0",
    docs_url=docs["docs_url"],
    redoc_url=docs["redoc_url"],
    openapi_url=docs["openapi_url"],
    lifespan=lifespan,
)

app.middleware("http")(csrf_guard(settings))
app.middleware("http")(proxy_gate(settings))
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["content-type", "authorization"],
)
app.middleware("http")(security_headers)


@app.exception_handler(ServiceError)
async def service_error_handler(_request: Request, error: ServiceError) -> JSONResponse:
    return JSONResponse(status_code=error.status_code, content={"detail": error.message})


for router in (
    auth.router,
    account.router,
    scrape.router,
    owner_wishlist.router,
    owner_categories.router,
    owner_gifts.router,
    images.owner_router,
    images.public_router,
    public.router,
    reservations.router,
):
    app.include_router(router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
