// [name, emoji, category, hunger, happiness, hygiene, price in coins]
const rows = [
  ["Apple", "🍎", "fruit", 12, 4, 0, 4], ["Banana", "🍌", "fruit", 15, 5, 0, 5], ["Strawberry", "🍓", "fruit", 9, 6, 0, 5],
  ["Watermelon", "🍉", "fruit", 18, 7, 0, 8], ["Grapes", "🍇", "fruit", 10, 5, 0, 5], ["Orange", "🍊", "fruit", 11, 5, 0, 5],
  ["Burger", "🍔", "meals", 28, 8, -3, 14], ["Pizza", "🍕", "meals", 24, 9, -4, 12], ["Hotdog", "🌭", "meals", 20, 6, -3, 10],
  ["Fries", "🍟", "meals", 16, 7, -5, 8], ["Sushi", "🍣", "meals", 20, 6, 2, 12], ["Ramen", "🍜", "meals", 30, 8, -2, 15],
  ["Spaghetti", "🍝", "meals", 27, 7, -3, 13], ["Taco", "🌮", "meals", 21, 8, -2, 11],
  ["Donut", "🍩", "sweets", 8, 18, -9, 7], ["Ice Cream", "🍦", "sweets", 7, 17, -7, 7], ["Cake", "🍰", "sweets", 10, 20, -10, 10],
  ["Cookie", "🍪", "sweets", 8, 14, -6, 6], ["Candy", "🍬", "sweets", 3, 16, -10, 4], ["Chocolate", "🍫", "sweets", 6, 18, -8, 6],
  ["Carrot", "🥕", "healthy", 12, 5, 5, 4], ["Salad", "🥗", "healthy", 17, 4, 8, 9], ["Milk", "🥛", "healthy", 14, 4, 4, 6],
  ["Juice", "🧃", "healthy", 10, 8, 1, 5], ["Soda", "🥤", "healthy", 2, 12, -12, 3]
];
export const foods = rows.map(([name, emoji, category, hunger, happy, hygiene, price]) => ({ name, emoji, category, hunger, happy, hygiene, price }));

// Food is no longer free. A new pet starts with 10 items in the pantry; everything else is bought with coins.
export const STARTER_FOOD = { Apple: 3, Banana: 2, Carrot: 2, Milk: 1, Cookie: 1, Salad: 1 };

// Safety net so nobody gets stuck: with an empty pantry AND not enough coins for this food, a neighbour leaves one.
export const RESCUE_FOOD = "Apple";
export const RESCUE_PRICE = foods.find(f => f.name === RESCUE_FOOD).price;
