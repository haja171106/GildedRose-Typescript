const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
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

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      this.updateItem(item);
    }

    return this.items;
  }

  private updateItem(item: Item) {
    this.updateItemQuality(item);
    this.updateSellIn(item);
    this.updateExpiredItemQuality(item);
  }

  private updateItemQuality(item: Item) {
    if (item.name === SULFURAS) {
      return;
    }

    if (item.name === AGED_BRIE) {
      this.increaseQuality(item);
      return;
    }

    if (item.name === BACKSTAGE_PASSES) {
      this.updateBackstagePassesQuality(item);
      return;
    }

    this.decreaseQuality(item);
  }

  private updateBackstagePassesQuality(item: Item) {
    this.increaseQuality(item);

    if (item.sellIn < 11) {
      this.increaseQuality(item);
    }

    if (item.sellIn < 6) {
      this.increaseQuality(item);
    }
  }

  private updateSellIn(item: Item) {
    if (item.name === SULFURAS) {
      return;
    }

    item.sellIn = item.sellIn - 1;
  }

  private updateExpiredItemQuality(item: Item) {
    if (item.sellIn >= 0) {
      return;
    }

    if (item.name === SULFURAS) {
      return;
    }

    if (item.name === AGED_BRIE) {
      this.increaseQuality(item);
      return;
    }

    if (item.name === BACKSTAGE_PASSES) {
      item.quality = MIN_QUALITY;
      return;
    }

    this.decreaseQuality(item);
  }

  private increaseQuality(item: Item) {
    if (item.quality >= MAX_QUALITY) {
      return;
    }

    item.quality = item.quality + 1;
  }

  private decreaseQuality(item: Item) {
    if (item.quality <= MIN_QUALITY) {
      return;
    }

    item.quality = item.quality - 1;
  }
}
