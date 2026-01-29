import argparse
import asyncio
import mimetypes
from pathlib import Path

import websockets
from websockets.exceptions import ConnectionClosed


BASE_DIR = Path(__file__).resolve().parent


def guess_mime(path: Path) -> str:
    mime, _ = mimetypes.guess_type(str(path))
    return mime or "application/octet-stream"


async def relay(src, dst):
    try:
        async for message in src:
            await dst.send(message)
    except ConnectionClosed:
        pass
    except Exception:
        pass


def make_process_request(static_dir: Path, index_file: str):
    def process_request(path, request_headers):
        upgrade = request_headers.get("Upgrade", "")
        if upgrade.lower() == "websocket":
            return None

        request_path = path.split("?", 1)[0]
        if request_path in ("/", f"/{index_file}"):
            file_path = static_dir / index_file
        else:
            file_path = static_dir / request_path.lstrip("/")

        if not file_path.is_file():
            body = b"Not found"
            headers = [
                ("Content-Type", "text/plain; charset=utf-8"),
                ("Content-Length", str(len(body))),
            ]
            return 404, headers, body

        body = file_path.read_bytes()
        headers = [
            ("Content-Type", guess_mime(file_path)),
            ("Content-Length", str(len(body))),
        ]
        return 200, headers, body

    return process_request


def make_ws_handler(target_url: str):
    async def handler(client_ws):
        try:
            async with websockets.connect(target_url, max_size=None) as upstream_ws:
                task_a = asyncio.create_task(relay(client_ws, upstream_ws))
                task_b = asyncio.create_task(relay(upstream_ws, client_ws))
                done, pending = await asyncio.wait(
                    {task_a, task_b},
                    return_when=asyncio.FIRST_COMPLETED,
                )
                for task in pending:
                    task.cancel()
        except Exception:
            await client_ws.close()

    return handler


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument("--target", type=str, default="ws://localhost:9090")
    parser.add_argument("--static-dir", type=str, default=str(BASE_DIR))
    parser.add_argument("--index", type=str, default="browser_client.html")
    args = parser.parse_args()

    static_dir = Path(args.static_dir).resolve()
    process_request = make_process_request(static_dir, args.index)
    ws_handler = make_ws_handler(args.target)

    async with websockets.serve(
        ws_handler,
        host="0.0.0.0",
        port=args.port,
        process_request=process_request,
        max_size=None,
    ):
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
