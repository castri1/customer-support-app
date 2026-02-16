-- CreateTable
CREATE TABLE `organizations` (
    `org_id` CHAR(36) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `type` ENUM('FULFILLMENT', 'SELLER') NOT NULL,
    `ai_support_enabled` BOOLEAN NOT NULL DEFAULT false,
    `ai_support_tier` VARCHAR(50) NULL,
    `default_line_id` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`org_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `whatsapp_lines` (
    `line_id` CHAR(36) NOT NULL,
    `org_id` CHAR(36) NOT NULL,
    `phone_number_id` VARCHAR(100) NOT NULL,
    `waba_id` VARCHAR(100) NOT NULL,
    `access_token` TEXT NULL,
    `is_shared` BOOLEAN NOT NULL DEFAULT false,
    `display_name` VARCHAR(100) NULL,

    UNIQUE INDEX `whatsapp_lines_phone_number_id_key`(`phone_number_id`),
    PRIMARY KEY (`line_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `agents` (
    `agent_id` CHAR(36) NOT NULL,
    `org_id` CHAR(36) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `role` ENUM('ADMIN', 'AGENT') NOT NULL DEFAULT 'AGENT',
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `agents_email_key`(`email`),
    PRIMARY KEY (`agent_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `buyers` (
    `buyer_id` CHAR(36) NOT NULL,
    `whatsapp_id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `buyers_whatsapp_id_key`(`whatsapp_id`),
    PRIMARY KEY (`buyer_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders` (
    `order_id` CHAR(36) NOT NULL,
    `external_order_id` VARCHAR(100) NOT NULL,
    `seller_id` CHAR(36) NOT NULL,
    `buyer_id` CHAR(36) NOT NULL,
    `status` VARCHAR(50) NULL,
    `logistics_payload` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `orders_external_order_id_idx`(`external_order_id`),
    PRIMARY KEY (`order_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tickets` (
    `ticket_id` CHAR(36) NOT NULL,
    `order_id` CHAR(36) NOT NULL,
    `buyer_id` CHAR(36) NOT NULL,
    `seller_id` CHAR(36) NOT NULL,
    `status` ENUM('NEW_AI', 'PENDING_FULFILLMENT', 'PENDING_SELLER', 'WAITING_ON_BUYER', 'RESOLVED', 'CLOSED') NOT NULL,
    `current_owner_org_id` CHAR(36) NOT NULL,
    `assigned_agent_id` CHAR(36) NULL,
    `assigned_at` DATETIME(3) NULL,
    `ai_summary` TEXT NULL,
    `last_buyer_activity_at` DATETIME(3) NULL,
    `close_reason` VARCHAR(255) NULL,
    `resolved_by_agent_id` CHAR(36) NULL,
    `closed_by_agent_id` CHAR(36) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `tickets_status_idx`(`status`),
    INDEX `tickets_assigned_agent_id_status_idx`(`assigned_agent_id`, `status`),
    INDEX `tickets_last_buyer_activity_at_idx`(`last_buyer_activity_at`),
    PRIMARY KEY (`ticket_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `messages` (
    `message_id` CHAR(36) NOT NULL,
    `ticket_id` CHAR(36) NOT NULL,
    `author_type` ENUM('BUYER', 'AI', 'AGENT_FULFILLMENT', 'AGENT_SELLER', 'SYSTEM') NOT NULL,
    `author_id` CHAR(36) NULL,
    `content_text` TEXT NULL,
    `is_internal` BOOLEAN NOT NULL DEFAULT false,
    `whatsapp_message_id` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `messages_ticket_id_created_at_idx`(`ticket_id`, `created_at`),
    PRIMARY KEY (`message_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `categories` (
    `category_id` CHAR(36) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `target_org_type` ENUM('FULFILLMENT', 'SELLER', 'BOTH') NOT NULL,

    PRIMARY KEY (`category_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ticket_category_history` (
    `history_id` CHAR(36) NOT NULL,
    `ticket_id` CHAR(36) NOT NULL,
    `category_id` CHAR(36) NOT NULL,
    `set_by_actor_type` ENUM('AI', 'AGENT_FULFILLMENT', 'AGENT_SELLER') NOT NULL,
    `actor_id` CHAR(36) NOT NULL,
    `timestamp` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`history_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ticket_status_history` (
    `history_id` CHAR(36) NOT NULL,
    `ticket_id` CHAR(36) NOT NULL,
    `status` VARCHAR(50) NOT NULL,
    `owner_org_id` CHAR(36) NOT NULL,
    `actor_id` CHAR(36) NULL,
    `entered_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `exited_at` DATETIME(3) NULL,

    PRIMARY KEY (`history_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `seller_templates` (
    `template_id` CHAR(36) NOT NULL,
    `line_id` CHAR(36) NOT NULL,
    `seller_id` CHAR(36) NOT NULL,
    `whatsapp_external_id` VARCHAR(255) NOT NULL,
    `body_content` TEXT NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',

    PRIMARY KEY (`template_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `organizations` ADD CONSTRAINT `organizations_default_line_id_fkey` FOREIGN KEY (`default_line_id`) REFERENCES `whatsapp_lines`(`line_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `whatsapp_lines` ADD CONSTRAINT `whatsapp_lines_org_id_fkey` FOREIGN KEY (`org_id`) REFERENCES `organizations`(`org_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `agents` ADD CONSTRAINT `agents_org_id_fkey` FOREIGN KEY (`org_id`) REFERENCES `organizations`(`org_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_seller_id_fkey` FOREIGN KEY (`seller_id`) REFERENCES `organizations`(`org_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_buyer_id_fkey` FOREIGN KEY (`buyer_id`) REFERENCES `buyers`(`buyer_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_buyer_id_fkey` FOREIGN KEY (`buyer_id`) REFERENCES `buyers`(`buyer_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_seller_id_fkey` FOREIGN KEY (`seller_id`) REFERENCES `organizations`(`org_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_current_owner_org_id_fkey` FOREIGN KEY (`current_owner_org_id`) REFERENCES `organizations`(`org_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_assigned_agent_id_fkey` FOREIGN KEY (`assigned_agent_id`) REFERENCES `agents`(`agent_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_resolved_by_agent_id_fkey` FOREIGN KEY (`resolved_by_agent_id`) REFERENCES `agents`(`agent_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_closed_by_agent_id_fkey` FOREIGN KEY (`closed_by_agent_id`) REFERENCES `agents`(`agent_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_ticket_id_fkey` FOREIGN KEY (`ticket_id`) REFERENCES `tickets`(`ticket_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_category_history` ADD CONSTRAINT `ticket_category_history_ticket_id_fkey` FOREIGN KEY (`ticket_id`) REFERENCES `tickets`(`ticket_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_category_history` ADD CONSTRAINT `ticket_category_history_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`category_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_status_history` ADD CONSTRAINT `ticket_status_history_ticket_id_fkey` FOREIGN KEY (`ticket_id`) REFERENCES `tickets`(`ticket_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_status_history` ADD CONSTRAINT `ticket_status_history_owner_org_id_fkey` FOREIGN KEY (`owner_org_id`) REFERENCES `organizations`(`org_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_status_history` ADD CONSTRAINT `ticket_status_history_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `agents`(`agent_id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `seller_templates` ADD CONSTRAINT `seller_templates_line_id_fkey` FOREIGN KEY (`line_id`) REFERENCES `whatsapp_lines`(`line_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `seller_templates` ADD CONSTRAINT `seller_templates_seller_id_fkey` FOREIGN KEY (`seller_id`) REFERENCES `organizations`(`org_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
