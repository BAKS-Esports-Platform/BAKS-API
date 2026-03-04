#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-games-dev-scr -n baks-dev --from-env-file apps/games/.env --dry-run=client -o yaml > .helm/apps/games/templates/secret.yaml
fi