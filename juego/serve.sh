#!/usr/bin/env bash
# Serví la mesa por http (hace falta para teñir el pelo en canvas).
cd "$(dirname "$0")"
echo "Mesa en http://127.0.0.1:8765/"
exec python3 -m http.server 8765 --bind 127.0.0.1
