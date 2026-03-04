#!/bin/bash
tag=$TAG_NAME

if [[ $tag =~ ^aut-.* ]]; then
    echo "APP_NAME=auth" >> $GITHUB_ENV
    if [[ $tag =~ ^aut-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^com-.* ]]; then
    echo "APP_NAME=communication" >> $GITHUB_ENV
    if [[ $tag =~ ^com-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^gam-.* ]]; then
    echo "APP_NAME=games" >> $GITHUB_ENV
    if [[ $tag =~ ^gam-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^his-.* ]]; then
    echo "APP_NAME=history" >> $GITHUB_ENV
    if [[ $tag =~ ^his-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^lan-.* ]]; then
    echo "APP_NAME=languages" >> $GITHUB_ENV
    if [[ $tag =~ ^lan-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^mai-.* ]]; then
    echo "APP_NAME=mailer" >> $GITHUB_ENV
    if [[ $tag =~ ^mai-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^new-.* ]]; then
    echo "APP_NAME=news" >> $GITHUB_ENV
    if [[ $tag =~ ^new-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^ntf-.* ]]; then
    echo "APP_NAME=notifications" >> $GITHUB_ENV
    if [[ $tag =~ ^ntf-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^prf-.* ]]; then
    echo "APP_NAME=profile" >> $GITHUB_ENV
    if [[ $tag =~ ^prf-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^pmt-.* ]]; then
    echo "APP_NAME=promotion" >> $GITHUB_ENV
    if [[ $tag =~ ^pmt-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^rtg-.* ]]; then
    echo "APP_NAME=rating" >> $GITHUB_ENV
    if [[ $tag =~ ^rtg-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^rss-.* ]]; then
    echo "APP_NAME=redis_system_sub" >> $GITHUB_ENV
    if [[ $tag =~ ^rss-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^rpg-.* ]]; then
    echo "APP_NAME=report_guard" >> $GITHUB_ENV
    if [[ $tag =~ ^rpg-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^soc-.* ]]; then
    echo "APP_NAME=social" >> $GITHUB_ENV
    if [[ $tag =~ ^soc-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi


if [[ $tag =~ ^stg-.* ]]; then
    echo "APP_NAME=storage" >> $GITHUB_ENV
    if [[ $tag =~ ^stg-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^tms-.* ]]; then
    echo "APP_NAME=teams" >> $GITHUB_ENV
    if [[ $tag =~ ^tms-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^trt-.* ]]; then
    echo "APP_NAME=tournament" >> $GITHUB_ENV
    if [[ $tag =~ ^trt-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^trg-.* ]]; then
    echo "APP_NAME=tournamentGames" >> $GITHUB_ENV
    if [[ $tag =~ ^trg-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi

if [[ $tag =~ ^usc-.* ]]; then
    echo "APP_NAME=users-control" >> $GITHUB_ENV
    if [[ $tag =~ ^usc-0.* ]]; then
        echo "DEPLOY_ENV=dev" >> $GITHUB_ENV
    else
        echo "DEPLOY_ENV=prod" >> $GITHUB_ENV
    fi
    exit 0
fi



echo "Passed invalid tag name!"
exit 1