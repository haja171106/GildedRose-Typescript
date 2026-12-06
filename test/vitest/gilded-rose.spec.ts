import { Item, GildedRose } from '@/gilded-rose';

describe('Gilded Rose', () => {
  it('updates a normal item', () => {
    const gildedRose = new GildedRose([new Item('foo', 10, 20)]);
    const items = gildedRose.updateQuality();

    expect(items[0]).toEqual(new Item('foo', 9, 19));
  });
});
