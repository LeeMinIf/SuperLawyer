/*
  Warnings:

  - You are about to drop the `file_tabs` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `file_tabs` DROP FOREIGN KEY `file_tabs_fileId_fkey`;

-- DropTable
DROP TABLE `file_tabs`;

-- CreateTable
CREATE TABLE `file_type` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fileId` INTEGER NOT NULL,
    `typeName` VARCHAR(191) NOT NULL,
    `typeCategory` VARCHAR(191) NULL,
    `description` TEXT NULL,
    `fileName` VARCHAR(191) NULL,
    `fileUrl` TEXT NULL,
    `fileSize` INTEGER NULL,
    `mimeType` VARCHAR(191) NULL,
    `status` VARCHAR(191) NULL DEFAULT 'Pending',
    `isRequired` BOOLEAN NOT NULL DEFAULT false,
    `receivedDate` DATETIME(3) NULL,
    `verifiedDate` DATETIME(3) NULL,
    `verifiedBy` INTEGER NULL,
    `pageCount` INTEGER NULL,
    `notes` TEXT NULL,
    `tags` VARCHAR(191) NULL,
    `displayOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `file_type_fileId_idx`(`fileId`),
    INDEX `file_type_typeCategory_idx`(`typeCategory`),
    INDEX `file_type_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `file_type` ADD CONSTRAINT `file_type_fileId_fkey` FOREIGN KEY (`fileId`) REFERENCES `files`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
