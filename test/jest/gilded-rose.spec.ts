import { Item, GildedRose } from '@/gilded-rose';

function update(item: Item): Item {
  return new GildedRose([item]).updateQuality()[0];
}

describe('Item', () => {
  it('stores its constructor values', () => {
    const item = new Item('foo', 3, 7);

    expect(item.name).toBe('foo');
    expect(item.sellIn).toBe(3);
    expect(item.quality).toBe(7);
  });
});

describe('GildedRose', () => {
  it('starts with no items by default', () => {
    const gildedRose = new GildedRose();

    expect(gildedRose.items).toEqual([]);
    expect(gildedRose.updateQuality()).toEqual([]);
  });

  it('returns the same items array that it mutates', () => {
    const items = [new Item('foo', 1, 1)];
    const gildedRose = new GildedRose(items);

    const result = gildedRose.updateQuality();

    expect(result).toBe(items);
    expect(result[0]).toBe(items[0]);
  });

  it('updates every item in the list', () => {
    const items = [
      new Item('+5 Dexterity Vest', 10, 20),
      new Item('Aged Brie', 2, 0),
      new Item('Sulfuras, Hand of Ragnaros', 0, 80),
    ];
    const gildedRose = new GildedRose(items);

    const result = gildedRose.updateQuality();

    expect(result).toHaveLength(3);
    expect(result[0]).toEqual(new Item('+5 Dexterity Vest', 9, 19));
    expect(result[1]).toEqual(new Item('Aged Brie', 1, 1));
    expect(result[2]).toEqual(new Item('Sulfuras, Hand of Ragnaros', 0, 80));
  });

  describe('normal items', () => {
    it('decreases quality and sellIn by one before the sell date', () => {
      expect(update(new Item('+5 Dexterity Vest', 10, 20))).toEqual(
        new Item('+5 Dexterity Vest', 9, 19),
      );
    });

    it('decreases quality by two after the sell date', () => {
      expect(update(new Item('foo', 0, 10))).toEqual(new Item('foo', -1, 8));
    });

    it('keeps decreasing after an already expired sell date', () => {
      expect(update(new Item('foo', -1, 10))).toEqual(new Item('foo', -2, 8));
    });

    it('never lets quality go below zero', () => {
      expect(update(new Item('foo', 5, 0))).toEqual(new Item('foo', 4, 0));
      expect(update(new Item('foo', 0, 0))).toEqual(new Item('foo', -1, 0));
      expect(update(new Item('foo', -5, 0))).toEqual(new Item('foo', -6, 0));
    });

    it('stops at quality zero when an expired item had quality one', () => {
      expect(update(new Item('foo', 0, 1))).toEqual(new Item('foo', -1, 0));
    });
  });

  describe('Aged Brie', () => {
    it('increases quality by one before the sell date', () => {
      expect(update(new Item('Aged Brie', 2, 0))).toEqual(
        new Item('Aged Brie', 1, 1),
      );
    });

    it('increases quality by two after the sell date', () => {
      expect(update(new Item('Aged Brie', 0, 10))).toEqual(
        new Item('Aged Brie', -1, 12),
      );
    });

    it('caps quality at fifty', () => {
      expect(update(new Item('Aged Brie', 5, 50))).toEqual(
        new Item('Aged Brie', 4, 50),
      );
      expect(update(new Item('Aged Brie', 1, 49))).toEqual(
        new Item('Aged Brie', 0, 50),
      );
    });

    it('leaves an expired item capped at fifty', () => {
      expect(update(new Item('Aged Brie', -1, 50))).toEqual(
        new Item('Aged Brie', -2, 50),
      );
    });
  });

  describe('Backstage passes to a TAFKAL80ETC concert', () => {
    const name = 'Backstage passes to a TAFKAL80ETC concert';

    it('increases quality by one when there are 11 days or more left', () => {
      expect(update(new Item(name, 15, 20))).toEqual(new Item(name, 14, 21));
      expect(update(new Item(name, 11, 20))).toEqual(new Item(name, 10, 21));
    });

    it('increases quality by two when there are 6 to 10 days left', () => {
      expect(update(new Item(name, 10, 20))).toEqual(new Item(name, 9, 22));
      expect(update(new Item(name, 6, 20))).toEqual(new Item(name, 5, 22));
    });

    it('increases quality by three when there are 5 days or fewer left', () => {
      expect(update(new Item(name, 5, 20))).toEqual(new Item(name, 4, 23));
      expect(update(new Item(name, 1, 20))).toEqual(new Item(name, 0, 23));
    });

    it('drops quality to zero after the concert', () => {
      expect(update(new Item(name, 0, 20))).toEqual(new Item(name, -1, 0));
      expect(update(new Item(name, -1, 20))).toEqual(new Item(name, -2, 0));
    });

    it('stays at zero once the concert has passed', () => {
      expect(update(new Item(name, -1, 0))).toEqual(new Item(name, -2, 0));
    });

    it('caps quality at fifty', () => {
      expect(update(new Item(name, 15, 49))).toEqual(new Item(name, 14, 50));
      expect(update(new Item(name, 5, 49))).toEqual(new Item(name, 4, 50));
    });
  });

  describe('Sulfuras, Hand of Ragnaros', () => {
    it('never changes quality or sellIn', () => {
      expect(update(new Item('Sulfuras, Hand of Ragnaros', 0, 80))).toEqual(
        new Item('Sulfuras, Hand of Ragnaros', 0, 80),
      );
      expect(update(new Item('Sulfuras, Hand of Ragnaros', -1, 80))).toEqual(
        new Item('Sulfuras, Hand of Ragnaros', -1, 80),
      );
    });
  });

  describe('Conjured items', () => {
    it('degrades twice as fast as a normal item before the sell date', () => {
      expect(update(new Item('Conjured Mana Cake', 3, 6))).toEqual(
        new Item('Conjured Mana Cake', 2, 4),
      );
    });

    it('degrades twice as fast as a normal item after the sell date', () => {
      expect(update(new Item('Conjured Mana Cake', 0, 6))).toEqual(
        new Item('Conjured Mana Cake', -1, 2),
      );
    });

    it('treats every item whose name starts with Conjured as conjured', () => {
      expect(update(new Item('Conjured Sword', 3, 6))).toEqual(
        new Item('Conjured Sword', 2, 4),
      );
    });

    it('never lets quality go below zero', () => {
      expect(update(new Item('Conjured Mana Cake', 3, 1))).toEqual(
        new Item('Conjured Mana Cake', 2, 0),
      );
      expect(update(new Item('Conjured Mana Cake', 0, 3))).toEqual(
        new Item('Conjured Mana Cake', -1, 0),
      );
    });
  });

  describe('golden master sample over two days', () => {
    it('matches the current behavior', () => {
      const items = [
        new Item('+5 Dexterity Vest', 10, 20),
        new Item('Aged Brie', 2, 0),
        new Item('Elixir of the Mongoose', 5, 7),
        new Item('Sulfuras, Hand of Ragnaros', 0, 80),
        new Item('Sulfuras, Hand of Ragnaros', -1, 80),
        new Item('Backstage passes to a TAFKAL80ETC concert', 15, 20),
        new Item('Backstage passes to a TAFKAL80ETC concert', 10, 49),
        new Item('Backstage passes to a TAFKAL80ETC concert', 5, 49),
        new Item('Conjured Mana Cake', 3, 6),
      ];
      const gildedRose = new GildedRose(items);

      gildedRose.updateQuality();
      gildedRose.updateQuality();

      expect(items).toEqual([
        new Item('+5 Dexterity Vest', 8, 18),
        new Item('Aged Brie', 0, 2),
        new Item('Elixir of the Mongoose', 3, 5),
        new Item('Sulfuras, Hand of Ragnaros', 0, 80),
        new Item('Sulfuras, Hand of Ragnaros', -1, 80),
        new Item('Backstage passes to a TAFKAL80ETC concert', 13, 22),
        new Item('Backstage passes to a TAFKAL80ETC concert', 8, 50),
        new Item('Backstage passes to a TAFKAL80ETC concert', 3, 50),
        new Item('Conjured Mana Cake', 1, 2),
      ]);
    });
  });
});
