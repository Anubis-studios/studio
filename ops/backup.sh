#!/bin/bash
pg_dump $POSTGRES_URL > backups/pg.sql
mongodump --uri=$MONGO_URL --out backups/mongo