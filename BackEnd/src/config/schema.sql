-- ============================================
-- ADHD Training Game - Database Schema
-- Run this file once to set up your database
-- ============================================

CREATE DATABASE IF NOT EXISTS adhd_training;
USE adhd_training;

-- -----------------------------------------------
-- USERS table
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------
-- GAMES table
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS games (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  engine VARCHAR(20) DEFAULT 'react',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed all 5 games (INSERT IGNORE = safe to re-run)
INSERT IGNORE INTO games (id, name, description, engine) VALUES
  (1, 'Memory Cards',           'Flip and match pairs of cards to train working memory.',                               'react'),
  (2, 'Find the Odd One Out',   'Identify the item that does not belong to train selective attention.',                 'react'),
  (3, 'Sound & Image Matching', 'Match the sound to the correct image to train recognition and focus.',                'react'),
  (4, 'Rapid Tap Target',       'Tap glowing targets before they vanish to train reaction speed and impulse control.', 'phaser'),
  (5, 'Number Sequence',        'Memorise and recall number sequences to train working memory and focus.',             'phaser');

-- -----------------------------------------------
-- SESSIONS table (one row per play session)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  game_id INT NOT NULL,
  score INT NOT NULL DEFAULT 0,
  duration_seconds INT DEFAULT NULL,
  played_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

-- -----------------------------------------------
-- SCORES table (cumulative totals per user per game)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  game_id INT NOT NULL,
  total_score INT NOT NULL DEFAULT 0,
  best_score INT NOT NULL DEFAULT 0,
  sessions_played INT NOT NULL DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_game (user_id, game_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);
