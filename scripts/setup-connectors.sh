#!/bin/bash

# Kafka Connect가 준비될 때까지 대기
echo "Waiting for Kafka Connect to be ready..."
while ! curl -s http://localhost:8083/connectors > /dev/null 2>&1; do
    sleep 5
    echo "Waiting for Kafka Connect..."
done

echo "Kafka Connect is ready!"

# 기존 커넥터 삭제 (있는 경우)
echo "Removing existing connectors if any..."
curl -X DELETE http://localhost:8083/connectors/loan-postgres-connector 2>/dev/null || true
curl -X DELETE http://localhost:8083/connectors/loan-outbox-connector 2>/dev/null || true

sleep 2

# PostgreSQL CDC Connector 등록
echo "Registering PostgreSQL CDC Connector..."
curl -X POST http://localhost:8083/connectors \
  -H "Content-Type: application/json" \
  -d @docker/connectors/postgres-connector.json

echo ""
sleep 2

# Outbox Connector 등록
echo "Registering Outbox Connector..."
curl -X POST http://localhost:8083/connectors \
  -H "Content-Type: application/json" \
  -d @docker/connectors/outbox-connector.json

echo ""
sleep 2

# 등록된 커넥터 확인
echo ""
echo "=== Registered Connectors ==="
curl -s http://localhost:8083/connectors | jq .

echo ""
echo "=== Connector Status ==="
curl -s http://localhost:8083/connectors/loan-postgres-connector/status | jq .
curl -s http://localhost:8083/connectors/loan-outbox-connector/status | jq .

echo ""
echo "Setup completed!"

