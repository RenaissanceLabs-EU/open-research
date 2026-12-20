const tools = document.querySelector('.tools')
const buttons = [...tools.querySelectorAll('button')]
const questions = [...document.querySelectorAll('details')]
const search = tools.querySelector('input')
const clear = document.querySelector('#clear')
const message = document.querySelector('[role=status]')
const topic = tools.querySelector('select')
let kind
function switchList(type) {
  search.value = ''
  const values = questions.filter(p => p.dataset.collection === type).map(p => p.dataset.kind)
  topic.replaceChildren(new Option(type === 'field' ? 'All topics' : 'All sources', ''))
  for (const value of [...new Set(values)].sort()) topic.add(new Option(value,value))
  filter(type)
}
topic.onchange = () => filter(kind)
function filter(type) {
  kind = type
  const words = search.value.toLowerCase().trim().split(/\s+/)
  buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.type === kind))
  let count = 0
  for (const item of questions) {
    const text = item.textContent.toLowerCase()
    item.hidden = item.dataset.collection !== kind || (topic.value && item.dataset.kind !== topic.value) || !words.every(w => text.includes(w))
    if (!item.hidden) count++
    if (item.hidden && location.hash === '#' + item.id) history.replaceState(null,'',location.pathname)
  }
  clear.hidden = count > 0
  message.textContent = !count ? 'No matching questions.' : search.value ? count + (count === 1 ? ' match' : ' matches') : ''
}
tools.hidden = false
buttons.forEach(b => b.onclick = () => switchList(b.dataset.type))
search.oninput = () => filter(kind)
clear.onclick = () => {switchList(kind); search.focus()}
function reveal() {
  const item = document.getElementById(location.hash.slice(1))
  if (!item || item.tagName !== 'DETAILS') return
  if (item.hidden) switchList(item.dataset.collection)
  item.open = true
  item.scrollIntoView()
}
const initial = document.getElementById(location.hash.slice(1))
switchList(initial?.dataset.collection || 'field')
window.addEventListener('hashchange', reveal)
reveal()
for (const item of questions) {
  item.ontoggle = () => {
    if (!item.open && location.hash === '#' + item.id) history.replaceState(null,'',location.pathname)
  }
  const link = item.querySelector('.links a')
  if (navigator.clipboard) {
    link.textContent = 'Copy question link'
    link.onclick = async e => {
      e.preventDefault()
      try {
        await navigator.clipboard.writeText(link.href)
        link.textContent = 'Link copied'
        setTimeout(() => link.textContent = 'Copy question link', 2000)
      } catch {location.hash = item.id}
    }
  }
}
