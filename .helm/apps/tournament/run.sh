#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-tournament-dev-scr -n baks-dev --from-env-file apps/tournament/.env --dry-run=client -o yaml > .helm/apps/tournament/templates/secret.yaml
fi