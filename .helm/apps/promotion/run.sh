#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-promotion-dev-scr -n baks-dev --from-env-file apps/promotion/.env --dry-run=client -o yaml > .helm/apps/promotion/templates/secret.yaml
fi