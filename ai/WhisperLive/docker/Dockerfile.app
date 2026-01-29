FROM python:3.11-slim

WORKDIR /app

COPY requirements/app_server.txt /app/requirements.txt
RUN pip install --no-cache-dir -r /app/requirements.txt

COPY . /app

ENV PYTHONUNBUFFERED=1

CMD ["python", "app_server.py"]
