#!/bin/bash


ns=baks-dev
env=${1:-"dev"}


if [[ $env != "prod" ]]; then
kubectl create secret generic baks-auth-dev-scr -n $ns --from-env-file apps/auth/.env --dry-run=client -o yaml > .helm/apps/auth/templates/secret.yaml
fi
