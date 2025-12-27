-- Fix image_url columns to support large base64 strings
-- Use LONGTEXT instead of TEXT to support very large images (up to 4GB)
-- Run this script on your MariaDB database

ALTER TABLE clubs MODIFY COLUMN image_url LONGTEXT;
ALTER TABLE events MODIFY COLUMN image_url LONGTEXT;
ALTER TABLE annonces MODIFY COLUMN image_url LONGTEXT;

