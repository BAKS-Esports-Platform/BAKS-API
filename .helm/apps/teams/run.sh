#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-teams-dev-scr -n baks-dev --from-env-file apps/teams/.env --dry-run=client -o yaml > .helm/apps/teams/templates/secret.yaml
fi