#!/bin/bash


env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-users-control-dev-scr -n baks-dev --from-env-file apps/users-control/.env --dry-run=client -o yaml > .helm/apps/users-control/templates/secret.yaml
fi