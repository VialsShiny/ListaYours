import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from starlette.concurrency import run_in_threadpool

from app.deps import DbSession, OwnerUser
from app.limits import account_rate_limit
from app.routers.account import read_bounded_body
from app.schemas.image import ImageOut
from app.services.image_service import read_image, store_image
from app.utils.images import AVATAR_MEDIA_TYPE, GIFT_IMAGE_TOO_HEAVY, MAX_GIFT_IMAGE_BYTES

ACCEPTED_TYPES = frozenset({"image/webp", "image/png"})
WRONG_TYPE = "Seules les images WebP ou PNG sont acceptées."
PUBLIC_HEADERS = {
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
}

owner_router = APIRouter(prefix="/api/owner/images", tags=["owner"])
public_router = APIRouter(prefix="/api/images", tags=["public"])


@owner_router.post(
    "",
    response_model=ImageOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(account_rate_limit)],
)
async def upload_image(request: Request, owner: OwnerUser, db: DbSession) -> ImageOut:
    content_type = request.headers.get("content-type", "").split(";")[0].strip().lower()
    if content_type not in ACCEPTED_TYPES:
        raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, WRONG_TYPE)
    data = await read_bounded_body(request, MAX_GIFT_IMAGE_BYTES, GIFT_IMAGE_TOO_HEAVY)
    return await run_in_threadpool(store_image, db, owner, data)


@public_router.get("/{image_id}", response_class=Response)
def serve_image(image_id: uuid.UUID, db: DbSession) -> Response:
    return Response(content=read_image(db, image_id), media_type=AVATAR_MEDIA_TYPE, headers=PUBLIC_HEADERS)
