export function moveCourseStage(ids, requires, id, direction) {
  const index = ids.indexOf(id)
  const next = index + direction
  if (index < 0 || next < 0 || next >= ids.length) return { ids }
  const order = ids.slice()
  ;[order[index], order[next]] = [order[next], order[index]]
  const positions = new Map(order.map((stageId, orderIndex) => [stageId, orderIndex]))
  for (const [dependent, prerequisites] of Object.entries(requires)) {
    if (!positions.has(dependent)) continue
    const prerequisite = prerequisites.find(stageId => positions.get(stageId) > positions.get(dependent))
    if (prerequisite) return { ids, conflict: { dependent, prerequisite } }
  }
  return { ids: order }
}
