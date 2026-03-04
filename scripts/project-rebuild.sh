#!/bin/bash

# Define colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Arrays to track successful and failed services
success_services=()
failed_services=()

# Containers to be treated as base services
base_services=("postgres" "redis" "rabbitmq")

# Exclude services based on command-line arguments
excluded_services=()
skip_base_stop=false

# Parse command-line arguments
for arg in "$@"; do
    if [[ $arg == "-a" ]]; then
        skip_base_stop=true
    else
        excluded_services+=("${arg#-}")
    fi
done

# Function to display loading animation
show_loading() {
    spin='-\|/'
    while kill -0 $1 2>/dev/null; do
        for i in {0..3}; do
            echo -ne "${CYAN}\r${spin:$i:1} $2...${NC}"
            sleep 0.1
        done
    done
}

# Function to attempt starting a service with retries
build_and_start_service() {
    service_name=$1
    max_retries=3
    retries=0

    until [ $retries -ge $max_retries ]; do
        echo -e "${YELLOW}➡ Starting $service_name (Attempt $((retries+1)))...${NC}"
        docker compose up -d --build $service_name &>/dev/null &
        show_loading $! $service_name
        wait $!

        if docker compose ps $service_name | grep "Up" > /dev/null 2>&1; then
            echo -e "${GREEN}✔ $service_name started successfully.${NC}"
            success_services+=($service_name)
            return 0
        fi

        echo -e "${RED}✘ Service $service_name failed to start. Retrying...${NC}"
        ((retries++))
    done

    echo -e "${RED}✘ Error: Service $service_name failed to start after $max_retries attempts.${NC}"
    docker compose logs $service_name
    failed_services+=($service_name)
}

# Stop non-base containers except excluded ones
echo -e "${BLUE}Stopping all non-base containers except excluded services...${NC}"

for service in $(docker compose ps --services); do
    if [[ " ${base_services[@]} " =~ " ${service} " ]] || [[ " ${excluded_services[@]} " =~ " ${service} " ]]; then
        continue
    fi
    docker compose stop $service
    docker compose rm -f $service
    echo -e "${GREEN}✔ $service stopped and removed successfully.${NC}"
done

# Stop base services only after other services have been stopped, if not excluded or -a specified
if [[ "$skip_base_stop" == false ]]; then
    echo -e "${BLUE}Stopping base containers after all others...${NC}"
    for service in "${base_services[@]}"; do
        if [[ ! " ${excluded_services[@]} " =~ " ${service} " ]]; then
            docker compose stop $service
            docker compose rm -f $service
            echo -e "${GREEN}✔ $service (base) stopped and removed successfully.${NC}"
        else
            echo -e "${YELLOW}Skipping stop for base service $service as it is excluded.${NC}"
        fi
    done
else
    echo -e "${YELLOW}Skipping stop for base services as -a was specified.${NC}"
fi

# Ensure base services (Postgres, Redis, RabbitMQ) are running if not excluded
echo -e "${BLUE}Ensuring base services (Postgres, Redis, RabbitMQ) are running if not excluded...${NC}"
for service in "${base_services[@]}"; do
    if [[ ! " ${excluded_services[@]} " =~ " ${service} " ]]; then
        if ! docker compose ps $service | grep "Up" > /dev/null 2>&1; then
            echo -e "${YELLOW}Starting base service $service as it is not running.${NC}"
            build_and_start_service $service
            if [[ " ${failed_services[@]} " =~ " ${service} " ]]; then
                echo -e "${RED}✘ Critical error: Base service $service failed to start. Exiting script.${NC}"
                exit 1
            fi
        fi
    fi
done

# Start remaining services sequentially except excluded ones
services=(
  "auth"
  "users-control"
  "notifications"
  "news"
  "social"
  "storage"
  "languages"
  "tournament"
  "promotion"
  "teams"
  "profile"
  "communication"
  "redis_system_sub"
  "games"
  "rating"
  "mailer"
  "report_guard"
  "tournament_games"
  "history"
)

for service in "${services[@]}"; do
    if [[ ! " ${excluded_services[@]} " =~ " ${service} " ]]; then
        build_and_start_service $service
    else
        echo -e "${YELLOW}Skipping $service as it is excluded.${NC}"
    fi
done

# Start nginx only if all services are running successfully
if [[ ${#failed_services[@]} -eq 0 ]]; then
    echo -e "${CYAN}Starting nginx as all services are up...${NC}"
    build_and_start_service "nginx"
else
    echo -e "${RED}✘ Not all services started successfully. nginx will not start.${NC}"
fi

# Restart proxy services from the ../proxy folder and check their status
echo -e "${BLUE}Restarting proxy services...${NC}"
cd ../proxy
docker compose down
docker compose up -d --build

# Check the status of proxy services specifically within the proxy directory
if docker compose ps | grep "imgproxy_gateway" | grep "Up" > /dev/null 2>&1; then
    echo -e "${GREEN}✔ imgproxy_gateway started successfully.${NC}"
    success_services+=("imgproxy_gateway")
else
    echo -e "${RED}✘ imgproxy_gateway failed to start.${NC}"
    failed_services+=("imgproxy_gateway")
fi

if docker compose ps | grep "imgproxy_app" | grep "Up" > /dev/null 2>&1; then
    echo -e "${GREEN}✔ imgproxy_app started successfully.${NC}"
    success_services+=("imgproxy_app")
else
    echo -e "${RED}✘ imgproxy_app failed to start.${NC}"
    failed_services+=("imgproxy_app")
fi

# Final summary of services
echo -e "\n${CYAN}--- Final Service Status Summary ---${NC}"
if [ ${#success_services[@]} -gt 0 ]; then
    echo -e "${GREEN}✔ Successfully started services:${NC}"
    for service in "${success_services[@]}"; do
        echo -e "${GREEN}  ✔ $service started successfully${NC}"
    done
fi

if [ ${#failed_services[@]} -gt 0 ]; then
    echo -e "${RED}✘ Failed to start services:${NC}"
    for service in "${failed_services[@]}"; do
        echo -e "${RED}  ✘ $service failed to start${NC}"
    done
fi
