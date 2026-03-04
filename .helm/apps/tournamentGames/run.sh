#!/bin/bash


env=${1:-"dev"}

if [[ $env != "prod" ]]; then
kubectl create secret generic baks-tournament-games-dev-scr -n baks-dev --from-env-file apps/tournamentGames/.env --dry-run=client -o yaml > .helm/apps/tournamentGames/templates/secret.yaml
fi