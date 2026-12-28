#!/bin/bash

# Abort on errors.
set -eo pipefail

# Abort on unset variables.
set -u

echo 'eval "$(mise activate bash --shims)"' >>~/.bash_profile
echo 'eval "$(mise activate bash)"' >>~/.bashrc

mise trust .
mise install

mise exec -- bun install

sudo apt-get update
sudo apt-get install -y xsel

if [[ -f ".devcontainer/post_create.local.sh" ]]; then
	source ".devcontainer/post_create.local.sh"
fi
