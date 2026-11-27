export function courseStart(course) {
  const stages = course?.stages ?? []
  if (course?.learningLocked || !stages.length) return null
  const next = stages.find(stage => !stage.learned && !stage.locked)
  if (next) return { stage: next, review: false }
  return stages.every(stage => stage.learned) ? { stage: stages[0], review: true } : null
}

export function lessonNeighbors(course, stageId) {
  const stages = course?.stages ?? []
  const index = stages.findIndex(stage => stage.id === stageId)
  if (index < 0 || course?.learningLocked) return null
  const next = stages[index + 1]
  return {
    previous: stages.slice(0, index).findLast(stage => !stage.locked),
    next,
    nextRequirements: next?.locked ? stages.filter(stage => next.requires?.includes(stage.id) && !stage.learned) : [],
    allLearned: stages.every(stage => stage.learned),
  }
}
