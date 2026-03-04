#!/bin/bash


env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-communication-dev-scr -n baks-dev --from-env-file apps/communication/.env --dry-run=client -o yaml > .helm/apps/communication/templates/secret.yaml
fi