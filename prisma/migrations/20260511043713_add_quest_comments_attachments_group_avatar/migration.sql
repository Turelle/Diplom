-- AlterTable
ALTER TABLE "CommunityGroup" ADD COLUMN     "avatar_url" TEXT;

-- CreateTable
CREATE TABLE "QuestComment" (
    "id" SERIAL NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,
    "quest_id" INTEGER NOT NULL,

    CONSTRAINT "QuestComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuestAttachment" (
    "id" SERIAL NOT NULL,
    "file_url" TEXT NOT NULL,
    "file_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,
    "quest_id" INTEGER NOT NULL,

    CONSTRAINT "QuestAttachment_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "QuestComment" ADD CONSTRAINT "QuestComment_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestComment" ADD CONSTRAINT "QuestComment_quest_id_fkey" FOREIGN KEY ("quest_id") REFERENCES "Quest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestAttachment" ADD CONSTRAINT "QuestAttachment_quest_id_fkey" FOREIGN KEY ("quest_id") REFERENCES "Quest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
