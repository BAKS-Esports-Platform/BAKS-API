#!/bin/bash


ns=baks-dev
env=${1:-"dev"}
if [[ $env == "prod" ]]; then
    ns=baks-prod
fi
echo "Creating imgproxy-gateway-ng-cfg... "
kubectl create configmap  imgproxy-gateway-ng-cfg --from-file proxy/nginx/nginx.conf --namespace $ns --dry-run=client -o yaml | tee .helm/infrastructure/imgproxy_gateway/templates/ng-conf.yaml | cat
echo "Creating imgproxy-gateway-cfg... "
kubectl create configmap  imgproxy-gateway-cfg --from-file proxy/imgproxy.conf --namespace $ns --dry-run=client -o yaml | tee .helm/infrastructure/imgproxy_gateway/templates/imgproxy-conf.yaml | cat
