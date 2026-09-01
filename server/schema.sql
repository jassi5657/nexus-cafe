CREATE TABLE IF NOT EXISTS games (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  subtitle VARCHAR(120) DEFAULT '',
  genre VARCHAR(120) DEFAULT '',
  consoles JSON NOT NULL,
  tag VARCHAR(40) DEFAULT NULL,
  emoji VARCHAR(16) DEFAULT '🎮',
  gradient VARCHAR(200) DEFAULT 'linear-gradient(135deg,#0d1b2a,#3fa7ff)',
  image_url VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  duration_minutes INT NOT NULL,
  players TINYINT NOT NULL DEFAULT 1,
  platform VARCHAR(20) NOT NULL,
  game_title VARCHAR(150) DEFAULT NULL,
  price INT DEFAULT NULL,
  status ENUM('pending', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
  notes VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_bookings_date (booking_date)
);

CREATE TABLE IF NOT EXISTS consoles (
  id VARCHAR(10) PRIMARY KEY,
  available TINYINT(1) NOT NULL DEFAULT 1,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO consoles (id, available) VALUES ('PS4', 1), ('PS5', 0), ('PC', 1);

-- Migration for existing databases created before the `price` column existed.
-- Safe to skip (will error) if the column has already been added.
ALTER TABLE bookings ADD COLUMN price INT DEFAULT NULL AFTER game_title;
