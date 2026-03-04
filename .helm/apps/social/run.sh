#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-social-dev-scr -n baks-dev --from-env-file apps/social/.env --dry-run=client -o yaml > .helm/apps/social/templates/secret.yaml
fi