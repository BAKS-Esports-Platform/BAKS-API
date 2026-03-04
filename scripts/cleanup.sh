#!/bin/bash

# Function to list all Docker images
list_images() {
    echo "Listing all Docker images:"
    docker images
}

# Function to remove all dangling images
remove_dangling_images() {
    # Find and delete images with "<none>" as their name
    dangling_images=$(docker images -f "dangling=true" -q)

    if [ -n "$dangling_images" ]; then
        echo "Removing dangling images..."
        docker rmi $dangling_images
        echo "Dangling images removed successfully."
    else
        echo "No dangling images to remove."
    fi
}

# Main script execution
echo "Docker Image Management Script"
echo "-----------------------------"

# List all Docker images
list_images

# Remove all dangling images (those with "<none>" as name)
remove_dangling_images

# List images again after cleanup
echo "Updated list of Docker images:"
docker images
