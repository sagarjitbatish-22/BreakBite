import { foodArt } from './foodArt.js'

export const CATEGORIES = ['All', 'Snacks', 'Meals', 'Beverages']

export const MENU = [
  { id: 'burger', name: 'Classic Veg Burger', price: 89, category: 'Snacks', vendor: 'Quad Grill', blurb: 'Crisp veg patty, cheese, tomato and lettuce in a sesame bun.', image: foodArt.burger },
  { id: 'pizza', name: 'Margherita Pizza', price: 129, category: 'Meals', vendor: 'Slice Corner', blurb: 'Thin crust with tomato sauce, mozzarella and fresh basil.', image: foodArt.pizza },
  { id: 'dosa', name: 'Masala Dosa', price: 99, category: 'Meals', vendor: 'Tiffin Window', blurb: 'Golden dosa with spiced potato, sambar and coconut chutney.', image: foodArt.dosa },
  { id: 'wrap', name: 'Paneer Wrap', price: 119, category: 'Meals', vendor: 'Quad Grill', blurb: 'Tandoori paneer and crunchy veggies rolled in a toasted wrap.', image: foodArt.wrap },
  { id: 'fries', name: 'French Fries', price: 69, category: 'Snacks', vendor: 'Slice Corner', blurb: 'Hot, salted and crisp. Easy to share between lectures.', image: foodArt.fries },
  { id: 'coffee', name: 'Cold Coffee', price: 79, category: 'Beverages', vendor: 'Brew Block', blurb: 'Chilled, creamy coffee topped with foam and chocolate.', image: foodArt.coffee },
]

export const itemById = (id) => MENU.find((item) => item.id === id)
