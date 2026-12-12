import uuid

from pydantic import BaseModel


class ImageOut(BaseModel):
    id: uuid.UUID
    url: str
    width: int
    height: int
