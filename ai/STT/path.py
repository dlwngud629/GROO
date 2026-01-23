import nvidia.cublas.lib as cublas
import nvidia.cudnn.lib as cudnn
import os

print("--- 아래 경로들을 복사해두세요 ---")
print("cublas 경로:", os.path.dirname(cublas.__file__))
print("cudnn 경로:", os.path.dirname(cudnn.__file__))