#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-mailer-dev-scr -n baks-dev --from-env-file apps/mailer/.env --dry-run=client -o yaml > .helm/apps/mailer/templates/secret.yaml
fi