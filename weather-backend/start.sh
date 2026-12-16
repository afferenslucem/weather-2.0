#!/bin/bash
set -e

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

node node_modules/typeorm/cli.js migration:run -d dist/database/data-source.js
node dist/database/import-cities.js
exec node dist/main.js
