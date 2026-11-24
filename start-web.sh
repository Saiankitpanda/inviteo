#!/usr/bin/env bash
export PATH="/home/developer/development/invitee/node-dist/bin:$PATH"
export NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
export FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
export GCLOUD_PROJECT=demo-inviteo
cd apps/web && npx next dev -p 3000
