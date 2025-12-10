-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 09, 2025 at 10:07 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `time_manage_sphere`
--

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `used` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `token` varchar(500) NOT NULL,
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `token`, `expires_at`, `created_at`) VALUES
(3, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUyODg3NzIsImV4cCI6MTc2NTg5MzU3Mn0.5Q0mNDf5uhQNriQMVjr8YG-4S5zoKSxzFGjaRfYhgwQ', '2025-12-16 13:59:32', '2025-12-09 13:59:32'),
(7, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUyOTU1NzMsImV4cCI6MTc2NTkwMDM3M30.cxlWsKqNt4r9u801j1__-vADbooPg_fbEDOmHc6g-DM', '2025-12-16 15:52:53', '2025-12-09 15:52:53'),
(8, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUyOTY4NzQsImV4cCI6MTc2NTkwMTY3NH0.qBF3SfOY4G0r1O1-8er5Yu9_Qvm5uLgnssr1zfWdavI', '2025-12-16 16:14:35', '2025-12-09 16:14:35'),
(9, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUyOTkxMDcsImV4cCI6MTc2NTkwMzkwN30.DHvYPHKnO7xAELYqEZX2xqAVhKOoUv0VVS4pD5PNiGQ', '2025-12-16 16:51:47', '2025-12-09 16:51:47'),
(10, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDExOTQsImV4cCI6MTc2NTkwNTk5NH0.WSgUqsEVK3NqCTCL5N9lDs6tbAJpNF8m2y738SoJiTs', '2025-12-16 17:26:34', '2025-12-09 17:26:34'),
(11, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDIxMzMsImV4cCI6MTc2NTkwNjkzM30.jwW9ROWbxiCARXpP1Nkvp4B1uWWKwIVjakSmyik918M', '2025-12-16 17:42:13', '2025-12-09 17:42:13'),
(13, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDQzMTQsImV4cCI6MTc2NTkwOTExNH0.BsjlLbzJrhej34vCWwWHAoamljiwHktkcrA01I_MaZw', '2025-12-16 18:18:34', '2025-12-09 18:18:34'),
(14, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDQzNzEsImV4cCI6MTc2NTkwOTE3MX0.Z_h7-rsgDh7F9EZMkReFcRgQ-Yz5KqYLtUxEiCaXjx8', '2025-12-16 18:19:31', '2025-12-09 18:19:31'),
(15, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDc2MTksImV4cCI6MTc2NTkxMjQxOX0.CQiVTbFW2m9e6Wei25fk0YAf9G_li7l7A8taJMuETkM', '2025-12-16 19:13:39', '2025-12-09 19:13:39'),
(17, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDg3MjYsImV4cCI6MTc2NTkxMzUyNn0.hIJzUKivXTKBniWaxK4BXfNz8wjRQrylKZ9ccr-BCV8', '2025-12-16 19:32:06', '2025-12-09 19:32:06'),
(18, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDkyOTgsImV4cCI6MTc2NTkxNDA5OH0.Ylnw_pGvVKrBj3m3bR7OlWx6_n-3l9WgXRSuMm321tk', '2025-12-16 19:41:38', '2025-12-09 19:41:38'),
(19, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDk0MTMsImV4cCI6MTc2NTkxNDIxM30.Ykn5_RI4kqyAFBJZhDzVoL6_RjkXJ7Ga0djmeNvhAu0', '2025-12-16 19:43:33', '2025-12-09 19:43:33'),
(20, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDk4MjIsImV4cCI6MTc2NTkxNDYyMn0.Sa81838_FmCp6EzLJbJMxlmmdDbFQOSMB5BFRKXPufw', '2025-12-16 19:50:22', '2025-12-09 19:50:22'),
(21, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMDk5NDIsImV4cCI6MTc2NTkxNDc0Mn0.DnBns2PIssoQ9eYaEbCHxT2SKeDiCYwqLT0Jb9gsObQ', '2025-12-16 19:52:22', '2025-12-09 19:52:22'),
(23, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMTI0MzcsImV4cCI6MTc2NTkxNzIzN30.wtfCxq3D71ZsvM3_jc31dNBxmvLaTuU3uKnzRXZ3t4I', '2025-12-16 12:33:57', '2025-12-09 20:33:57'),
(24, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMTI1NzgsImV4cCI6MTc2NTkxNzM3OH0.sLSiJSWH9n2UpjVoj4-w1WMeHKw1wYyFpbJF4kYY5pA', '2025-12-16 12:36:18', '2025-12-09 20:36:18'),
(25, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMTI4MzksImV4cCI6MTc2NTkxNzYzOX0.GcOmsOwyldQkv6rpY3joqR_29Uyl6MYCMgB5moar2so', '2025-12-16 12:40:39', '2025-12-09 20:40:39'),
(28, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoidGVzdEBnbWFpbC5jb20iLCJpYXQiOjE3NjUzMTQyNjksImV4cCI6MTc2NTkxOTA2OX0.-UkkuuPl6kb7SfVWW_2w4EmcmxrfWAJFdZMVeblhEZI', '2025-12-16 21:04:29', '2025-12-09 21:04:29');

-- --------------------------------------------------------

--
-- Table structure for table `tasks`
--

CREATE TABLE `tasks` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `priority` enum('low','medium','high','urgent') DEFAULT 'medium',
  `category` enum('work','personal','health','learning','other') DEFAULT 'work',
  `duration` int(11) DEFAULT 60,
  `deadline` timestamp NULL DEFAULT NULL,
  `completed` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `task_categories`
--

CREATE TABLE `task_categories` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `color` varchar(7) DEFAULT '#6366f1',
  `icon` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `task_categories`
--

INSERT INTO `task_categories` (`id`, `name`, `color`, `icon`, `created_at`) VALUES
(1, 'Work', '#6366f1', '💼', '2025-12-09 11:15:35'),
(2, 'Personal', '#10b981', '🏠', '2025-12-09 11:15:35'),
(3, 'Health', '#ef4444', '🏃', '2025-12-09 11:15:35'),
(4, 'Learning', '#f59e0b', '📚', '2025-12-09 11:15:35'),
(5, 'Other', '#6b7280', '📝', '2025-12-09 11:15:35');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `profile_picture` varchar(500) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `reset_token` varchar(255) DEFAULT NULL,
  `reset_token_expiry` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `profile_picture`, `password`, `name`, `created_at`, `updated_at`, `reset_token`, `reset_token_expiry`) VALUES
(1, 'test@gmail.com', '/uploads/profiles/profile_1_1765308327795.gif', '$2a$10$ZyE7ViJzUoDaBXMzFEFp7O2gJgv7aPpsehLeBZ2PJWN87CdTDs0HW', 'beta', '2025-12-09 11:22:05', '2025-12-09 19:25:27', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user_documents`
--

CREATE TABLE `user_documents` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_url` varchar(500) NOT NULL,
  `file_type` varchar(100) NOT NULL,
  `file_size` int(11) NOT NULL,
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_documents`
--

INSERT INTO `user_documents` (`id`, `user_id`, `file_name`, `file_url`, `file_type`, `file_size`, `uploaded_at`) VALUES
(1, 1, 'Flowchart.pdf', '/uploads/documents/doc_1_1765305928536.pdf', 'application/pdf', 60547, '2025-12-09 18:45:28');

-- --------------------------------------------------------

--
-- Table structure for table `user_settings`
--

CREATE TABLE `user_settings` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `notifications` tinyint(1) DEFAULT 1,
  `dark_mode` tinyint(1) DEFAULT 0,
  `auto_save` tinyint(1) DEFAULT 1,
  `time_format` varchar(10) DEFAULT '24h',
  `language` varchar(10) DEFAULT 'en',
  `timezone` varchar(50) DEFAULT 'UTC',
  `default_task_duration` int(11) DEFAULT 60,
  `break_duration` int(11) DEFAULT 5,
  `daily_goal` int(11) DEFAULT 8,
  `email_notifications` tinyint(1) DEFAULT 1,
  `sound_notifications` tinyint(1) DEFAULT 1,
  `weekly_report` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_settings`
--

INSERT INTO `user_settings` (`id`, `user_id`, `notifications`, `dark_mode`, `auto_save`, `time_format`, `language`, `timezone`, `default_task_duration`, `break_duration`, `daily_goal`, `email_notifications`, `sound_notifications`, `weekly_report`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 0, 1, '24h', 'en', 'UTC', 60, 5, 8, 1, 1, 1, '2025-12-09 19:16:13', '2025-12-09 19:16:13');

--
-- Triggers `user_settings`
--
DELIMITER $$
CREATE TRIGGER `validate_user_id` BEFORE INSERT ON `user_settings` FOR EACH ROW BEGIN
  DECLARE user_exists INT;
  SELECT COUNT(*) INTO user_exists FROM users WHERE id = NEW.user_id;
  IF user_exists = 0 THEN
    SIGNAL SQLSTATE '45000' 
    SET MESSAGE_TEXT = 'User does not exist';
  END IF;
END
$$
DELIMITER ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_token` (`token`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_expires_at` (`expires_at`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_token` (`token`(100)),
  ADD KEY `idx_user_id` (`user_id`);

--
-- Indexes for table `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_deadline` (`deadline`),
  ADD KEY `idx_completed` (`completed`);

--
-- Indexes for table `task_categories`
--
ALTER TABLE `task_categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`);

--
-- Indexes for table `user_documents`
--
ALTER TABLE `user_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_id` (`user_id`);

--
-- Indexes for table `user_settings`
--
ALTER TABLE `user_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_user_id` (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `sessions`
--
ALTER TABLE `sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `task_categories`
--
ALTER TABLE `task_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `user_documents`
--
ALTER TABLE `user_documents`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `user_settings`
--
ALTER TABLE `user_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD CONSTRAINT `password_reset_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `sessions`
--
ALTER TABLE `sessions`
  ADD CONSTRAINT `sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_documents`
--
ALTER TABLE `user_documents`
  ADD CONSTRAINT `user_documents_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_settings`
--
ALTER TABLE `user_settings`
  ADD CONSTRAINT `user_settings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
