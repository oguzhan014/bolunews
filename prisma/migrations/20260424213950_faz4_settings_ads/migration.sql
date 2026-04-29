-- AlterTable
ALTER TABLE "Advertisement" ADD COLUMN     "codeSnippet" TEXT,
ALTER COLUMN "imageUrl" DROP NOT NULL,
ALTER COLUMN "targetUrl" DROP NOT NULL;

-- AlterTable
ALTER TABLE "SiteSetting" ADD COLUMN     "metaKeywords" TEXT,
ADD COLUMN     "whatsappUrl" TEXT;
