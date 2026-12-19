const API_URL = 'http://127.0.0.1:8000'

const categoryNames = {
  cameras: 'Камеры',
  lenses: 'Объективы',
  light: 'Свет',
  audio: 'Звук',
  stabilizers: 'Стабилизаторы',
  drones: 'Дроны',
  accessories: 'Аксессуары',
}

export async function getEquipment() {
  const response = await fetch(`${API_URL}/api/equipment/`)

  if (!response.ok) {
    throw new Error('Не удалось загрузить оборудование')
  }

  const data = await response.json()

  return data.map(item => {
    const category = categoryNames[item.category] || item.category

    const imageUrl = item.image
      ? item.image.startsWith('http')
        ? item.image
        : `${API_URL}${item.image}`
      : null

    return {
      id: item.id,
      name: item.name,
      category,
      price: item.price_per_day,
      description: item.description,
      image: imageUrl,
      images: imageUrl ? [imageUrl] : [],
      tag: 'В каталоге',
      status: item.status === 'published' ? 'Опубликовано' : item.status,
      spec: category,
      specs: [
        ['Категория', category],
        ['Стоимость аренды', `${item.price_per_day} сом / день`],
      ],
    }
  })
}