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
    this.updateQualityFor(item);
    this.updateSellIn(item);

    if (item.sellIn < 0) {
      this.updateExpiredItem(item);
    }
  }

  private updateQualityFor(item: Item) {
    if (item.name === AGED_BRIE || item.name === BACKSTAGE_PASSES) {
      this.increaseQuality(item);

      if (item.name === BACKSTAGE_PASSES) {
        if (item.sellIn < 11) {
          this.increaseQuality(item);
        }
        if (item.sellIn < 6) {
          this.increaseQuality(item);
        }
      }
    } else if (item.name !== SULFURAS) {
      this.decreaseQuality(item);
    }
  }

  private updateSellIn(item: Item) {
    if (item.name !== SULFURAS) {
      item.sellIn = item.sellIn - 1;
    }
  }

  private updateExpiredItem(item: Item) {
    if (item.name === AGED_BRIE) {
      this.increaseQuality(item);
    } else if (item.name === BACKSTAGE_PASSES) {
      item.quality = MIN_QUALITY;
    } else if (item.name !== SULFURAS) {
      this.decreaseQuality(item);
    }
  }

  private increaseQuality(item: Item) {
    if (item.quality < MAX_QUALITY) {
      item.quality = item.quality + 1;
    }
  }

  private decreaseQuality(item: Item) {
    if (item.quality > MIN_QUALITY) {
      item.quality = item.quality - 1;
    }
  }
}
