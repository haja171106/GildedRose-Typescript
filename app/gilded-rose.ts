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

class NormalItemUpdater extends ItemUpdater {
  protected updateQuality(item: Item) {
    this.decreaseQuality(item);
  }

  protected handleExpiredItem(item: Item) {
    this.decreaseQuality(item);
  }
}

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

    if (item.sellIn < 11) {
      this.increaseQuality(item);
    }

    if (item.sellIn < 6) {
      this.increaseQuality(item);
    }
  }

  protected handleExpiredItem(item: Item) {
    item.quality = MIN_QUALITY;
  }
}

class SulfurasUpdater extends ItemUpdater {
  protected updateQuality(_item: Item) {}

  protected updateSellIn(_item: Item) {}
}

class ConjuredItemUpdater extends ItemUpdater {
  protected updateQuality(item: Item) {
    this.decreaseQuality(item);
    this.decreaseQuality(item);
  }

  protected handleExpiredItem(item: Item) {
    this.decreaseQuality(item);
    this.decreaseQuality(item);
  }
}

function createItemUpdater(name: string): ItemUpdater {
  if (name.startsWith(CONJURED)) {
    return new ConjuredItemUpdater();
  }

  switch (name) {
    case AGED_BRIE:
      return new AgedBrieUpdater();
    case BACKSTAGE_PASSES:
      return new BackstagePassesUpdater();
    case SULFURAS:
      return new SulfurasUpdater();
    default:
      return new NormalItemUpdater();
  }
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
