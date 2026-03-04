#!/bin/bash
env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-languages-dev-scr -n baks-dev --from-env-file apps/languages/.env --dry-run=client -o yaml > .helm/apps/languages/templates/secret.yaml
fi