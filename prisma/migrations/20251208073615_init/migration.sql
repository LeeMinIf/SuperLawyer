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
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `role` VARCHAR(191) NOT NULL,
    `department` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `companyId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `users_companyId_idx`(`companyId`),
    INDEX `users_email_idx`(`email`),
    INDEX `users_role_idx`(`role`),
    INDEX `users_department_idx`(`department`),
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
    INDEX `clients_name_idx`(`name`),
    INDEX `clients_email_idx`(`email`),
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
    INDEX `files_refNumber_idx`(`refNumber`),
    INDEX `files_fileType_idx`(`fileType`),
    INDEX `files_fileStatus_idx`(`fileStatus`),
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

    INDEX `stage_masters_companyId_idx`(`companyId`),
    INDEX `stage_masters_category_idx`(`category`),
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

-- AddForeignKey
ALTER TABLE `companies` ADD CONSTRAINT `companies_subscriptionId_fkey` FOREIGN KEY (`subscriptionId`) REFERENCES `subscriptions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `clients` ADD CONSTRAINT `clients_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_currentStageId_fkey` FOREIGN KEY (`currentStageId`) REFERENCES `stage_masters`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `clients`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_propertyId_fkey` FOREIGN KEY (`propertyId`) REFERENCES `properties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `files` ADD CONSTRAINT `files_financialId_fkey` FOREIGN KEY (`financialId`) REFERENCES `financials`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `stage_masters` ADD CONSTRAINT `stage_masters_companyId_fkey` FOREIGN KEY (`companyId`) REFERENCES `companies`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `file_stages` ADD CONSTRAINT `file_stages_fileId_fkey` FOREIGN KEY (`fileId`) REFERENCES `files`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `file_stages` ADD CONSTRAINT `file_stages_stageId_fkey` FOREIGN KEY (`stageId`) REFERENCES `stage_masters`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
