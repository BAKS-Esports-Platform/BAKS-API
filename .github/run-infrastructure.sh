#!/bin/bash

tag=$TAG_NAME
if [[ $tag =~ ^ipa-.* ]]; then
    echo "APP_NAME=imgproxy_app" >> $GITHUB_ENV
    if [[ $tag =~ ^ipa-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^ipg-.* ]]; then
    echo "APP_NAME=imgproxy_gateway" >> $GITHUB_ENV
    if [[ $tag =~ ^ipg-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^pgs-.* ]]; then
    echo "APP_NAME=postgres" >> $GITHUB_ENV
    if [[ $tag =~ ^pgs-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^rmq-.* ]]; then
    echo "APP_NAME=rabbitmq" >> $GITHUB_ENV
    if [[ $tag =~ ^rmq-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^red-.* ]]; then
    echo "APP_NAME=redis" >> $GITHUB_ENV
    if [[ $tag =~ ^red-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^rvp-.* ]]; then
    echo "APP_NAME=reverse_proxy" >> $GITHUB_ENV
    if [[ $tag =~ ^rvp-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^snq-.* ]]; then
    echo "APP_NAME=sonarqube" >> $GITHUB_ENV
    if [[ $tag =~ ^snq-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


echo "Passed invalid tag name!"
exit 1