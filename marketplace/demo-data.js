export const categories = ['Books', 'Electronics', 'Dorm & apartment', 'Campus gear'];
export const conditions = ['Like new', 'Good', 'Fair', 'For parts'];

export const sampleListings = [
  ['calculator', 'Graphing calculator', 'Electronics', 45, 'Good', 'Includes the slide cover and charging cable. Light wear on the back.', 'Campus Center lobby', 'both'],
  ['lamp', 'Adjustable desk lamp', 'Dorm & apartment', 16, 'Like new', 'Adjustable arm with a warm LED bulb included.', 'Campus Center lobby', 'pickup'],
  ['books', 'Intro calculus textbook', 'Books', 24, 'Good', 'Paperback with pencil notes. Check the edition against your syllabus.', 'Van Houten Library entrance', 'both'],
  ['backpack', 'Canvas laptop backpack', 'Campus gear', 28, 'Fair', 'Padded laptop sleeve and working zippers. Some wear on the bottom.', 'Campus Center lobby', 'pickup'],
  ['stand', 'Laptop stand', 'Electronics', 15, 'Like new', 'Foldable stand with rubber pads and multiple height settings.', '', 'shipping'],
  ['storage', 'Two stackable storage bins', 'Dorm & apartment', 12, 'Good', 'Two matching bins with lids. Minor scratches on the sides.', 'Campus Center lobby', 'pickup'],
].map(([id, title, category, price, condition, description, pickup, delivery]) => ({
  id, title, category, price, condition, description, pickup, delivery, sold: false, sample: id,
}));

export function seed() {
  return {
    listings: structuredClone(sampleListings),
    threads: { calculator: [
      { role: 'buyer', body: 'Is the calculator still available for pickup?' },
      { role: 'seller', body: 'Yes. I can meet at the Campus Center lobby.' },
    ] },
    orders: { stand: { method: 'shipping', status: 'awaiting shipment', payment: 'simulated' } },
  };
}
