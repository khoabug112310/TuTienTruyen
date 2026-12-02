import { createMaterialItem } from '../data/materials';
import { STORY_EVENTS } from '../data/stories';
import { CharacterState, Item, NPC, StoryChoice, StoryEvent } from '../types/game';

export function checkPendingStoryEvent(
  player: CharacterState,
  triggeredEvents: string[],
): StoryEvent | null {
  for (const ev of STORY_EVENTS) {
    if (!ev.autoTrigger) continue;
    if (triggeredEvents.includes(ev.id)) continue;
    if (ev.triggerOrigin && ev.triggerOrigin !== player.origin) continue;
    if (ev.triggerZone && ev.triggerZone !== player.zoneId) continue;
    if (ev.minRealmIndex !== undefined && player.realmIndex < ev.minRealmIndex) continue;

    if (ev.requiredFlags && !ev.requiredFlags.every((f) => player.storyFlags.includes(f))) {
      continue;
    }
    if (ev.forbiddenFlags && ev.forbiddenFlags.some((f) => player.storyFlags.includes(f))) {
      continue;
    }

    return ev;
  }
  return null;
}

export function applyStoryChoice(
  event: StoryEvent,
  choice: StoryChoice,
  player: CharacterState,
  npcs: NPC[],
  triggeredEvents: string[],
  addItemFn: (item: Item) => boolean,
): { unlockedBlackBook: boolean; nextEvent: StoryEvent | null; message: string } {
  if (!triggeredEvents.includes(event.id)) {
    triggeredEvents.push(event.id);
  }

  if (choice.setFlags) {
    for (const fl of choice.setFlags) {
      if (!player.storyFlags.includes(fl)) {
        player.storyFlags.push(fl);
      }
    }
  }

  if (choice.affinityChanges) {
    for (const [npcId, delta] of Object.entries(choice.affinityChanges)) {
      const npc = npcs.find((n) => n.id === npcId);
      if (npc) {
        npc.affinity = Math.max(-100, Math.min(100, npc.affinity + delta));
      }
    }
  }

  if (choice.tuViReward) {
    player.tuVi += choice.tuViReward;
  }
  if (choice.silverReward) {
    player.silver += choice.silverReward;
  }
  if (choice.stonesReward) {
    player.spiritStones += choice.stonesReward;
  }
  if (choice.giveMaterial) {
    addItemFn(createMaterialItem(choice.giveMaterial.id, choice.giveMaterial.qty));
  }

  let unlockedBlackBook = false;
  if (choice.grantBlackBook && !player.hasBlackBook) {
    player.hasBlackBook = true;
    unlockedBlackBook = true;
    if (!player.unlockedSkills.includes('hac_thu_phe_khi')) {
      player.unlockedSkills.push('hac_thu_phe_khi');
      if (player.equippedSkills.length < 4) {
        player.equippedSkills.push('hac_thu_phe_khi');
      } else {
        player.equippedSkills[3] = 'hac_thu_phe_khi';
      }
    }
  }

  player.journalLogs.unshift(choice.logText);
  if (player.journalLogs.length > 40) {
    player.journalLogs.pop();
  }

  const nextEvent = choice.nextEventId
    ? STORY_EVENTS.find((e) => e.id === choice.nextEventId) ?? null
    : null;

  return {
    unlockedBlackBook,
    nextEvent,
    message: choice.logText,
  };
}
