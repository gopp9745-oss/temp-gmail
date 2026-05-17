# Script to initialize PostgreSQL database for Temp Gmail
# Run this after creating your database

Write-Host "Initializing Temp Gmail database..." -ForegroundColor Cyan

# Create database (modify connection string as needed)
# psql -U postgres -c "CREATE DATABASE tempmail;"

# Run schema
Write-Host "Running schema..." -ForegroundColor Yellow
Get-Content "../database/schema.sql" | psql -U postgres -d tempmail

Write-Host "Database initialized successfully!" -ForegroundColor Green
Write-Host "You can now start the application." -ForegroundColor Green
