import page from '../client/index.html'
import css from '../client/style.css'
import client from 'client-bundle'
import markdownEditor from 'editor-bundle'
import qrCodePanlama from './qr-panlama.webp'
import brandLogo from '../../assets/brand/logo.webp'
import favicon from '../../assets/brand/favicon.png'
import touchIcon from '../../assets/brand/apple-touch-icon.png'
import { authenticate, identify, manageToken } from './auth.js'
import { checkOrigin, fail, json, objectBody, readBytes, RequestError, requireUser } from './core.js'
import { seedExamples } from './examples.js'
import {
  courseDetail, courseOverview, joinCourse, listCourses, listStages, markLearned, ownedStage,
  saveCourse, saveFieldAnswer, saveStage, stageDetail, studyStageDetail,
} from './learning.js'
import { createNote, deleteNote, listNotes, updateNote } from './notes.js'
import { downloadFile, downloadHistoricalFile, FILE_LIMIT, submitAnswer, submitFile, submitInline } from './submissions.js'
import { reviewSubmission } from './submission-history.js'
import { handleMcp } from './mcp.js'
import { adminApi } from './admin.js'
import { getLoginSettings } from './login-config.js'
import { beginOidc, finishOidc } from './oidc.js'
import { profileFor, readView } from './views.js'
import { saveLearnerProfile } from './learner-profile.js'
import { wishApi } from './wishes.js'
import { collaborationApi } from './collaboration.js'
import { resolveCourseId, resolveCourseStageId } from './course-access.js'
import { checkCourseAlias } from './course-aliases.js'
import { cleanTutorialImages, readTutorialImage, uploadTutorialImage } from './tutorial-images.js'

const scriptPath = `/assets/app.${CLIENT_DIGEST}.js`
const stylePath = `/assets/style.${CSS_DIGEST}.css`
const renderedPage = page.replace('/app.js', scriptPath).replace('/style.css', stylePath)
const assets = new Map([
  [scriptPath, [client, 'text/javascript; charset=utf-8']],
  [stylePath, [css, 'text/css; charset=utf-8']],
  [`/assets/markdown-editor.${EDITOR_DIGEST}.js`, [markdownEditor, 'text/javascript; charset=utf-8']],
  ['/assets/qr-panlama.webp', [qrCodePanlama, 'image/webp']],
  ['/assets/logo-v2.webp', [brandLogo, 'image/webp']],
  ['/assets/favicon-v2.png', [favicon, 'image/png']],
  ['/assets/apple-touch-icon-v2.png', [touchIcon, 'image/png']],
])
const security = {
  'Content-Security-Policy': "default-src 'self'; img-src 'self' https: data: blob:; style-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'",
  'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
}

