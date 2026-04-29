-- AlterTable
ALTER TABLE "HomepageBlock" ADD COLUMN     "pinnedPostIds" TEXT,
ADD COLUMN     "sidePost1Id" INTEGER,
ADD COLUMN     "sidePost2Id" INTEGER;

-- AlterTable
ALTER TABLE "NewsPost" ADD COLUMN     "pinnedToBlockId" TEXT;

-- AddForeignKey
ALTER TABLE "HomepageBlock" ADD CONSTRAINT "HomepageBlock_sidePost1Id_fkey" FOREIGN KEY ("sidePost1Id") REFERENCES "NewsPost"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HomepageBlock" ADD CONSTRAINT "HomepageBlock_sidePost2Id_fkey" FOREIGN KEY ("sidePost2Id") REFERENCES "NewsPost"("id") ON DELETE SET NULL ON UPDATE CASCADE;
