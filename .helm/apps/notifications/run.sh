#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-notifications-dev-scr -n baks-dev --from-env-file apps/notifications/.env --dry-run=client -o yaml > .helm/apps/notifications/templates/secret.yaml
fi