async function api(request, env, url) {
  const db = env.DB
  const method = request.method
  if (method !== 'GET') checkOrigin(request)
  const [, , resource, identifier, action, extra] = url.pathname.split('/')
  let id = identifier
  const settings = await getLoginSettings(env)
  if (resource === 'auth' && method === 'POST' && ['register', 'login', 'logout'].includes(id)) {
    return authenticate(request, env, id, settings)
  }
  if (resource === 'auth' && method === 'GET' && id === 'oidc') {
    if (action === 'start') return beginOidc(request, env, settings)
    if (action === 'callback') return finishOidc(request, env, settings)
  }
  const user = await identify(request, env, { settings })
  if (resource === 'uploads' && id && !action && ['GET', 'HEAD'].includes(method)) return readTutorialImage(env, user, id, method === 'HEAD')
  if (resource === 'me' && !id && method === 'GET') return json(await profileFor(db, user, settings))
  if (resource === 'me' && id === 'learner' && !action && method === 'PUT') {
    requireUser(user)
    return json({ user: await saveLearnerProfile(db, user, await objectBody(request)) })
  }
  if (resource === 'token' && ['POST', 'DELETE'].includes(method)) return json(await manageToken(db, user, method))
  await seedExamples(db)
  if (resource === 'course-alias' && method === 'GET') {
    return json(await checkCourseAlias(db, user, url.searchParams.get('alias') ?? '', url.searchParams.get('courseId')))
  }
  if (resource === 'view' && method === 'GET') {
    const view = await readView(request, env, user, settings, url.searchParams.get('path'))
    return json({ profile: await profileFor(db, user, settings), view })
  }
  if (resource === 'admin') return adminApi(request, env, user, settings, url)
  if (resource === 'wishes') return wishApi(request, db, user, url)
  if (resource === 'courses') {
    if (id) id = await resolveCourseId(db, id)
    if (id && ['sharing', 'versions', 'stages'].includes(action)) {
      const resource = action === 'stages' && extra ? await resolveCourseStageId(db, id, extra) : extra
      const response = await collaborationApi(request, db, user, url, id, action, resource)
      if (method === 'POST' && action === 'versions' && response.ok) await cleanTutorialImages(env, id)
      return response
    }
    if (method === 'GET') {
      return json(id ? courseOverview(await courseDetail(db, user, id)) : await listCourses(db, user, url.searchParams.get('scope') ?? 'public'))
    }
    if (method === 'POST' && id && action === 'join') return json(await joinCourse(db, user, id))
    if ((method === 'POST' && !id) || (method === 'PUT' && id && !action)) {
      requireUser(user)
      const saved = await saveCourse(db, user, await objectBody(request, id ? 150_000 : 2_900_000), id)
      if (id) await cleanTutorialImages(env, id)
      return json(saved, id ? 200 : 201)
    }
  }
  if (resource === 'stages') {
    if (id && action === 'tutorial-image' && !extra && method === 'POST') {
      return json(await uploadTutorialImage(request, env, user, id, url.searchParams.get('courseId')), 201)
    }
    if (method === 'GET' && !action) {
      if (!id) return json(await listStages(db, user, url.searchParams.get('scope') ?? 'owned'))
      if (url.searchParams.get('manage') === '1') return json(await ownedStage(db, user, id))
      return json(await studyStageDetail(db, user, id, url.searchParams.get('courseId')))
    }
    if ((method === 'POST' && !id) || (method === 'PUT' && id && !action)) {
      requireUser(user)
      return json(await saveStage(db, user, await objectBody(request), id), id ? 200 : 201)
    }
    if (id && method === 'PUT' && (action === 'learned' || action === 'answer')) {
      requireUser(user)
      const data = await objectBody(request)
      const result = action === 'learned' ? await markLearned(db, user, id, data.learned, data.courseId)
        : await submitAnswer(db, user, id, data.answer, data.courseId, data.note)
      return json(result)
    }
    if (id && action === 'notes') {
      if (method === 'GET') return json(await listNotes(db, user, id))
      if (method === 'POST') {
        requireUser(user)
        return json(await createNote(db, user, id, await objectBody(request)), 201)
      }
      if ((method === 'PUT' || method === 'DELETE') && extra) {
        requireUser(user)
        const body = method === 'PUT' ? await objectBody(request) : {}
        const result = method === 'PUT' ? await updateNote(db, user, id, extra, body)
          : await deleteNote(db, user, id, extra)
        return json(result)
      }
    }
    if (id && action === 'field' && method === 'PUT') {
      requireUser(user)
      const data = await objectBody(request)
      return json(await saveFieldAnswer(db, user, id, data.field, data.value, data.courseId))
    }
    if (id && action === 'submission-file' && extra && method === 'GET') {
      return downloadHistoricalFile(env, user, id, extra, url.searchParams.get('courseId'))
    }
    if (id && action === 'submission-review' && extra && method === 'PUT') {
      requireUser(user)
      const data = await objectBody(request)
      await reviewSubmission(db, user, id, extra, data)
      return json(await stageDetail(db, user, id, data.courseId.trim()))
    }
    if (id && action === 'deliverables' && extra && method === 'PUT') {
      requireUser(user)
      if (url.searchParams.has('filename')) return json(await submitInline(env, user, id, extra, {
        courseId: url.searchParams.get('courseId'), filename: url.searchParams.get('filename'),
        bytes: await readBytes(request.body, FILE_LIMIT),
      }))
      const { value, courseId } = await objectBody(request)
      return json(await submitInline(env, user, id, extra, { value, courseId }))
    }
    if (id && action === 'upload' && ['screenshot', 'file'].includes(extra)) {
      if (method === 'GET') return downloadFile(env, user, id, extra, url.searchParams.get('preview') === '1')
      if (method === 'PUT') {
        requireUser(user)
        const filename = url.searchParams.get('filename') ?? ''
        let note
        try { note = decodeURIComponent(request.headers.get('X-Submission-Note') ?? '') } catch { fail(400, '提交备注格式无效。') }
        return json(await submitFile(env, user, id, extra, filename,
          await readBytes(request.body, FILE_LIMIT), url.searchParams.get('courseId'), note))
      }
    }
  }
  fail(404, '接口不存在。')
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    try {
      if (url.pathname === '/mcp') {
        await seedExamples(env.DB)
        return await handleMcp(request, env)
      }
      if (url.pathname.startsWith('/api/')) return await api(request, env, url)
      if (!['GET', 'HEAD'].includes(request.method)) fail(405, '不支持此请求方法。')
      const asset = assets.get(url.pathname)
      if (!asset && url.pathname.startsWith('/assets/')) fail(404, '资源版本已更新，请刷新页面。')
      const [body, type] = asset ?? [renderedPage, 'text/html; charset=utf-8']
      return new Response(request.method === 'HEAD' ? null : body, { headers: {
        ...security, 'Content-Type': type, 'Cache-Control': asset ? 'public, max-age=31536000, immutable' : 'no-cache',
      } })
    } catch (error) {
      if (error instanceof RequestError) return json({ error: error.message, ...error.details }, error.status)
      console.error(error)
      return json({ error: '服务暂时不可用，请稍后重试。' }, 500)
    }
  },
}
