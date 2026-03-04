#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-news-dev-scr -n baks-dev --from-env-file apps/news/.env --dry-run=client -o yaml > .helm/apps/news/templates/secret.yaml
fi