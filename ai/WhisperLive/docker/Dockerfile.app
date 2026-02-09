FROM python:3.11-slim-bookworm

WORKDIR /app

RUN apt-get -o Acquire::Retries=3 update \
    && apt-get -o Acquire::Retries=3 install -y --no-install-recommends espeak-ng libsndfile1 git build-essential \
    && apt-get -o Acquire::Retries=3 install -y --no-install-recommends ffmpeg sox --fix-missing \
    && rm -rf /var/lib/apt/lists/*

COPY requirements/app_server.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY . /app

ENV PYTHONUNBUFFERED=1

CMD ["python", "app_server.py"]
