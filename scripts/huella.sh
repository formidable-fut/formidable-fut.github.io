#!/usr/bin/env bash
# Huella del código de la web (src/ y data.json), esté o no en un commit.
cd "$(dirname "$0")/.." && find src data.json -type f ! -path '*__pycache__*' -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1
