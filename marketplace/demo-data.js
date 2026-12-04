export const categories = ['Books', 'Electronics', 'Dorm & apartment', 'Campus gear'];
export const conditions = ['Like new', 'Good', 'Fair', 'For parts'];

export const sampleListings = [
  ['calculator', 'Graphing calculator', 'Electronics', 45, 'Good', 'Includes the slide cover and charging cable. Light wear on the back.', 'Campus Center lobby', 'both'],
  ['lamp', 'Adjustable desk lamp', 'Dorm & apartment', 16, 'Like new', 'Adjustable arm with a warm LED bulb included.', 'Campus Center lobby', 'pickup'],
  ['books', 'Intro calculus textbook', 'Books', 24, 'Good', 'Paperback with pencil notes. Check the edition against your syllabus.', 'Van Houten Library entrance', 'both'],
  ['backpack', 'Canvas laptop backpack', 'Campus gear', 28, 'Fair', 'Padded laptop sleeve and working zippers. Some wear on the bottom.', 'Campus Center lobby', 'pickup'],
  ['stand', 'Laptop stand', 'Electronics', 15, 'Like new', 'Foldable stand with rubber pads and multiple height settings.', '', 'shipping'],
  ['storage', 'Two stackable storage bins', 'Dorm & apartment', 12, 'Good', 'Two matching bins with lids. Minor scratches on the sides.', 'Campus Center lobby', 'pickup'],
  ['physics', 'University physics workbook', 'Books', 18, 'Good', 'Selected problems have pencil notes. Check the edition before arranging pickup.', 'Van Houten Library entrance', 'pickup'],
  ['journal', 'Engineering lab notebook set', 'Books', 9, 'Like new', 'Two unused grid notebooks and one partly used notebook.', 'Campus Center lobby', 'pickup'],
  ['keyboard', 'Compact USB keyboard', 'Electronics', 20, 'Good', 'Wired keyboard with a USB-A cable. All keys work.', 'Van Houten Library entrance', 'both'],
  ['charger', '65W USB-C laptop charger', 'Electronics', 22, 'Good', 'Includes the USB-C cable. Check your laptop’s power requirements.', '', 'shipping'],
  ['organizer', 'Three-drawer desk organizer', 'Dorm & apartment', 11, 'Fair', 'Drawers open and close smoothly. The top has a few scuffs.', 'Campus Center lobby', 'pickup'],
  ['fan', 'Small desk fan', 'Dorm & apartment', 17, 'Good', 'Two speeds and a removable base. Power cable included.', 'Campus Center lobby', 'pickup'],
  ['toolkit', 'Drafting triangle and ruler set', 'Campus gear', 8, 'Good', 'Two triangles and a scale ruler inside a zip pouch.', 'Van Houten Library entrance', 'both'],
  ['sleeve', 'Padded 13-inch laptop sleeve', 'Campus gear', 10, 'Like new', 'Soft lining and a zipper closure. Check your laptop dimensions for fit.', '', 'shipping'],
].map(([id, title, category, price, condition, description, pickup, delivery]) => ({
  id, title, category, price, condition, description, pickup, delivery, sold: false, sample: id,
}));

export function seed() {
  return {
    listings: structuredClone(sampleListings),
    threads: {
      calculator: [
        { role: 'buyer', body: 'Is the calculator still available for pickup?' },
        { role: 'seller', body: 'Yes. I can meet at the Campus Center lobby.' },
      ],
      backpack: [
        { role: 'buyer', body: 'Is the laptop sleeve padded on both sides?' },
        { role: 'seller', body: 'Yes. There is some wear on the bottom of the bag, but the sleeve is in good shape.' },
      ],
      keyboard: [{ role: 'buyer', body: 'Can I check the USB cable before pickup?' }],
    },
    orders: {
      stand: { method: 'shipping', status: 'awaiting shipment', payment: 'simulated' },
      fan: { method: 'pickup', status: 'awaiting pickup' },
      charger: { method: 'shipping', status: 'awaiting payment choice' },
    },
  };
}
