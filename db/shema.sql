CREATE DATABASE IF NOT EXISTS `language_portal2`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE `language_portal2`;

CREATE TABLE IF NOT EXISTS `courses` (
    `id`               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title`            VARCHAR(150) NOT NULL,
    `price_per_lesson` DECIMAL(10, 2) NOT NULL DEFAULT 0.00
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS `applications` (
    `id`         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `full_name`  VARCHAR(150) NOT NULL,
    `phone`      VARCHAR(25)  NOT NULL,
    `email`      VARCHAR(150) NOT NULL,
    `course_id`  INT UNSIGNED NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT `fk_applications_course`
        FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE = InnoDB;

INSERT INTO `courses` (`id`, `title`, `price_per_lesson`) VALUES
    (1, 'Английский язык',  500.00),
    (2, 'Китайский язык',   700.00),
    (3, 'Итальянский язык', 650.00),
    (4, 'Испанский язык',   600.00)
ON DUPLICATE KEY UPDATE
    `title`            = VALUES(`title`),
    `price_per_lesson` = VALUES(`price_per_lesson`);
