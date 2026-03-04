#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-profile-dev-scr -n baks-dev --from-env-file apps/profile/.env --dry-run=client -o yaml > .helm/apps/profile/templates/secret.yaml
fi