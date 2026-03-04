#!/bin/bash


env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-storage-dev-scr -n baks-dev --from-env-file apps/storage/.env --dry-run=client -o yaml > .helm/apps/storage/templates/secret.yaml
fi