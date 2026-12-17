import { Quest } from "./Quest";

export class QuestLog {
    private quests: Map<string, Quest> = new Map();

    addQuest(quest: Quest) {
        this.quests.set(quest.id, quest);
    }

    completeQuest(id: string) {
        const quest = this.quests.get(id);
        if (quest) quest.complete();
    }

    getActiveQuests(): Quest[] {
        return Array.from(this.quests.values()).filter(q => !q.completed);
    }
}