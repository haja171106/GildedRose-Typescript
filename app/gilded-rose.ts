const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const CONJURED = 'Conjured';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

abstract class ItemUpdater {
  update(item: Item) {
    this.updateQuality(item);
    this.updateSellIn(item);
    this.updateExpiredQuality(item);
  }

  protected abstract updateQuality(item: Item): void;

  protected updateSellIn(item: Item) {
    item.sellIn = item.sellIn - 1;
  }

  protected updateExpiredQuality(item: Item) {
    if (item.sellIn < 0) {
      this.handleExpiredItem(item);
    }
  }

  protected handleExpiredItem(_item: Item) {}

  protected increaseQuality(item: Item) {
    if (item.quality >= MAX_QUALITY) {
      return;
    }

    item.quality = item.quality + 1;
  }

  protected decreaseQuality(item: Item) {
    if (item.quality <= MIN_QUALITY) {
      return;
    }

    item.quality = item.quality - 1;
  }
}

abstract class DegradingItemUpdater extends ItemUpdater {
  protected updateQuality(item: Item) {
    this.degradeQuality(item);
  }

  protected handleExpiredItem(item: Item) {
    this.degradeQuality(item);
  }

  protected qualityDegradationRate() {
    return 1;
  }

  private degradeQuality(item: Item) {
    for (let i = 0; i < this.qualityDegradationRate(); i++) {
      this.decreaseQuality(item);
    }
  }
}

class NormalItemUpdater extends DegradingItemUpdater {}

class AgedBrieUpdater extends ItemUpdater {
  protected updateQuality(item: Item) {
    this.increaseQuality(item);
  }

  protected handleExpiredItem(item: Item) {
    this.increaseQuality(item);
  }
}

class BackstagePassesUpdater extends ItemUpdater {
  protected updateQuality(item: Item) {
    this.increaseQuality(item);
    this.increaseQualityIfSellInBelow(item, 11);
    this.increaseQualityIfSellInBelow(item, 6);
  }

  protected handleExpiredItem(item: Item) {
    item.quality = MIN_QUALITY;
  }

  private increaseQualityIfSellInBelow(item: Item, days: number) {
    if (item.sellIn < days) {
      this.increaseQuality(item);
    }
  }
}

class SulfurasUpdater extends ItemUpdater {
  protected updateQuality(_item: Item) {}

  protected updateSellIn(_item: Item) {}
}

class ConjuredItemUpdater extends DegradingItemUpdater {
  protected qualityDegradationRate() {
    return 2;
  }
}

const NORMAL_ITEM_UPDATER = new NormalItemUpdater();
const CONJURED_ITEM_UPDATER = new ConjuredItemUpdater();
const ITEM_UPDATERS: { [name: string]: ItemUpdater } = {
  [AGED_BRIE]: new AgedBrieUpdater(),
  [BACKSTAGE_PASSES]: new BackstagePassesUpdater(),
  [SULFURAS]: new SulfurasUpdater(),
};

function createItemUpdater(name: string): ItemUpdater {
  if (name.startsWith(CONJURED)) {
    return CONJURED_ITEM_UPDATER;
  }

  return ITEM_UPDATERS[name] || NORMAL_ITEM_UPDATER;
}

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      createItemUpdater(item.name).update(item);
    }

    return this.items;
  }
}
