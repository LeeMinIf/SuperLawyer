-- CreateTable
CREATE TABLE `companies` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `subscriptionId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `companies_subscriptionId_key`(`subscriptionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `subscriptions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `moduleMarketing` BOOLEAN NOT NULL DEFAULT false,
    `modulePOT` BOOLEAN NOT NULL DEFAULT false,
    `moduleConvey` BOOLEAN NOT NULL DEFAULT false,
    `moduleLitigation` BOOLEAN NOT NULL DEFAULT false,
    `moduleAccounts` BOOLEAN NOT NULL DEFAULT false,
    `moduleHR` BOOLEAN NOT NULL DEFAULT false,
    `moduleCOTAT` BOOLEAN NOT NULL DEFAULT false,
    `maxUsers` INTEGER NOT NULL DEFAULT 5,
    `maxFiles` INTEGER NOT NULL DEFAULT 1000,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `departments` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `headOfDepartment` VARCHAR(191) NULL,
    `color` VARCHAR(191) NULL,
    `companyId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `departments_companyId_idx`(`companyId`),
    UNIQUE INDEX `departments_companyId_name_key`(`companyId`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL,
    `departmentId` INTEGER NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastActivity` DATETIME(3) NULL,
    `companyId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_companyId_idx`(`companyId`),
    INDEX `users_email_idx`(`email`),
    INDEX `users_role_idx`(`role`),
    INDEX `users_departmentId_idx`(`departmentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `clients` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `nric` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `address` TEXT NULL,
    `email` VARCHAR(191) NULL,
    `businessLicense` VARCHAR(191) NULL,
    `companyId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `clients_companyId_idx`(`companyId`),
    INDEX `clients_email_idx`(`email`),
    INDEX `clients_name_idx`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `properties` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `propertyAddress` TEXT NULL,
    `propertyType` VARCHAR(191) NULL,
    `developerName` VARCHAR(191) NULL,
    `unitNo` VARCHAR(191) NULL,
    `purchasePrice` DECIMAL(15, 2) NULL,
    `loanAmount` DECIMAL(15, 2) NULL,
    `projectName` VARCHAR(191) NULL,
    `title` VARCHAR(191) NULL,
    `markupPrice` DECIMAL(15, 2) NULL,
    `consent` VARCHAR(191) NULL,
    `titleType` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `financials` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `totalQuotation` DECIMAL(15, 2) NULL,
    `legalFees` DECIMAL(15, 2) NULL,
    `subsidiaryFees` DECIMAL(15, 2) NULL,
    `disbursement` DECIMAL(15, 2) NULL,
    `sst` DECIMAL(15, 2) NULL,
    `stampDuty` DECIMAL(15, 2) NULL,
    `paidToDate` DECIMAL(15, 2) NULL,
    `balanceUnpaid` DECIMAL(15, 2) NULL,
    `statusPayment` VARCHAR(191) NULL,
    `remarks` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `files` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `refNumber` VARCHAR(191) NOT NULL,
    `pic` VARCHAR(191) NULL,
    `fileType` VARCHAR(191) NOT NULL,
    `dof` DATETIME(3) NULL,
    `handoverDate` DATETIME(3) NULL,
    `fileStatus` VARCHAR(191) NULL,
    `fileFrom` VARCHAR(191) NULL,
    `internalIntroducer` VARCHAR(191) NULL,
    `typeOfCase` VARCHAR(191) NULL,
    `pairingFile` VARCHAR(191) NULL,
    `year` INTEGER NULL,
    `sourceSheet` VARCHAR(191) NULL,
    `department` VARCHAR(191) NULL,
    `actingFor` VARCHAR(191) NULL,
    `bank` VARCHAR(191) NULL,
    `bankBranch` VARCHAR(191) NULL,
    `agentBanker` VARCHAR(191) NULL,
    `agencyBank` VARCHAR(191) NULL,
    `loanSolicitor` VARCHAR(191) NULL,
    `purchaserSolicitor` VARCHAR(191) NULL,
    `vendorSolicitor` VARCHAR(191) NULL,
    `dateReceivedLI` DATETIME(3) NULL,
    `dateClosedFile` DATETIME(3) NULL,
    `spaDate` DATETIME(3) NULL,
    `completionDate` DATETIME(3) NULL,
    `estimatedCompDate` DATETIME(3) NULL,
    `currentStageId` INTEGER NULL,
    `clientId` INTEGER NOT NULL,
    `propertyId` INTEGER NULL,
    `financialId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `files_refNumber_key`(`refNumber`),
    UNIQUE INDEX `files_financialId_key`(`financialId`),
    INDEX `files_clientId_idx`(`clientId`),
    INDEX `files_currentStageId_idx`(`currentStageId`),
    INDEX `files_fileStatus_idx`(`fileStatus`),
    INDEX `files_fileType_idx`(`fileType`),
    INDEX `files_propertyId_idx`(`propertyId`),
    INDEX `files_refNumber_idx`(`refNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `stage_masters` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `companyId` INTEGER NOT NULL,
    `stageCode` VARCHAR(191) NOT NULL,
    `stageName` VARCHAR(191) NOT NULL,
    `stageDescription` TEXT NULL,
    `category` VARCHAR(191) NOT NULL,
    `fileType` VARCHAR(191) NULL,
    `sequenceOrder` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `stage_masters_category_idx`(`category`),
    INDEX `stage_masters_companyId_idx`(`companyId`),
    INDEX `stage_masters_fileType_idx`(`fileType`),
    UNIQUE INDEX `stage_masters_companyId_stageCode_key`(`companyId`, `stageCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `file_stages` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fileId` INTEGER NOT NULL,
    `stageId` INTEGER NOT NULL,
    `date` DATETIME(3) NULL,
    `remarks` TEXT NULL,
    `status` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `file_stages_fileId_idx`(`fileId`),
    INDEX `file_stages_stageId_idx`(`stageId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `file_metadata` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fileId` INTEGER NOT NULL,
    `title` VARCHAR(191) NULL,
    `description` TEXT NULL,
    `tags` VARCHAR(191) NULL,
    `notes` TEXT NULL,
    `lastEditedBy` INTEGER NULL,
    `lastEditedAt` DATETIME(3) NULL,
    `editCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `file_metadata_fileId_key`(`fileId`),
    INDEX `file_metadata_fileId_idx`(`fileId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `import_logs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `totalRows` INTEGER NOT NULL,
    `successRows` INTEGER NOT NULL,
    `failedRows` INTEGER NOT NULL,
    `errors` TEXT NULL,
    `fileName` VARCHAR(191) NULL,
    `fileSize` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `import_logs_userId_idx`(`userId`),
    INDEX `import_logs_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `export_logs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `totalRows` INTEGER NOT NULL,
    `exportType` VARCHAR(191) NOT NULL,
    `filters` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `export_logs_userId_idx`(`userId`),
    INDEX `export_logs_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `activity_logs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `entityType` VARCHAR(191) NOT NULL,
    `entityId` INTEGER NULL,
    `details` TEXT NULL,
    `ipAddress` VARCHAR(191) NULL,
    `userAgent` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `activity_logs_userId_idx`(`userId`),
    INDEX `activity_logs_action_idx`(`action`),
    INDEX `activity_logs_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `file_tabs` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `fileId` INTEGER NOT NULL,
    `tabName` VARCHAR(191) NOT NULL,
    `tabType` VARCHAR(191) NULL,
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

    INDEX `file_tabs_fileId_idx`(`fileId`),
    INDEX `file_tabs_tabType_idx`(`tabType`),
    INDEX `file_tabs_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `companies` ADD CONSTRAINT `companies_subscriptionId_fkey` FOREIGN KEY (`subscriptionId`) REFERENCES `subscriptions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `departments` ADD CONSTRAINT `departments_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_departmentId_fkey` FOREIGN KEY (`departmentId`) REFERENCES `departments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `clients` ADD CONSTRAINT `clients_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_currentStageId_fkey` FOREIGN KEY (`currentStageId`) REFERENCES `stage_masters`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_financialId_fkey` FOREIGN KEY (`financialId`) REFERENCES `financials`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_propertyId_fkey` FOREIGN KEY (`propertyId`) REFERENCES `properties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stage_masters` ADD CONSTRAINT `stage_masters_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `file_stages` ADD CONSTRAINT `file_stages_fileId_fkey` FOREIGN KEY (`fileId`) REFERENCES `files`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `file_stages` ADD CONSTRAINT `file_stages_stageId_fkey` FOREIGN KEY (`stageId`) REFERENCES `stage_masters`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `file_metadata` ADD CONSTRAINT `file_metadata_fileId_fkey` FOREIGN KEY (`fileId`) REFERENCES `files`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `import_logs` ADD CONSTRAINT `import_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `export_logs` ADD CONSTRAINT `export_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `activity_logs` ADD CONSTRAINT `activity_logs_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `file_tabs` ADD CONSTRAINT `file_tabs_fileId_fkey` FOREIGN KEY (`fileId`) REFERENCES `files`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
