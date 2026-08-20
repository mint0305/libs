from typing import Any

import httpx


class HttpClient:
    def __init__(self, base_url: str = "", **kwargs: Any):
        self._client = httpx.Client(base_url=base_url, **kwargs)

    def get(self, url: str, **kwargs: Any) -> httpx.Response:
        return self._client.get(url, **kwargs)

    def post(self, url: str, **kwargs: Any) -> httpx.Response:
        return self._client.post(url, **kwargs)

    def put(self, url: str, **kwargs: Any) -> httpx.Response:
        return self._client.put(url, **kwargs)

    def delete(self, url: str, **kwargs: Any) -> httpx.Response:
        return self._client.delete(url, **kwargs)

    def get_json(self, url: str, **kwargs: Any) -> Any:
        resp = self._client.get(url, **kwargs)
        resp.raise_for_status()
        return resp.json()

    def post_json(self, url: str, json: Any = None, **kwargs: Any) -> Any:
        resp = self._client.post(url, json=json, **kwargs)
        resp.raise_for_status()
        return resp.json()

    def close(self) -> None:
        self._client.close()
