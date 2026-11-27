export function filterCatalog(courses, category, query) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return courses.filter(course => {
    if (category && course.category !== category) return false
    const text = [course.title, course.description, course.category].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
}
