#!/bin/bash
ns=baks-dev
env=${1:-"dev"}
if [[ $env == "prod" ]]; then
    ns=baks-prod
fi
kubectl create configmap  reverse-proxy-cfg -n $ns --from-file nginx/nginx.conf -n $ns --dry-run=client -o yaml > .helm/infrastructure/reverse_proxy/templates/reverse-conf.yaml

