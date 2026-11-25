#!/usr/bin/env bash
export PATH="/home/developer/development/invitee/node-dist/bin:$PATH"
# Client emulator flag is decided by apps/web/.env.local (false = real project).
# Server-side data layer keeps its emulator hosts until FIREBASE_USE_EMULATOR=false.
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
export FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
export GCLOUD_PROJECT=demo-inviteo
cd apps/web && npx next dev -p 3000
