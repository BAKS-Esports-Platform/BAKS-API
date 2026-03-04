#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-redis-system-sub-dev-scr -n baks-dev --from-env-file apps/redis_system_sub/.env --dry-run=client -o yaml > .helm/apps/redis_system_sub/templates/secret.yaml
fi