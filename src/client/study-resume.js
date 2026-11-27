export function resumeTarget(course, stageId, advance = false) {
  const current = course?.stages.find(stage => stage.id === stageId)
  if (!current || current.locked || course.learningLocked) return undefined
  const available = stage => !stage.locked && !stage.learned
  if (!available(current) && !advance) return undefined
  const index = course.stages.indexOf(current)
  const target = available(current) ? current
    : course.stages.slice(index + 1).find(available) ?? course.stages.find(available)
  return target ? { courseId: course.id, stageId: target.id, courseTitle: course.title, stageTitle: target.title } : null
}

export function createStudyResume(getStorage) {
  const memory = new Map()
  const key = user => user ? 'zxp.study-resume.account.' + user.id : 'zxp.study-resume.visitor'
  const read = user => {
    const name = key(user)
    try {
      const item = JSON.parse(getStorage().getItem(name))
      return item && ['courseId', 'stageId', 'courseTitle', 'stageTitle'].every(field => typeof item[field] === 'string' && item[field])
        ? item : null
    } catch {
      return memory.get(name) ?? null
    }
  }
  return {
    read,
    remember(user, course, stageId, advance = false) {
      const target = resumeTarget(course, stageId, advance)
      if (target === undefined || (target === null && read(user)?.courseId !== course.id)) return
      const name = key(user)
      memory.set(name, target)
      try {
        if (target) getStorage().setItem(name, JSON.stringify(target))
        else getStorage().removeItem(name)
      } catch {}
    },
  }
}
