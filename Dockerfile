# 1) Compila Angular
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2) Django sirve la API y el frontend compilado
FROM python:3.12-slim
WORKDIR /app
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/ ./
COPY --from=frontend /app/dist/frontend/browser ./frontend_dist
ENV DEBUG=0 DB_PATH=/app/data/db.sqlite3
RUN mkdir data
EXPOSE 8000
CMD ["sh", "-c", "python manage.py migrate && python manage.py seed && gunicorn config.wsgi --bind 0.0.0.0:8000"]
