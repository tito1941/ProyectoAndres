import { getAppRoot } from './utils/dom.js'
import { renderHomeView } from './views/homeView.js'
import './styles/global.css'

renderHomeView(getAppRoot())
