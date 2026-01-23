import os
import sys

# --- [강력 추천] NVIDIA DLL 경로 수동 수정 섹션 ---
def setup_nvidia_paths():
    # 1. 현재 파이썬 실행 환경의 site-packages 경로 계산
    base_path = os.path.join(sys.prefix, "Lib", "site-packages", "nvidia")
    
    paths_to_add = [
        os.path.join(base_path, "cublas", "lib"),
        os.path.join(base_path, "cudnn", "lib")
    ]
    
    added = False
    for path in paths_to_add:
        if os.path.exists(path):
            os.environ['PATH'] = path + ';' + os.environ.get('PATH', '')
            if hasattr(os, 'add_dll_directory'):
                os.add_dll_directory(path)
            print(f"경로 로드 성공: {path}")
            added = True
    
    if not added:
        print("경고: NVIDIA 라이브러리 폴더를 찾을 수 없습니다. 경로를 직접 확인해야 합니다.")

setup_nvidia_paths()
# -----------------------------------------------

import yt_dlp
from faster_whisper import WhisperModel, BatchedInferencePipeline

# ... (이후 기존 코드와 동일)

def format_timestamp(seconds):
    """초 단위 시간을 시:분:초 형식으로 변환"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"

def download_youtube_audio(url, output_filename):
    """유튜브에서 최상의 음질로 오디오 추출"""
    print(f"유튜브 오디오 다운로드 중: {url}")
    ydl_opts = {
        'format': 'm4a/bestaudio/best',
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'm4a',
        }],
        'outtmpl': output_filename,  # 확장자 제외 이름만 전달
        'quiet': True,
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        ydl.download([url])
    return f"{output_filename}.m4a"

def transcribe_audio(audio_path, output_path, model):
    """음성 파일을 텍스트로 변환하여 저장"""
    print(f"텍스트 변환 시작: {audio_path}")
    
    # BatchedInferencePipeline의 transcribe 사용
    segments, info = model.transcribe(
        audio_path,
        batch_size=16,          # 배치 사이즈 (GPU 메모리에 따라 조절 가능)
        language="ko",
        vad_filter=True,
        word_timestamps=True,
        initial_prompt="This is a computer science lecture with Korean and English mixed"
    )
    
    with open(output_path, "w", encoding="utf-8") as f:
        for segment in segments:
            timestamp = f"[{format_timestamp(segment.start)} --> {format_timestamp(segment.end)}] "
            f.write(timestamp + segment.text + "\n")
            # 진행 상황 확인용 출력
            print(f"{timestamp} {segment.text}")

def main():
    # 1. 설정
    youtube_url = "https://www.youtube.com/shorts/06frjeSOPaw"  # 여기에 유튜브 주소 입력
    file_name = "youtube_test"  # 저장될 파일 이름 (확장자 제외)
    
    # 2. 유튜브 오디오 다운로드
    input_path = download_youtube_audio(youtube_url, file_name)
    output_path = f"{file_name}.txt"
    
    # 3. Whisper 모델 초기화 (GPU 환경: cuda)
    print("모델 로딩 중...")
    model = WhisperModel(
        "medium",           # tiny, base, small, medium, large-v3 중 선택
        device="cuda",      # CPU 사용 시 "cpu"
        compute_type="float16" # CPU 사용 시 "int8" 권장
    )
    batched_model = BatchedInferencePipeline(model=model)
    
    # 4. 변환 실행
    try:
        transcribe_audio(input_path, output_path, batched_model)
        print(f"\n성공! 결과가 {output_path}에 저장되었습니다.")
    finally:
        # 5. 임시 오디오 파일 삭제 (원치 않으면 주석 처리)
        if os.path.exists(input_path):
            os.remove(input_path)
            print("임시 오디오 파일이 삭제되었습니다.")

if __name__ == "__main__":
    main()