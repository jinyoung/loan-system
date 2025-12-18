#!/bin/bash

echo "=== Starting Loan System Infrastructure ==="

# Docker Compose 실행
echo "Starting Docker containers..."
docker-compose up -d

# 모든 서비스가 정상 실행될 때까지 대기
echo ""
echo "Waiting for all services to be healthy..."

# PostgreSQL 대기
echo "Waiting for PostgreSQL..."
until docker exec loan-postgres pg_isready -U postgres > /dev/null 2>&1; do
    sleep 2
done
echo "PostgreSQL is ready!"

# Kafka 대기
echo "Waiting for Kafka..."
until docker exec loan-kafka kafka-broker-api-versions --bootstrap-server localhost:9092 > /dev/null 2>&1; do
    sleep 2
done
echo "Kafka is ready!"

# Kafka Connect 대기
echo "Waiting for Kafka Connect..."
until curl -s http://localhost:8083/connectors > /dev/null 2>&1; do
    sleep 5
done
echo "Kafka Connect is ready!"

echo ""
echo "=== All services are running! ==="
echo ""
echo "Services:"
echo "  - PostgreSQL:     localhost:5432"
echo "  - Kafka:          localhost:9092"
echo "  - Kafka Connect:  localhost:8083"
echo "  - Kafka UI:       http://localhost:8090"
echo ""
echo "Run './scripts/setup-connectors.sh' to register Debezium connectors"

