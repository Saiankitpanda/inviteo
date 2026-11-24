#!/usr/bin/env bash
export PATH="/home/developer/development/invitee/node-dist/bin:/home/developer/development/invitee/java-dist/21.0.13.1+2.0.LTS/bin:$PATH"
export JAVA_HOME="/home/developer/development/invitee/java-dist/21.0.13.1+2.0.LTS"
npx firebase emulators:start --only auth,firestore,storage --project demo-inviteo
