#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-history-dev-scr -n baks-dev --from-env-file apps/history/.env --dry-run=client -o yaml > .helm/apps/history/templates/secret.yaml
fi