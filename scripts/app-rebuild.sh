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

# Always stop nginx before starting any services
echo -e "${BLUE}Stopping nginx service if running...${NC}"
docker compose stop nginx &>/dev/null

# Collect services to start from command-line arguments
services_to_start=()
for arg in "$@"; do
    services_to_start+=("${arg#-}")
done

# Function to display loading animation
show_loading() {
    spin='-\|/'
    while kill -0 $1 2>/dev/null; do
        for i in {0..3}; do
            echo -ne "${CYAN}\r${spin:$i:1} Starting $2...${NC}"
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

# Start only the specified services
echo -e "${BLUE}Starting specified services: ${services_to_start[@]}${NC}"
for service in "${services_to_start[@]}"; do
    build_and_start_service "$service"
done

# Always rebuild and start nginx regardless of the specified services' status
echo -e "${CYAN}Rebuilding and starting nginx...${NC}"
build_and_start_service "nginx"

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