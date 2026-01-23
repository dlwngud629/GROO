from whisper_live.client import TranscriptionClient

if __name__ == "__main__":
    # 서버 주소와 포트 설정 (로컬 테스트이므로 localhost)
    # 모델은 속도를 위해 'small'이나 'tiny'를 추천합니다.
    client = TranscriptionClient(
        "localhost", 
        port=9090, 
        lang="ko", 
        model="small", 
        use_vad=True
    )
    client()