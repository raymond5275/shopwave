-- AlterTable
ALTER TABLE "Merchant" ADD COLUMN     "telegramChatId" TEXT;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "buyerTelegramId" TEXT;
