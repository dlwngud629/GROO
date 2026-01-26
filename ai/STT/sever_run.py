from whisper_live.server import TranscriptionServer

if __name__ == "__main__":
    server = TranscriptionServer()
    # 포트 9090에서 서버 실행
    server.run("0.0.0.0", port=9090, backend="faster_whisper")