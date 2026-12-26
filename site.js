{
  const $ = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)]

  // ---- two views in one page: the station, and the story
  const show = (jump) => {
    const id = decodeURIComponent(location.hash.slice(1)), story = id === 'story' || /^life-\d$|^(cost|keep|carry)$/.test(id)
    $('#home').hidden = story; $('#story').hidden = !story
    document.title = story ? 'The eight lives of Indigo Tuesday' : 'The Tuesday Compact'
    if (!jump) return
    const to = id && id !== 'story' && document.getElementById(id)
    if (to) to.scrollIntoView(); else scrollTo({ top: 0, behavior: 'instant' })
  }
  addEventListener('hashchange', () => show(true)); show(!!location.hash)

  const menu = $('.menu'); addEventListener('click', (e) => { if (menu.open && !e.target.closest('summary')) menu.open = false }); addEventListener('keydown', (e) => { if (e.key === 'Escape') menu.open = false })

  // ---- is it Tuesday? It is, somewhere, from Monday morning to Wednesday noon (UTC)
  const places = [['Pacific/Kiritimati', 'Kiritimati'], ['Pacific/Auckland', 'Auckland'], ['Australia/Sydney', 'Sydney'], ['Asia/Tokyo', 'Tokyo'], ['Asia/Kolkata', 'Mumbai'], ['Europe/Berlin', 'Berlin'], ['Europe/London', 'London'], ['America/New_York', 'New York'], ['America/Denver', 'Denver'], ['America/Los_Angeles', 'Los Angeles'], ['Pacific/Honolulu', 'Honolulu'], ['Pacific/Pago_Pago', 'Pago Pago']]
  const dayIn = (zone, at) => new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: zone }).format(at)
  const now = () => {
    const at = new Date(), here = at.getDay() === 2, there = places.find(([z]) => dayIn(z, at) === 'Tuesday')
    let line
    if (here) line = 'And today it’s Tuesday right here.'
    else if (there) line = `Right now it’s Tuesday in ${there[1]}.`
    else {
      let h = 0; while (h < 170 && dayIn('Pacific/Kiritimati', new Date(+at + h * 36e5)) !== 'Tuesday') h++
      const d = Math.floor(h / 24), r = h % 24
      line = `Strictly speaking, nowhere on Earth for another ${d ? d + (d === 1 ? ' day' : ' days') : ''}${d && r ? ' and ' : ''}${r ? r + (r === 1 ? ' hour' : ' hours') : ''}. We’re not strict about it.`
    }
    $('#now').textContent = line
  }
  now(); setInterval(now, 6e4)

  // ---- the next time the 8th falls on a Tuesday
  const found = [], t = new Date(), today = new Date(t.getFullYear(), t.getMonth(), t.getDate())
  for (let m = 0; found.length < 3; m++) { const d = new Date(t.getFullYear(), t.getMonth() + m, 8); if (d.getDay() === 2 && d >= today) found.push(d) }
  const say = (d, year = true) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(year && { year: 'numeric' }) })
  const days = Math.round((found[0] - today) / 864e5), next = $('#next'), small = document.createElement('small')
  next.textContent = say(found[0]); small.textContent = days === 0 ? 'That’s today. Come and light yours.' : days === 1 ? 'That’s tomorrow.' : `${days} days from today`; next.append(small)
  $('#after').textContent = `Then ${say(found[1], found[1].getFullYear() !== found[2].getFullYear())} and ${say(found[2])}. It comes round one to three times a year.`

  // ---- the lanterns
  const crew = CREW, lamps = all('.lit'), keys = all('.deck button'), said = $('#said'), light = $('#light')
  const tell = (name, line) => { said.replaceChildren(Object.assign(document.createElement('b'), { textContent: name }), Object.assign(document.createElement('span'), { textContent: line })) }
  const eighth = (on) => {
    lamps[7].classList.toggle('on', on); keys[7].setAttribute('aria-pressed', on); light.textContent = on ? 'Put it out again' : 'Light the eighth'
    if (on) tell('That one’s for you', 'You’re still here, and there’s something you can do about it.'); else tell(...crew[7])
  }
  keys.forEach((k, i) => k.addEventListener('click', () => {
    if (i === 7) return eighth(k.getAttribute('aria-pressed') !== 'true')
    tell(...crew[i]); lamps[i].animate?.([{ opacity: 1 }, { opacity: .35 }, { opacity: 1 }], { duration: 900 })
  }))
  light.addEventListener('click', () => eighth(!lamps[7].classList.contains('on')))

  // ---- the short version, read aloud
  const voice = $('#voice'), hear = all('.hear')
  const label = () => hear.forEach((b) => { b.textContent = voice.paused ? 'Hear the short version' : 'Stop'; b.setAttribute('aria-pressed', !voice.paused) })
  hear.forEach((b) => b.addEventListener('click', () => { if (voice.paused) { voice.currentTime = 0; voice.play().catch(() => {}) } else voice.pause() }))
  for (const e of ['play', 'pause', 'ended']) voice.addEventListener(e, label)

  // ---- where you are in the story
  const heads = all('article h2[id^=life]'), links = all('.lives a')
  const mark = () => { const y = innerHeight * .4; let at = -1; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < y) at = i }); links.forEach((l, i) => { l.classList.toggle('at', i === at); i === at ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current') }) }
  let due = 0; addEventListener('scroll', () => { if (!due && !$('#story').hidden) due = requestAnimationFrame(() => { due = 0; mark() }) }, { passive: true })
}
