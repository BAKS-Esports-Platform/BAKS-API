#!/bin/bash

env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-report-guard-dev-scr -n baks-dev --from-env-file apps/report_guard/.env --dry-run=client -o yaml > .helm/apps/report_guard/templates/secret.yaml
fi