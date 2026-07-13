from __future__ import annotations

from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


DEFAULT_BGL_URL = "https://raw.githubusercontent.com/logpai/loghub/master/BGL/BGL_2k.log"


def ensure_bgl_2k(local_path: str | Path | None = None, download_url: str | None = None) -> Path:
    """Download BGL_2k.log from GitHub if it is not already available locally."""
    destination = Path(local_path) if local_path is not None else Path(__file__).resolve().parent / "BGL_2k.log"
    destination.parent.mkdir(parents=True, exist_ok=True)

    if destination.exists() and destination.is_file():
        return destination

    url = download_url or DEFAULT_BGL_URL
    request = Request(url, headers={"User-Agent": "Mozilla/5.0"})

    try:
        with urlopen(request, timeout=60) as response:
            payload = response.read()
    except (HTTPError, URLError, TimeoutError) as exc:
        raise RuntimeError(f"Unable to download BGL log file from {url}: {exc}") from exc

    destination.write_bytes(payload)
    return destination


def download_bgl_2k(local_path: str | Path | None = None, download_url: str | None = None) -> Path:
    """Compatibility wrapper for downloading the development BGL dataset."""
    return ensure_bgl_2k(local_path=local_path, download_url=download_url)
