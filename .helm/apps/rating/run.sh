#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-rating-dev-scr -n baks-dev --from-env-file apps/rating/.env --dry-run=client -o yaml > .helm/apps/rating/templates/secret.yaml
fi