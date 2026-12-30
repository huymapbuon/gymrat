// The photo of a dish or drink (views/Meals.jsx). Who took it and under which licence: lib/meal-photos.ts.
const files = import.meta.glob('../assets/food/*.webp', { eager: true, query: '?url', import: 'default' })
export const photoOf = id => files[`../assets/food/${id}.webp`]

const DishPhoto = ({ id, size }) => <img className="dish-photo" src={photoOf(id)} alt="" width={size} height={size} loading="lazy" decoding="async" />
export default DishPhoto
