from io import BytesIO

from PIL import Image

from app.deps import require_owner
from app.middleware import OPEN_PATHS
from app.utils.images import MAX_GIFT_IMAGE_BYTES
from tests.account.helpers import headers, image_bytes
from tests.privacy.test_structure import OWNER_PREFIXES, dependency_callables, effective_routes


def upload(client, account: dict | None, data: bytes, content_type: str = "image/png"):
    auth = headers(account) if account else {}
    return client.post("/api/owner/images", content=data, headers={**auth, "Content-Type": content_type})


def transparent_corner_png() -> bytes:
    image = Image.new("RGBA", (2000, 1000), (200, 30, 30, 255))
    image.putpixel((0, 0), (0, 0, 0, 0))
    image.paste((0, 0, 0, 0), (0, 0, 40, 40))
    output = BytesIO()
    image.save(output, format="PNG")
    return output.getvalue()


def test_png_is_downscaled_to_webp_with_alpha_kept(client, owner) -> None:
    response = upload(client, owner, transparent_corner_png())
    assert response.status_code == 201, response.text
    body = response.json()
    assert set(body) == {"id", "url", "width", "height"}
    assert body["url"] == f"/api/images/{body['id']}"
    assert (body["width"], body["height"]) == (1024, 512)
    served = client.get(body["url"])
    with Image.open(BytesIO(served.content)) as image:
        assert image.format == "WEBP"
        assert image.mode == "RGBA"
        assert image.size == (1024, 512)
        corner, centre = image.getpixel((2, 2)), image.getpixel((600, 300))
        assert isinstance(corner, tuple) and corner[3] == 0
        assert isinstance(centre, tuple) and centre[3] == 255


def test_webp_is_accepted_and_small_images_keep_their_size(client, owner) -> None:
    response = upload(client, owner, image_bytes(300, 200, "WEBP"), "image/webp")
    assert response.status_code == 201, response.text
    assert (response.json()["width"], response.json()["height"]) == (300, 200)


def test_wrong_type_oversized_and_garbage_are_refused(client, owner) -> None:
    jpeg = upload(client, owner, image_bytes(50, 50, "JPEG"), "image/jpeg")
    assert jpeg.status_code == 415
    assert "WebP ou PNG" in jpeg.json()["detail"]
    assert upload(client, owner, b"<svg/>", "image/svg+xml").status_code == 415
    heavy = upload(client, owner, b"\x89PNG" + b"\0" * MAX_GIFT_IMAGE_BYTES)
    assert heavy.status_code == 413
    assert "3 Mo" in heavy.json()["detail"]
    assert upload(client, owner, b"<html></html>").status_code == 422


def test_upload_is_owner_only(client, owner, visitor) -> None:
    assert upload(client, visitor, image_bytes(32, 32)).status_code == 403
    assert upload(client, None, image_bytes(32, 32)).status_code == 401


def test_served_image_is_public_and_immutable(client, owner) -> None:
    url = upload(client, owner, image_bytes(64, 64)).json()["url"]
    served = client.get(url)
    assert served.status_code == 200
    assert served.headers["content-type"] == "image/webp"
    assert served.headers["cache-control"] == "public, max-age=31536000, immutable"
    assert served.headers["x-content-type-options"] == "nosniff"
    assert client.get("/api/images/00000000-0000-0000-0000-000000000000").status_code == 404


def test_image_route_is_public_but_still_behind_the_proxy_gate() -> None:
    routes = [r for r in effective_routes() if r.path.startswith("/api/images")]
    assert routes
    for route in routes:
        assert not route.path.startswith(OWNER_PREFIXES)
        assert require_owner not in dependency_callables(route.dependant)
    assert not any(path.startswith("/api/images") for path in OPEN_PATHS)
