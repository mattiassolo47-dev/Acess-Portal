from fastapi import FastAPI
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.auth import router as auth_router
from app.api.data import router as data_router
from app.api.users import router as users_router
from app.config import settings
from app.middleware.rate_limit import RateLimitMiddleware


def create_app() -> FastAPI:
    application = FastAPI(title="RBAC Portal", version="1.0.0")

    # Rate limiter first, then CORS wraps it so 429 gets CORS headers
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.add_middleware(RateLimitMiddleware)

    application.include_router(auth_router)
    application.include_router(data_router)
    application.include_router(users_router)

    @application.exception_handler(RequestValidationError)
    async def handle_validation_error(_request, exc: RequestValidationError):
        detail = exc.errors()[0]["msg"] if exc.errors() else "Invalid request"
        return JSONResponse(status_code=400, content={"detail": detail})

    @application.get("/health")
    async def health():
        return {"status": "ok"}

    return application


app = create_app()
